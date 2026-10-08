import sequelize from '#config/db.config';
import * as boxRepository from '#modules/box/box.repository';
import * as boxShipmentRepository from '#modules/box-shipment/box-shipment.repository';
import { generateStandardBoxData } from '#modules/code-sequence/code-sequence.service';
import * as driverTripRepository from '#modules/driver-trip/driver-trip.repository';
import * as locationRepository from '#modules/location/location.repository';
import * as shipmentRepository from '#modules/shipment/shipment.repository';
import * as shipmentTrackingRepository from '#modules/shipment-tracking/shipment-tracking.repository';
import * as userRepository from '#modules/user/user.repository';
import {
  BOX_SHIPMENT_SOURCE,
  BOXES_STATUS,
  OPERATION_MODE,
  ROLE,
  SHIPMENT_STATUS,
  SHIPMENT_TRACKING_EVENT,
} from '#shared/constants/enum.constants';
import { AppError } from '#shared/errors/app.error';
import { getOperationalDate } from '#shared/utils/operational-date';

import { mapBox, mapIncoming } from './box.helper.js';

export const getManageBoxesService = async (userId) => {
  const user = await userRepository.findById(userId);

  if (!user) {
    throw new AppError('User tidak ditemukan', 404);
  }

  if (!user.default_location_id) {
    throw new AppError('Lokasi akun PIC belum tersedia', 400);
  }

  const location = await locationRepository.findById(user.default_location_id, {
    attributes: [
      'id',
      'code',
      'name',
      'operation_mode',
      'pickup_method',
      'address',
      'phone',
    ],
  });

  if (!location) {
    throw new AppError('Lokasi akun PIC tidak ditemukan', 404);
  }

  // const operationalDate = getOperationalDate();

  const [boxRows, activeIncomingRows, completedIncomingRows] = await Promise.all([
    boxRepository.findManageBoxesByLocationId({
      locationId: location.id,
    }),

    driverTripRepository.findActiveIncomingByLocationId(location.id),

    driverTripRepository.findCompletedIncomingByLocationId({
      locationId: location.id,
    }),
  ]);

  const boxIds = [];

  for (const box of boxRows) {
    if (!boxIds.includes(box.id)) {
      boxIds.push(box.id);
    }
  }

  for (const trip of activeIncomingRows) {
    if (trip.box?.id && !boxIds.includes(trip.box.id)) {
      boxIds.push(trip.box.id);
    }
  }

  for (const trip of completedIncomingRows) {
    if (trip.box?.id && !boxIds.includes(trip.box.id)) {
      boxIds.push(trip.box.id);
    }
  }

  const [activeShipmentCountRows, totalShipmentCountRows] = await Promise.all([
    boxShipmentRepository.countShipmentsByBoxIds(boxIds, true),
    boxShipmentRepository.countShipmentsByBoxIds(boxIds, false),
  ]);

  const activeShipmentCountByBoxId = {};
  const totalShipmentCountByBoxId = {};

  for (const row of activeShipmentCountRows) {
    activeShipmentCountByBoxId[row.box_id] = Number(row.shipment_count);
  }

  for (const row of totalShipmentCountRows) {
    totalShipmentCountByBoxId[row.box_id] = Number(row.shipment_count);
  }

  const activeBoxes = [];
  const pickedUpBoxes = [];
  const completedBoxes = [];

  for (const box of boxRows) {
    let shipmentCount = activeShipmentCountByBoxId[box.id] ?? 0;

    if (box.status === BOXES_STATUS.COMPLETED) {
      shipmentCount = totalShipmentCountByBoxId[box.id] ?? 0;
    }

    const mappedBox = mapBox(box, shipmentCount);

    if (
      box.status === BOXES_STATUS.OPEN ||
      box.status === BOXES_STATUS.LOCKED ||
      box.status === BOXES_STATUS.ASSIGNED
    ) {
      activeBoxes.push(mappedBox);
      continue;
    }

    if (box.status === BOXES_STATUS.PICKED_UP) {
      pickedUpBoxes.push(mappedBox);
      continue;
    }

    if (box.status === BOXES_STATUS.COMPLETED) {
      completedBoxes.push(mappedBox);
    }
  }

  const activeIncoming = [];

  for (const trip of activeIncomingRows) {
    const shipmentCount = activeShipmentCountByBoxId[trip.box.id] ?? 0;

    let arrivalStatus = 'on_the_way';

    if (trip.arrived_at) {
      arrivalStatus = 'arrived';
    }

    activeIncoming.push(mapIncoming(trip, shipmentCount, arrivalStatus));
  }

  const completedIncoming = [];

  for (const trip of completedIncomingRows) {
    const shipmentCount = totalShipmentCountByBoxId[trip.box.id] ?? 0;

    completedIncoming.push(mapIncoming(trip, shipmentCount, 'completed'));
  }

  return {
    location: {
      id: location.id,
      code: location.code,
      name: location.name,
      operation_mode: location.operation_mode,
      pickup_method: location.pickup_method,
      address: location.address,
      phone: location.phone,
    },

    boxes: {
      active: activeBoxes,
      picked_up: pickedUpBoxes,
      completed: completedBoxes,
    },

    incoming: {
      active: activeIncoming,
      completed: completedIncoming,
    },
  };
};

