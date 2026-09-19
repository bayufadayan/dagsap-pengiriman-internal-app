import { Op } from 'sequelize';

import {
  BOX_SHIPMENT_STATUS,
  BOXES_STATUS,
  CODE_PREFIX,
  CODE_SEQUENCE_TYPE,
  DRIVER_TRIP_STATUS,
  PICKUP_ASSIGNMENT_MODE,
  PICKUP_CANCELLATION_STATUS,
  ROLE,
  SHIPMENT_STATUS,
  SHIPMENT_TRACKING_EVENT_TYPE,
} from '#constants/enums.constants';
import db from '#database/models/index';
import { AppError } from '#errors/app.error';
import { getNextCodeSequence } from '#services/code-sequence.service';
import { generateDefaultBoxName } from '#utils/box-name';
import generateCode from '#utils/code-generator';

import { driverTripListInclude } from '../driver-trip/driver-trip.includes.js';
import { validateActiveLocation } from './box.helpers.js';
import {
  activeBoxShipmentReferenceInclude,
  activeShipmentInclude,
  boxShipmentResultInclude,
  shipmentScanInclude,
} from './box.includes.js';
import { getBoxByIdService } from './box-base.service.js';

const {
  sequelize,
  Box,
  BoxShipment,
  Shipment,
  ShipmentTracking,
  DriverTrip,
  Location,
  User,
  UserRole,
  PickupCancellationRequest,
} = db;

/**
 * Functions:
 * - assertBoxCanReceiveShipment
 * - assertShipmentCanBeScannedToBox
 * - findShipmentForScan
 * - createBoxService
 * - scanShipmentToBoxService
 * - lockBoxService
 * - removeShipmentFromBoxService
 */

const assertBoxCanReceiveShipment = (box) => {
  if (box.status !== BOXES_STATUS.OPEN) {
    throw new AppError(
      'Box tidak dalam status open, shipment tidak bisa ditambahkan',
      409
    );
  }

  if (box.locked_at !== null) {
    throw new AppError(
      'Box sudah dikunci, shipment tidak bisa ditambahkan',
      409
    );
  }

  if (box.picked_up_at !== null) {
    throw new AppError(
      'Box sudah dipickup driver, shipment tidak bisa ditambahkan',
      409
    );
  }
};

const assertShipmentCanBeScannedToBox = (shipment, box) => {
  if (shipment.status === SHIPMENT_STATUS.COMPLETED) {
    throw new AppError(
      'Shipment sudah completed dan tidak bisa dimasukkan ke box',
      409
    );
  }

  if (shipment.status === SHIPMENT_STATUS.CANCELLED) {
    throw new AppError(
      'Shipment sudah cancelled dan tidak bisa dimasukkan ke box',
      409
    );
  }

  if (shipment.current_driver_trip_id !== null) {
    throw new AppError('Shipment masih berada dalam trip driver aktif', 409);
  }

  if (shipment.current_location_id !== box.location_id) {
    throw new AppError('Shipment tidak berada di lokasi box ini', 400);
  }

  if (shipment.current_box_id && shipment.current_box_id !== box.id) {
    throw new AppError('Shipment masih tercatat berada di box lain', 409);
  }
};

const findShipmentForScan = async (
  { shipment_id, shipment_code },
  transaction
) => {
  const where = shipment_id ? { id: shipment_id } : { code: shipment_code };

  const shipment = await Shipment.findOne({
    where,
    transaction,
    lock: transaction.LOCK.UPDATE,
  });

  if (!shipment) {
    throw new AppError('Shipment tidak ditemukan', 404);
  }

  return shipment;
};

