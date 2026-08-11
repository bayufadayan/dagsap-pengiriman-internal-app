import {
  BOXES_STATUS,
  BOX_SHIPMENT_STATUS,
  CODE_PREFIX,
  CODE_SEQUENCE_TYPE,
  SHIPMENT_STATUS,
  SHIPMENT_TRACKING_EVENT_TYPE,
} from '#constants/enums.constants';

import db from '#database/models/index';

import { AppError } from '#errors/app.error';

import { getNextCodeSequence } from '#services/code-sequence.service';

import generateCode from '#utils/code-generator';
import generateAndSaveQRCode from '#utils/qr-code-generator';

import { getBoxByIdService } from './box-base.service.js';
import { validateActiveLocation } from './box.helpers.js';
import {
  activeBoxShipmentReferenceInclude,
  activeShipmentInclude,
  boxShipmentResultInclude,
  shipmentScanInclude,
} from './box.includes.js';

const { sequelize, Box, BoxShipment, Shipment, ShipmentTracking } = db;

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
    const img_qrcode_url = await generateAndSaveQRCode(code);

    const box = await Box.create(
      {
        code,
        location_id: payload.location_id,
        box_date: boxDate,
        status: BOXES_STATUS.OPEN,
        img_qrcode_url,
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

    const now = new Date();

    await boxShipment.update(
      {
        removed_at: now,
      },
      { transaction }
    );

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
          previous_status: boxShipment.shipment?.status || null,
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

  const [box, shipment, boxShipment] = await Promise.all([
    getBoxByIdService(result.boxId),
    Shipment.findByPk(result.shipmentId, {
      include: shipmentScanInclude,
    }),
    BoxShipment.findByPk(result.boxShipmentId, {
      include: boxShipmentResultInclude,
    }),
  ]);

  return {
    action: 'removed_from_box',
    box,
    shipment,
    box_shipment: boxShipment,
  };
};

export { validateActiveLocation };

// eslint-disable-next-line no-unused-vars
export const assignDriverService = async (payload = {}) => {};