export const getBoxShipmentsService = async (boxId, userId, activeOnly = true) => {
  const user = await userRepository.findById(userId);

  if (!user) {
    throw new AppError('User tidak ditemukan', 404);
  }

  if (!user.default_location_id) {
    throw new AppError('Lokasi akun PIC belum tersedia', 400);
  }

  const box = await boxRepository.findBoxShipmentContextById(boxId);

  if (!box) {
    throw new AppError('Box tidak ditemukan', 404);
  }

  const isLocationBox = box.location_id === user.default_location_id;

  const isIncomingBox = box.driverTrip?.to_location_id === user.default_location_id;

  if (!isLocationBox && !isIncomingBox) {
    throw new AppError('Anda tidak memiliki akses ke box ini', 403);
  }

  const boxShipmentRows = await boxShipmentRepository.findShipmentsByBoxId(
    box.id,
    activeOnly
  );

  const shipments = [];

  for (const row of boxShipmentRows) {
    const shipment = row.shipment;

    shipments.push({
      id: shipment.id,
      code: shipment.code,

      category: shipment.shipment_category,
      status: shipment.status,

      sender: {
        id: shipment.sender_id,
        name: shipment.sender_name,
      },

      recipient: {
        id: shipment.recipient_id,
        name: shipment.recipient_name,
        alias: shipment.recipient_alias,
      },

      origin_location: shipment.originLocation
        ? {
            id: shipment.originLocation.id,
            code: shipment.originLocation.code,
            name: shipment.originLocation.name,
          }
        : null,

      destination_location: shipment.destinationLocation
        ? {
            id: shipment.destinationLocation.id,
            code: shipment.destinationLocation.code,
            name: shipment.destinationLocation.name,
          }
        : null,

      item_count: shipment.items.length,

      items: shipment.items.map((item) => ({
        id: item.id,
        name: item.item_name,
        quantity: item.quantity,
        image_url: item.img_item_url,
      })),

      notes: shipment.notes,

      added_at: row.added_at,
      removed_at: row.removed_at,
    });
  }

  return {
    box: {
      id: box.id,
      code: box.code,
      name: box.name,
      status: box.status,

      location: box.location
        ? {
            id: box.location.id,
            code: box.location.code,
            name: box.location.name,
          }
        : null,

      destination_location: box.destinationLocation
        ? {
            id: box.destinationLocation.id,
            code: box.destinationLocation.code,
            name: box.destinationLocation.name,
          }
        : null,

      shipment_count: shipments.length,
    },

    shipments,
  };
};