export const createBoxService = async (payload, options = {}) => {
  const run = async (transaction) => {
    const location = await validateActiveLocation(
      payload.location_id,
      transaction
    );
    const destinationLocationId = payload.destination_location_id || null;

    if (
      location.pickup_assignment_mode === PICKUP_ASSIGNMENT_MODE.PIC_ASSIGNED &&
      !destinationLocationId
    ) {
      throw new AppError(
        'Lokasi tujuan box wajib dipilih untuk mode assignment oleh PIC',
        400
      );
    }

    if (destinationLocationId === location.id) {
      throw new AppError(
        'Lokasi tujuan box tidak boleh sama dengan lokasi asal',
        400
      );
    }

    if (destinationLocationId) {
      await validateActiveLocation(destinationLocationId, transaction);
    }
    const boxDate = payload.box_date;

    const sequenceNumber = await getNextCodeSequence({
      entityType: CODE_SEQUENCE_TYPE.BOX,
      locationId: location.id,
      sequenceDate: boxDate,
      transaction,
    });
    const code = generateCode(
      CODE_PREFIX.BOX,
      location,
      boxDate,
      sequenceNumber
    );
    const box = await Box.create(
      {
        code,
        name: payload.name || generateDefaultBoxName(sequenceNumber, boxDate),
        location_id: payload.location_id,
        destination_location_id: destinationLocationId,
        box_date: boxDate,
        status: BOXES_STATUS.OPEN,
        locked_at: null,
        picked_up_at: null,
        completed_at: null,
        notes: payload.notes || null,
      },
      { transaction }
    );

    return {
      boxId: box.id,
      isExisting: false,
    };
  };

  const result = options.transaction
    ? await run(options.transaction)
    : await sequelize.transaction(run);

  const currentTransaction = options.transaction ? options.transaction : null;

  return {
    box: await getBoxByIdService(result.boxId, {
      transaction: currentTransaction,
    }),
    is_existing: result.isExisting,
  };
};