export const createBoxService = async (userId, payload) => {
  const user = await userRepository.findById(userId);

  if (!user) {
    throw new AppError('User tidak ditemukan', 404);
  }

  if (!user.default_location_id) {
    throw new AppError('Lokasi akun PIC belum tersedia', 400);
  }

  return sequelize.transaction(async (transaction) => {
    const originLocation = await locationRepository.findById(user.default_location_id, {
      transaction,
    });

    if (!originLocation) {
      throw new AppError('Lokasi akun PIC tidak ditemukan', 404);
    }

    if (!originLocation.is_active) {
      throw new AppError('Lokasi akun PIC tidak aktif', 400);
    }

    if (originLocation.operation_mode !== OPERATION_MODE.STANDARD) {
      throw new AppError(
        'Box manual hanya dapat dibuat pada lokasi dengan alur standard',
        400
      );
    }

    let destinationLocation = null;

    if (payload.destination_location_id) {
      destinationLocation = await locationRepository.findById(
        payload.destination_location_id,
        {
          transaction,
        }
      );

      if (!destinationLocation) {
        throw new AppError('Lokasi tujuan tidak ditemukan', 404);
      }

      if (!destinationLocation.is_active) {
        throw new AppError('Lokasi tujuan tidak aktif', 400);
      }

      if (originLocation.id === destinationLocation?.id) {
        throw new AppError('Lokasi tujuan box tidak boleh sama dengan lokasi asal', 400);
      }
    }

    const operationalDate = getOperationalDate();

    const boxData = await generateStandardBoxData(
      originLocation,
      transaction,
      operationalDate
    );

    const box = await boxRepository.createStandardBox({
      code: boxData.code,
      name: payload.name ?? boxData.name,
      locationId: originLocation.id,
      destinationLocationId: destinationLocation?.id ?? null,
      boxDate: boxData.boxDate,
      transaction,
    });

    return {
      id: box.id,
      code: box.code,
      name: box.name,
      box_date: box.box_date,
      status: box.status,
      shipment_count: 0,
      destination_location: destinationLocation
        ? {
            id: destinationLocation.id,
            code: destinationLocation.code,
            name: destinationLocation.name,
          }
        : null,
      created_at: box.created_at,
      updated_at: box.updated_at,
    };
  });
};

export const updateBoxDetailsService = async (authUser, boxId, payload) => {
  return sequelize.transaction(async (transaction) => {
    const box = await boxRepository.findBoxByIdForUpdate(boxId, transaction);

    if (!box) {
      throw new AppError('Box tidak ditemukan', 404);
    }

    const isSuperAdmin = authUser.roles.includes(ROLE.SUPER_ADMIN);

    if (!isSuperAdmin) {
      const user = await userRepository.findById(authUser.id);

      if (!user?.default_location_id) {
        throw new AppError('Lokasi akun PIC belum tersedia', 400);
      }

      if (box.location_id !== user.default_location_id) {
        throw new AppError('Anda tidak memiliki akses untuk mengubah box ini', 403);
      }
    }

    let destinationLocation;

    if (payload.destination_location_id !== undefined) {
      if (box.status !== BOXES_STATUS.OPEN) {
        throw new AppError('Tujuan hanya dapat diubah saat box masih terbuka', 409);
      }

      const shipmentCount = await boxShipmentRepository.countActiveBoxShipmentsByBoxId(
        box.id,
        transaction
      );

      if (shipmentCount > 0) {
        throw new AppError(
          'Tujuan box tidak dapat diubah karena box sudah memiliki shipment',
          409
        );
      }

      if (payload.destination_location_id) {
        destinationLocation = await locationRepository.findById(
          payload.destination_location_id,
          {
            transaction,
          }
        );

        if (!destinationLocation) {
          throw new AppError('Lokasi tujuan tidak ditemukan', 404);
        }

        if (!destinationLocation.is_active) {
          throw new AppError('Lokasi tujuan tidak aktif', 400);
        }

        if (box.location_id === destinationLocation.id) {
          throw new AppError('Lokasi tujuan box tidak boleh sama dengan lokasi asal', 400);
        }
      } else {
        destinationLocation = null;
      }
    }

    const [updatedCount] = await boxRepository.updateBoxDetailsById(
      box.id,
      {
        name: payload.name,
        destinationLocationId:
          payload.destination_location_id !== undefined
            ? (destinationLocation?.id ?? null)
            : undefined,
      },
      transaction
    );

    if (updatedCount !== 1) {
      throw new AppError('Box gagal diperbarui', 409);
    }

    const updatedBox = await boxRepository.findBoxDetailsById(box.id, transaction);

    return {
      id: updatedBox.id,
      code: updatedBox.code,
      name: updatedBox.name,

      destination_location: updatedBox.destinationLocation
        ? {
            id: updatedBox.destinationLocation.id,
            code: updatedBox.destinationLocation.code,
            name: updatedBox.destinationLocation.name,
          }
        : null,

      updated_at: updatedBox.updated_at,
    };
  });
};

export const lockBoxService = async (authUser, boxId) => {
  return sequelize.transaction(async (transaction) => {
    const box = await boxRepository.findBoxByIdForUpdate(boxId, transaction);
    if (!box) {
      throw new AppError('Box tidak ditemukan', 404);
    }

    const isSuperAdmin = authUser.roles.includes(ROLE.SUPER_ADMIN);
    if (!isSuperAdmin) {
      const user = await userRepository.findById(authUser.id);

      if (!user?.default_location_id) {
        throw new AppError('Lokasi akun PIC belum tersedia', 400);
      }

      if (box.location_id !== user.default_location_id) {
        throw new AppError('Anda tidak memiliki akses untuk mengubah box ini', 403);
      }
    }

    if (box.status !== BOXES_STATUS.OPEN) {
      throw new AppError('Hanya box yang masih terbuka yang dapat dikunci', 409);
    }

    const shipments = await shipmentRepository.findBoxedShipmentsByBoxIdForUpdate(
      box.id,
      transaction
    );

    if (shipments.length === 0) {
      throw new AppError('Box kosong dan belum dapat dikunci', 409);
    }

    const lockedAt = new Date();
    const [updatedBoxCount] = await boxRepository.lockBoxById(
      box.id,
      lockedAt,
      transaction
    );

    if (updatedBoxCount !== 1) {
      throw new AppError('Box gagal dikunci', 409);
    }

    const shipmentIds = shipments.map((shipment) => shipment.id);
    const [updatedShipmentCount] = await shipmentRepository.markShipmentsReadyForPickup(
      shipmentIds,
      box.id,
      transaction
    );

    if (updatedShipmentCount !== shipments.length) {
      throw new AppError('Status shipment dalam box gagal diperbarui', 409);
    }

    return {
      id: box.id,
      code: box.code,
      status: BOXES_STATUS.LOCKED,
      locked_at: lockedAt,
      shipment_count: shipments.length,
    };
  });
};

export const unlockBoxService = async (authUser, boxId) => {
  return sequelize.transaction(async (transaction) => {
    const box = await boxRepository.findBoxByIdForUpdate(boxId, transaction);

    if (!box) {
      throw new AppError('Box tidak ditemukan', 404);
    }

    const isSuperAdmin = authUser.roles.includes(ROLE.SUPER_ADMIN);

    if (!isSuperAdmin) {
      const user = await userRepository.findById(authUser.id);

      if (!user?.default_location_id) {
        throw new AppError('Lokasi akun PIC belum tersedia', 400);
      }

      if (box.location_id !== user.default_location_id) {
        throw new AppError('Anda tidak memiliki akses untuk mengubah box ini', 403);
      }
    }

    if (box.status !== BOXES_STATUS.LOCKED) {
      throw new AppError('Hanya box yang terkunci yang dapat dibuka kembali', 409);
    }

    const shipments = await shipmentRepository.findReadyForPickupShipmentsByBoxIdForUpdate(
      box.id,
      transaction
    );

    if (shipments.length === 0) {
      throw new AppError(
        'Tidak ada shipment aktif yang dapat dikembalikan ke status boxed',
        409
      );
    }

    const [updatedBoxCount] = await boxRepository.unlockBoxById(box.id, transaction);

    if (updatedBoxCount !== 1) {
      throw new AppError('Box gagal dibuka kembali', 409);
    }

    const shipmentIds = shipments.map((shipment) => shipment.id);

    const [updatedShipmentCount] = await shipmentRepository.markShipmentsBoxed(
      shipmentIds,
      box.id,
      transaction
    );

    if (updatedShipmentCount !== shipments.length) {
      throw new AppError('Status shipment dalam box gagal diperbarui', 409);
    }

    return {
      id: box.id,
      code: box.code,
      status: BOXES_STATUS.OPEN,
      locked_at: null,
      shipment_count: shipments.length,
    };
  });
};