export const scanShipmentToBoxService = async (
  boxId,
  userId,
  payload,
  options = {}
) => {
  const run = async (transaction) => {
    const box = await Box.findByPk(boxId, {
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (!box) {
      throw new AppError('Box tidak ditemukan', 404);
    }

    assertBoxCanReceiveShipment(box);

    const shipment = await findShipmentForScan(payload, transaction);

    assertShipmentCanBeScannedToBox(shipment, box);

    const activeBoxShipment = await BoxShipment.findOne({
      where: {
        shipment_id: shipment.id,
        removed_at: null,
      },
      include: activeBoxShipmentReferenceInclude,
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (activeBoxShipment) {
      if (activeBoxShipment.box_id === box.id) {
        throw new AppError('Shipment sudah ada di box ini', 409);
      }

      throw new AppError(
        `Shipment sedang aktif di box lain${
          activeBoxShipment.box?.code ? `: ${activeBoxShipment.box.code}` : ''
        }`,
        409
      );
    }

    const previousBoxShipment = await BoxShipment.findOne({
      where: {
        box_id: box.id,
        shipment_id: shipment.id,
      },
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    const now = new Date();
    let boxShipment;
    let eventType = SHIPMENT_TRACKING_EVENT_TYPE.ADDED_TO_BOX;
    let isReAdded = false;

    if (previousBoxShipment) {
      await previousBoxShipment.update(
        {
          removed_at: null,
          added_at: now,
          added_by_id: userId,
          source: BOX_SHIPMENT_STATUS.PIC_SCAN,
        },
        { transaction }
      );

      boxShipment = previousBoxShipment;
      eventType = SHIPMENT_TRACKING_EVENT_TYPE.RE_ADDED_TO_BOX;
      isReAdded = true;
    } else {
      boxShipment = await BoxShipment.create(
        {
          box_id: box.id,
          shipment_id: shipment.id,
          added_by_id: userId,
          source: BOX_SHIPMENT_STATUS.PIC_SCAN,
          added_at: now,
          removed_at: null,
        },
        { transaction }
      );
    }

    await shipment.update(
      {
        current_box_id: box.id,
        current_location_id: box.location_id,
        current_driver_trip_id: null,
        status: SHIPMENT_STATUS.READY_FOR_PICKUP,
      },
      { transaction }
    );

    await ShipmentTracking.create(
      {
        shipment_id: shipment.id,
        box_id: box.id,
        driver_trip_id: null,
        location_id: box.location_id,
        from_location_id: null,
        to_location_id: shipment.destination_location_id,
        actor_id: userId,
        event_type: eventType,
        shipment_status: SHIPMENT_STATUS.READY_FOR_PICKUP,
        notes:
          payload.notes ||
          (isReAdded
            ? `Shipment dimasukkan ulang ke box ${box.code}`
            : `Shipment dimasukkan ke box ${box.code}`),
        metadata: {
          box_code: box.code,
          shipment_code: shipment.code,
          scan_type: BOX_SHIPMENT_STATUS.PIC_SCAN,
          is_re_added: isReAdded,
        },
      },
      { transaction }
    );

    return {
      boxId: box.id,
      shipmentId: shipment.id,
      boxShipmentId: boxShipment.id,
      isReAdded,
    };
  };

  const result = options.transaction
    ? await run(options.transaction)
    : await sequelize.transaction(run);

  const currentTransaction = options.transaction ? options.transaction : null;

  const [box, shipment, boxShipment] = await Promise.all([
    getBoxByIdService(result.boxId, { transaction: currentTransaction }),
    Shipment.findByPk(result.shipmentId, {
      include: shipmentScanInclude,
      transaction: currentTransaction,
    }),
    BoxShipment.findByPk(result.boxShipmentId, {
      include: boxShipmentResultInclude,
      transaction: currentTransaction,
    }),
  ]);

  return {
    action: result.isReAdded ? 're_added_to_box' : 'added_to_box',
    box,
    shipment,
    box_shipment: boxShipment,
  };
};

export const lockBoxService = async (
  boxId,
  userId,
  payload = {},
  options = {}
) => {
  const serviceLog = options.logger?.child({
    service: 'BoxService',
  });

  const run = async (transaction) => {
    const box = await Box.findByPk(boxId, {
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (!box) {
      throw new AppError('Box tidak ditemukan', 404);
    }

    if (box.status !== BOXES_STATUS.OPEN) {
      throw new AppError(
        'Box tidak dalam status open dan tidak bisa dikunci',
        409
      );
    }

    if (box.locked_at !== null) {
      throw new AppError('Box sudah dikunci', 409);
    }

    const activeBoxShipments = await BoxShipment.findAll({
      where: {
        box_id: box.id,
        removed_at: null,
      },
      include: activeShipmentInclude,
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (!activeBoxShipments.length) {
      throw new AppError('Box masih kosong dan tidak bisa dikunci', 400);
    }

    const now = new Date();

    await box.update(
      {
        status: BOXES_STATUS.LOCKED,
        locked_at: now,
      },
      { transaction }
    );

    await ShipmentTracking.bulkCreate(
      activeBoxShipments.map((boxShipment) => ({
        shipment_id: boxShipment.shipment_id,
        box_id: box.id,
        driver_trip_id: null,
        location_id: box.location_id,
        from_location_id: null,
        to_location_id: boxShipment.shipment?.destination_location_id || null,
        actor_id: userId,
        event_type: SHIPMENT_TRACKING_EVENT_TYPE.BOX_LOCKED,
        shipment_status: SHIPMENT_STATUS.READY_FOR_PICKUP,
        notes: payload.notes || `Box ${box.code} dikunci dan siap pickup`,
        metadata: {
          box_code: box.code,
          active_shipments_count: activeBoxShipments.length,
        },
      })),
      { transaction }
    );

    return {
      boxId: box.id,
      activeShipmentsCount: activeBoxShipments.length,
    };
  };

  const result = options.transaction
    ? await run(options.transaction)
    : await sequelize.transaction(run);

  serviceLog?.info(
    {
      activeShipmentsCount: result.activeShipmentsCount,
    },
    'Box locked successfully'
  );

  return {
    box: await getBoxByIdService(result.boxId),
    active_shipments_count: result.activeShipmentsCount,
  };
};

export const removeShipmentFromBoxService = async (
  boxId,
  userId,
  payload,
  options = {}
) => {
  const run = async (transaction) => {
    const box = await Box.findByPk(boxId, {
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (!box) {
      throw new AppError('Box tidak ditemukan', 404);
    }

    if (box.status !== BOXES_STATUS.OPEN) {
      throw new AppError(
        'Shipment hanya bisa dikeluarkan dari box yang masih open',
        409
      );
    }

    if (box.locked_at !== null) {
      throw new AppError(
        'Box sudah dikunci, shipment tidak bisa dikeluarkan dari box',
        409
      );
    }

    if (box.picked_up_at !== null) {
      throw new AppError(
        'Box sudah dipickup driver, gunakan endpoint unload driver trip',
        409
      );
    }

    const boxShipment = await BoxShipment.findOne({
      where: {
        box_id: box.id,
        shipment_id: payload.shipment_id,
        removed_at: null,
      },
      include: activeShipmentInclude,
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (!boxShipment) {
      throw new AppError('Shipment tidak ditemukan di box aktif ini', 404);
    }

    const shipment = await Shipment.findByPk(payload.shipment_id, {
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (!shipment) {
      throw new AppError('Shipment tidak ditemukan', 404);
    }

    if (shipment.current_box_id !== box.id) {
      throw new AppError(
        'Shipment tidak sedang tercatat berada di box ini',
        409
      );
    }

    const previousStatus = boxShipment.shipment?.status || null;

    // Shipment yang dikeluarkan dari box open belum pernah ikut perjalanan.
    // Hapus relasi packing lama; audit perpindahannya tetap ada di tracking.
    await boxShipment.destroy({ transaction });

    await shipment.update(
      {
        current_box_id: null,
        current_driver_trip_id: null,
        current_location_id: box.location_id,
        status: SHIPMENT_STATUS.PENDING,
      },
      { transaction }
    );

    await ShipmentTracking.create(
      {
        shipment_id: shipment.id,
        box_id: box.id,
        driver_trip_id: null,
        location_id: box.location_id,
        from_location_id: null,
        to_location_id: shipment.destination_location_id,
        actor_id: userId,
        event_type: SHIPMENT_TRACKING_EVENT_TYPE.STATUS_CHANGED,
        shipment_status: SHIPMENT_STATUS.PENDING,
        notes: payload.reason,
        metadata: {
          action: 'removed_from_box',
          reason: payload.reason,
          box_code: box.code,
          shipment_code: shipment.code,
          previous_status: previousStatus,
        },
      },
      { transaction }
    );

    return {
      boxId: box.id,
      shipmentId: shipment.id,
      boxShipmentId: boxShipment.id,
    };
  };

  const result = options.transaction
    ? await run(options.transaction)
    : await sequelize.transaction(run);
  const currentTransaction = options.transaction ? options.transaction : null;

  const [box, shipment] = await Promise.all([
    getBoxByIdService(result.boxId, { transaction: currentTransaction }),
    Shipment.findByPk(result.shipmentId, {
      include: shipmentScanInclude,
      transaction: currentTransaction,
    }),
  ]);

  return {
    action: 'removed_from_box',
    box,
    shipment,
    box_shipment: null,
    removed_box_shipment_id: result.boxShipmentId,
  };
};

export { validateActiveLocation };

export const assignDriverService = async (boxId, actor, payload) => {
  if (![ROLE.SUPER_ADMIN, ROLE.PIC].includes(actor?.role)) {
    throw new AppError('Anda tidak berhak melakukan assignment driver', 403);
  }

  let driverTripId;

  try {
    driverTripId = await sequelize.transaction(async (transaction) => {
      const box = await Box.findByPk(boxId, {
        transaction,
        lock: transaction.LOCK.UPDATE,
      });

      if (!box) {
        throw new AppError('Box tidak ditemukan', 404);
      }

      const sourceLocation = await Location.findOne({
        where: {
          id: box.location_id,
          is_active: true,
        },
        transaction,
        lock: transaction.LOCK.UPDATE,
      });

      if (!sourceLocation) {
        throw new AppError('Lokasi box tidak ditemukan atau tidak aktif', 404);
      }

      if (
        sourceLocation.pickup_assignment_mode !==
        PICKUP_ASSIGNMENT_MODE.PIC_ASSIGNED
      ) {
        throw new AppError(
          'Lokasi box tidak menggunakan mode assignment oleh PIC',
          409
        );
      }

      if (actor.role === ROLE.PIC) {
        const pic = await User.findOne({
          where: {
            id: actor.id,
            is_active: true,
          },
          attributes: ['default_location_id'],
          transaction,
          lock: transaction.LOCK.UPDATE,
        });

        if (!pic) {
          throw new AppError('Data PIC tidak ditemukan atau tidak aktif', 404);
        }

        if (!pic.default_location_id) {
          throw new AppError('PIC belum memiliki lokasi default', 400);
        }

        if (pic.default_location_id !== box.location_id) {
          throw new AppError('PIC hanya dapat assign box dari lokasinya', 403);
        }
      }

      if (box.status !== BOXES_STATUS.LOCKED || !box.locked_at) {
        throw new AppError(
          'Box harus berstatus locked sebelum driver ditugaskan',
          409
        );
      }

      if (box.picked_up_at) {
        throw new AppError('Box sudah dipickup driver', 409);
      }

      const existingDriverTrip = await DriverTrip.findOne({
        where: { box_id: box.id },
        attributes: ['id'],
        transaction,
        lock: transaction.LOCK.UPDATE,
      });

      if (existingDriverTrip) {
        throw new AppError('Box sudah memiliki assignment driver', 409);
      }

      const activeBoxShipments = await BoxShipment.findAll({
        where: {
          box_id: box.id,
          removed_at: null,
        },
        include: activeShipmentInclude,
        transaction,
        lock: transaction.LOCK.UPDATE,
      });

      if (!activeBoxShipments.length) {
        throw new AppError('Box tidak memiliki shipment aktif', 400);
      }

      const hasInvalidShipment = activeBoxShipments.some(
        ({ shipment }) =>
          !shipment ||
          shipment.current_box_id !== box.id ||
          [SHIPMENT_STATUS.COMPLETED, SHIPMENT_STATUS.CANCELLED].includes(
            shipment.status
          )
      );

      if (hasInvalidShipment) {
        throw new AppError('Box memiliki shipment yang tidak valid', 409);
      }

      const driver = await User.findOne({
        where: {
          id: payload.driver_id,
          is_active: true,
        },
        include: [
          {
            model: UserRole,
            as: 'userRoles',
            attributes: ['id', 'role'],
            required: false,
          },
        ],
        transaction,
        lock: transaction.LOCK.UPDATE,
      });

      const isDriver =
        driver?.role === ROLE.DRIVER ||
        driver?.userRoles?.some(({ role }) => role === ROLE.DRIVER);

      if (!driver || !isDriver) {
        throw new AppError(
          'Driver tidak ditemukan, tidak aktif, atau tidak memiliki role driver',
          404
        );
      }

      if (!driver.default_location_id) {
        throw new AppError(
          'Driver belum memiliki lokasi dan tidak dapat ditugaskan',
          409
        );
      }

      const driverLocation = await Location.findOne({
        where: {
          id: driver.default_location_id,
          is_active: true,
        },
        attributes: ['id'],
        transaction,
        lock: transaction.LOCK.UPDATE,
      });

      if (!driverLocation) {
        throw new AppError(
          'Lokasi driver tidak ditemukan atau tidak aktif',
          409
        );
      }

      const activeDriverTrip = await DriverTrip.findOne({
        where: {
          driver_id: driver.id,
          status: {
            [Op.in]: [
              DRIVER_TRIP_STATUS.PREPARING,
              DRIVER_TRIP_STATUS.DEPARTED,
              DRIVER_TRIP_STATUS.ARRIVED,
            ],
          },
        },
        attributes: ['id'],
        transaction,
        lock: transaction.LOCK.UPDATE,
      });

      if (activeDriverTrip) {
        throw new AppError(
          'Driver sedang bertugas dan tidak dapat ditugaskan',
          409
        );
      }

      const destinationLocationId =
        box.destination_location_id || payload.to_location_id;

      if (!destinationLocationId) {
        throw new AppError('Lokasi tujuan box belum ditentukan', 400);
      }

      if (
        box.destination_location_id &&
        payload.to_location_id !== box.destination_location_id
      ) {
        throw new AppError(
          'Lokasi tujuan assignment harus sama dengan tujuan box',
          409
        );
      }

      if (destinationLocationId === box.location_id) {
        throw new AppError(
          'Lokasi tujuan tidak boleh sama dengan lokasi asal',
          400
        );
      }

      const destinationLocation = await Location.findOne({
        where: {
          id: destinationLocationId,
          is_active: true,
        },
        transaction,
        lock: transaction.LOCK.UPDATE,
      });

      if (!destinationLocation) {
        throw new AppError(
          'Lokasi tujuan tidak ditemukan atau tidak aktif',
          404
        );
      }

      const operationalDate = new Date().toLocaleDateString('en-CA');
      const sequenceNumber = await getNextCodeSequence({
        entityType: CODE_SEQUENCE_TYPE.TRIP,
        locationId: sourceLocation.id,
        sequenceDate: operationalDate,
        transaction,
      });
      const code = generateCode(
        CODE_PREFIX.TRIP,
        sourceLocation,
        operationalDate,
        sequenceNumber
      );

      const driverTrip = await DriverTrip.create(
        {
          code,
          driver_id: driver.id,
          box_id: box.id,
          from_location_id: box.location_id,
          to_location_id: destinationLocation.id,
          status: DRIVER_TRIP_STATUS.PREPARING,
          departed_at: null,
          arrived_at: null,
          completed_at: null,
          notes: payload.notes || null,
        },
        { transaction }
      );

      return driverTrip.id;
    });
  } catch (error) {
    if (error?.name === 'SequelizeUniqueConstraintError') {
      throw new AppError('Box sudah memiliki assignment driver', 409);
    }

    throw error;
  }

  return DriverTrip.findByPk(driverTripId, {
    include: driverTripListInclude,
  });
};

export const unlockBoxService = async (boxId, actor) => {
  if (![ROLE.SUPER_ADMIN, ROLE.PIC].includes(actor?.role)) {
    throw new AppError('Anda tidak berhak membuka box', 403);
  }

  await sequelize.transaction(async (transaction) => {
    const box = await Box.findByPk(boxId, {
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (!box) {
      throw new AppError('Box tidak ditemukan', 404);
    }

    if (actor.role === ROLE.PIC) {
      const pic = await User.findOne({
        where: { id: actor.id, is_active: true },
        attributes: ['default_location_id'],
        transaction,
        lock: transaction.LOCK.UPDATE,
      });

      if (!pic || !pic.default_location_id) {
        throw new AppError('PIC belum memiliki lokasi default yang aktif', 400);
      }

      if (pic.default_location_id !== box.location_id) {
        throw new AppError('PIC hanya dapat membuka box dari lokasinya', 403);
      }
    }

    if (box.status !== BOXES_STATUS.LOCKED || !box.locked_at) {
      throw new AppError('Hanya box terkunci yang dapat dibuka', 409);
    }

    if (box.picked_up_at) {
      throw new AppError('Box yang sudah dipickup tidak dapat dibuka', 409);
    }

    const driverTrip = await DriverTrip.findOne({
      where: { box_id: box.id },
      attributes: ['id'],
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (driverTrip) {
      throw new AppError('Batalkan penugasan driver sebelum membuka box', 409);
    }

    await box.update(
      {
        status: BOXES_STATUS.OPEN,
        locked_at: null,
        notes: box.notes || 'Box dibuka kembali oleh PIC',
      },
      { transaction }
    );
  });

  return getBoxByIdService(boxId);
};

export const cancelDriverAssignmentService = async (boxId, actor) => {
  if (![ROLE.SUPER_ADMIN, ROLE.PIC].includes(actor?.role)) {
    throw new AppError('Anda tidak berhak membatalkan assignment driver', 403);
  }

  return sequelize.transaction(async (transaction) => {
    const box = await Box.findByPk(boxId, {
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (!box) {
      throw new AppError('Box tidak ditemukan', 404);
    }

    if (actor.role === ROLE.PIC) {
      const pic = await User.findOne({
        where: { id: actor.id, is_active: true },
        attributes: ['default_location_id'],
        transaction,
        lock: transaction.LOCK.UPDATE,
      });

      if (!pic) {
        throw new AppError('Data PIC tidak ditemukan atau tidak aktif', 404);
      }

      if (!pic.default_location_id) {
        throw new AppError('PIC belum memiliki lokasi default', 400);
      }

      if (pic.default_location_id !== box.location_id) {
        throw new AppError(
          'PIC hanya dapat membatalkan assignment box dari lokasinya',
          403
        );
      }
    }

    const driverTrip = await DriverTrip.findOne({
      where: { box_id: box.id },
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (!driverTrip) {
      throw new AppError('Box belum memiliki assignment driver', 404);
    }

    if (
      driverTrip.status !== DRIVER_TRIP_STATUS.PREPARING ||
      driverTrip.departed_at
    ) {
      throw new AppError(
        'Assignment tidak dapat dibatalkan setelah driver berangkat',
        409
      );
    }

    const pendingCancellationRequest = await PickupCancellationRequest.findOne({
      where: {
        driver_trip_id: driverTrip.id,
        status: PICKUP_CANCELLATION_STATUS.PENDING,
      },
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (pendingCancellationRequest) {
      throw new AppError(
        'Pengajuan driver masih menunggu review. Proses melalui dashboard PIC',
        409
      );
    }

    const cancelledAssignment = {
      id: driverTrip.id,
      code: driverTrip.code,
      box_id: driverTrip.box_id,
      driver_id: driverTrip.driver_id,
    };

    await driverTrip.destroy({ transaction });

    return cancelledAssignment;
  });
};