export const clearBoxShipmentsService = async (authUser, boxId) => {
  return sequelize.transaction(async (transaction) => {
    const box = await boxRepository.findBoxByIdForUpdate(boxId, transaction);

    if (!box) {
      throw new AppError('Box tidak ditemukan', 404);
    }

    const isSuperAdmin = authUser.roles.includes(ROLE.SUPER_ADMIN);

    if (!isSuperAdmin) {
      const user = await userRepository.findById(authUser.id);

      if (!user?.default_location_id) {
        throw new AppError('Lokasi akun PIC belum tersedia', 400);
      }

      if (box.location_id !== user.default_location_id) {
        throw new AppError('Anda tidak memiliki akses untuk mengubah box ini', 403);
      }
    }

    if (box.status !== BOXES_STATUS.OPEN) {
      throw new AppError('Hanya box yang masih terbuka yang dapat dikosongkan', 409);
    }

    const boxShipments = await boxShipmentRepository.findActiveBoxShipmentsByBoxIdForUpdate(
      box.id,
      transaction
    );

    if (boxShipments.length === 0) {
      return {
        id: box.id,
        code: box.code,
        removed_count: 0,
      };
    }

    for (const boxShipment of boxShipments) {
      const shipment = await shipmentRepository.findShipmentByIdForUpdate(
        boxShipment.shipment_id,
        transaction
      );

      if (!shipment) {
        throw new AppError('Data shipment dalam box tidak ditemukan', 409);
      }

      if (shipment.current_box_id !== box.id) {
        throw new AppError(`Data shipment ${shipment.code} tidak sesuai dengan box`, 409);
      }

      if (shipment.status !== SHIPMENT_STATUS.BOXED) {
        throw new AppError(
          `Shipment ${shipment.code} tidak dapat dikeluarkan dari box`,
          409
        );
      }

      if (shipment.current_driver_trip_id !== null) {
        throw new AppError(
          `Shipment ${shipment.code} sedang terhubung dengan perjalanan aktif`,
          409
        );
      }

      const nextStatus =
        shipment.current_location_id === shipment.origin_location_id
          ? SHIPMENT_STATUS.PENDING
          : SHIPMENT_STATUS.UNBOXED;

      const [updatedShipmentCount] = await shipmentRepository.releaseShipmentFromBox(
        shipment.id,
        box.id,
        nextStatus,
        transaction
      );

      if (updatedShipmentCount !== 1) {
        throw new AppError(`Status shipment ${shipment.code} gagal diperbarui`, 409);
      }

      await shipmentTrackingRepository.createShipmentTracking(
        {
          shipment_id: shipment.id,
          box_id: box.id,
          driver_trip_id: null,

          location_id: shipment.current_location_id,
          from_location_id: null,
          to_location_id: null,

          actor_id: authUser.id,

          event_type: SHIPMENT_TRACKING_EVENT.UNBOXED,
          shipment_status: nextStatus,

          title: 'Kiriman dikeluarkan dari box',
          description: `Kiriman dikeluarkan dari box ${box.code}.`,

          metadata: {
            box_code: box.code,
          },
        },
        transaction
      );

      const deletedCount = await boxShipmentRepository.deleteBoxShipmentById(
        boxShipment.id,
        transaction
      );

      if (deletedCount !== 1) {
        throw new AppError(`Data shipment ${shipment.code} gagal dihapus dari box`, 409);
      }
    }

    return {
      id: box.id,
      code: box.code,
      removed_count: boxShipments.length,
    };
  });
};

export const deleteBoxService = async (authUser, boxId) => {
  return sequelize.transaction(async (transaction) => {
    const box = await boxRepository.findBoxByIdForUpdate(boxId, transaction);

    if (!box) {
      throw new AppError('Box tidak ditemukan', 404);
    }

    const isSuperAdmin = authUser.roles.includes(ROLE.SUPER_ADMIN);

    if (!isSuperAdmin) {
      const user = await userRepository.findById(authUser.id);

      if (!user?.default_location_id) {
        throw new AppError('Lokasi akun PIC belum tersedia', 400);
      }

      if (box.location_id !== user.default_location_id) {
        throw new AppError('Anda tidak memiliki akses untuk menghapus box ini', 403);
      }
    }

    if (box.status !== BOXES_STATUS.OPEN) {
      throw new AppError('Hanya box yang masih terbuka yang dapat dihapus', 409);
    }

    const shipmentCount = await boxShipmentRepository.countBoxShipmentsByBoxId(
      box.id,
      transaction
    );

    if (shipmentCount > 0) {
      throw new AppError(
        `Box masih memiliki ${shipmentCount} shipment. Kosongkan box terlebih dahulu`,
        409
      );
    }

    const driverTrip = await driverTripRepository.findDriverTripByBoxId(
      box.id,
      transaction
    );

    if (driverTrip) {
      throw new AppError(
        'Box yang sudah memiliki perjalanan driver tidak dapat dihapus',
        409
      );
    }

    const deletedCount = await boxRepository.deleteBoxById(box.id, transaction);

    if (deletedCount !== 1) {
      throw new AppError('Box gagal dihapus', 409);
    }

    return {
      id: box.id,
      code: box.code,
    };
  });
};

export const addShipmentsToBoxService = async (authUser, boxId, payload) => {
  return sequelize.transaction(async (transaction) => {
    const box = await boxRepository.findBoxByIdForUpdate(boxId, transaction);

    if (!box) {
      throw new AppError('Box tidak ditemukan', 404);
    }

    const isSuperAdmin = authUser.roles.includes(ROLE.SUPER_ADMIN);

    if (!isSuperAdmin) {
      const user = await userRepository.findById(authUser.id);

      if (!user?.default_location_id) {
        throw new AppError('Lokasi akun PIC belum tersedia', 400);
      }

      if (box.location_id !== user.default_location_id) {
        throw new AppError('Anda tidak memiliki akses untuk mengubah box ini', 403);
      }
    }

    if (box.status !== BOXES_STATUS.OPEN) {
      throw new AppError('Hanya box yang masih terbuka yang dapat menerima shipment', 409);
    }

    const shipments = await shipmentRepository.findShipmentsByIdsForUpdate(
      payload.shipment_ids,
      transaction
    );

    if (shipments.length !== payload.shipment_ids.length) {
      throw new AppError('Satu atau lebih shipment tidak ditemukan', 404);
    }

    for (const shipment of shipments) {
      if (shipment.current_location_id !== box.location_id) {
        throw new AppError(`Shipment ${shipment.code} tidak berada di lokasi box ini`, 409);
      }

      if (shipment.current_box_id !== null) {
        throw new AppError(`Shipment ${shipment.code} sudah berada di dalam box`, 409);
      }

      if (shipment.current_driver_trip_id !== null) {
        throw new AppError(`Shipment ${shipment.code} sedang berada dalam perjalanan`, 409);
      }

      if (
        shipment.status !== SHIPMENT_STATUS.PENDING &&
        shipment.status !== SHIPMENT_STATUS.UNBOXED
      ) {
        throw new AppError(
          `Status shipment ${shipment.code} tidak dapat dimasukkan ke box`,
          409
        );
      }
    }

    const shipmentIds = shipments.map((shipment) => shipment.id);

    await boxShipmentRepository.bulkCreateBoxShipments(
      shipments.map((shipment) => ({
        box_id: box.id,
        shipment_id: shipment.id,
        added_by_id: authUser.id,
        source: BOX_SHIPMENT_SOURCE.PIC,
      })),
      transaction
    );

    const [updatedShipmentCount] = await shipmentRepository.assignShipmentsToBox(
      shipmentIds,
      box.id,
      transaction
    );

    if (updatedShipmentCount !== shipments.length) {
      throw new AppError('Satu atau lebih shipment gagal dimasukkan ke box', 409);
    }

    await shipmentTrackingRepository.bulkCreateShipmentTracking(
      shipments.map((shipment) => ({
        shipment_id: shipment.id,
        box_id: box.id,
        driver_trip_id: null,

        location_id: shipment.current_location_id,
        from_location_id: null,
        to_location_id: null,

        actor_id: authUser.id,

        event_type: SHIPMENT_TRACKING_EVENT.BOXED,
        shipment_status: SHIPMENT_STATUS.BOXED,

        title: 'Kiriman dimasukkan ke box',
        description: `Kiriman dimasukkan ke box ${box.code}.`,

        metadata: {
          shipment_code: shipment.code,
          box_code: box.code,
          source: BOX_SHIPMENT_SOURCE.PIC,
        },
      })),
      transaction
    );

    return {
      box: {
        id: box.id,
        code: box.code,
      },

      added_count: shipments.length,

      shipments: shipments.map((shipment) => ({
        id: shipment.id,
        code: shipment.code,
        status: SHIPMENT_STATUS.BOXED,
      })),
    };
  });
};

export const removeShipmentsFromBoxService = async (authUser, boxId, payload) => {
  return sequelize.transaction(async (transaction) => {
    const box = await boxRepository.findBoxByIdForUpdate(boxId, transaction);

    if (!box) {
      throw new AppError('Box tidak ditemukan', 404);
    }

    const isSuperAdmin = authUser.roles.includes(ROLE.SUPER_ADMIN);

    if (!isSuperAdmin) {
      const user = await userRepository.findById(authUser.id);

      if (!user?.default_location_id) {
        throw new AppError('Lokasi akun PIC belum tersedia', 400);
      }

      if (box.location_id !== user.default_location_id) {
        throw new AppError('Anda tidak memiliki akses untuk mengubah box ini', 403);
      }
    }

    if (box.status !== BOXES_STATUS.OPEN) {
      throw new AppError('Hanya box yang masih terbuka yang dapat diubah', 409);
    }

    const boxShipments =
      await boxShipmentRepository.findActiveBoxShipmentsByShipmentIdsForUpdate(
        box.id,
        payload.shipment_ids,
        transaction
      );

    if (boxShipments.length !== payload.shipment_ids.length) {
      throw new AppError('Satu atau lebih shipment tidak ditemukan di dalam box', 409);
    }

    const shipments = await shipmentRepository.findShipmentsByIdsForUpdate(
      payload.shipment_ids,
      transaction
    );

    if (shipments.length !== payload.shipment_ids.length) {
      throw new AppError('Satu atau lebih data shipment tidak ditemukan', 409);
    }

    const trackingRows = [];

    for (const shipment of shipments) {
      if (shipment.current_box_id !== box.id) {
        throw new AppError(`Shipment ${shipment.code} tidak berada di box ini`, 409);
      }

      if (shipment.status !== SHIPMENT_STATUS.BOXED) {
        throw new AppError(
          `Shipment ${shipment.code} tidak dapat dikeluarkan dari box`,
          409
        );
      }

      if (shipment.current_driver_trip_id !== null) {
        throw new AppError(`Shipment ${shipment.code} sedang berada dalam perjalanan`, 409);
      }

      const nextStatus =
        shipment.current_location_id === shipment.origin_location_id
          ? SHIPMENT_STATUS.PENDING
          : SHIPMENT_STATUS.UNBOXED;

      const [updatedShipmentCount] = await shipmentRepository.releaseShipmentFromBox(
        shipment.id,
        box.id,
        nextStatus,
        transaction
      );

      if (updatedShipmentCount !== 1) {
        throw new AppError(`Shipment ${shipment.code} gagal dikeluarkan dari box`, 409);
      }

      trackingRows.push({
        shipment_id: shipment.id,
        box_id: box.id,
        driver_trip_id: null,

        location_id: shipment.current_location_id,
        from_location_id: null,
        to_location_id: null,

        actor_id: authUser.id,

        event_type: SHIPMENT_TRACKING_EVENT.UNBOXED,
        shipment_status: nextStatus,

        title: 'Kiriman dikeluarkan dari box',
        description: `Kiriman dikeluarkan dari box ${box.code}.`,

        metadata: {
          shipment_code: shipment.code,
          box_code: box.code,
        },
      });
    }

    await shipmentTrackingRepository.bulkCreateShipmentTracking(trackingRows, transaction);

    const deletedCount = await boxShipmentRepository.deleteBoxShipmentsByShipmentIds(
      box.id,
      payload.shipment_ids,
      transaction
    );

    if (deletedCount !== shipments.length) {
      throw new AppError('Data shipment dalam box gagal dihapus', 409);
    }

    return {
      box: {
        id: box.id,
        code: box.code,
      },

      removed_count: shipments.length,

      shipments: shipments.map((shipment) => ({
        id: shipment.id,
        code: shipment.code,
        status:
          shipment.current_location_id === shipment.origin_location_id
            ? SHIPMENT_STATUS.PENDING
            : SHIPMENT_STATUS.UNBOXED,
      })),
    };
  });
};
