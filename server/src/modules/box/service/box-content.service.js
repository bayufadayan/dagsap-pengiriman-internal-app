import sequelize from '#config/db.config';
import * as boxRepository from '#modules/box/box.repository';
import * as boxShipmentRepository from '#modules/box-shipment/box-shipment.repository';
import * as courierBagRepository from '#modules/courier-bag/courier-bag.repository';
import * as driverTripRepository from '#modules/driver-trip/driver-trip.repository';
import * as shipmentRepository from '#modules/shipment/shipment.repository';
import * as shipmentTrackingRepository from '#modules/shipment-tracking/shipment-tracking.repository';
import * as userRepository from '#modules/user/user.repository';
import {
  BOX_SHIPMENT_SOURCE,
  BOXES_STATUS,
  ROLE,
  SHIPMENT_STATUS,
  SHIPMENT_TRACKING_EVENT,
  TRIP_STATUS,
} from '#shared/constants/enum.constants';
import { AppError } from '#shared/errors/app.error';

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

export const unloadBoxShipmentsService = async (authUser, boxId, payload) => {
  return sequelize.transaction(async (transaction) => {
    const box = await boxRepository.findBoxByIdForUpdate(boxId, transaction);

    if (!box) {
      throw new AppError('Box tidak ditemukan', 404);
    }

    if (box.status !== BOXES_STATUS.PICKED_UP) {
      throw new AppError(
        'Shipment hanya dapat dikeluarkan dari box yang sudah dipickup',
        409
      );
    }

    const driverTrip = await driverTripRepository.findDriverTripByBoxIdForUpdate(
      box.id,
      transaction
    );

    if (!driverTrip) {
      throw new AppError('Perjalanan box tidak ditemukan', 404);
    }

    if (driverTrip.status !== TRIP_STATUS.DEPARTED) {
      throw new AppError('Perjalanan box tidak sedang aktif', 409);
    }

    if (!driverTrip.arrived_at) {
      throw new AppError('Box belum tiba di lokasi tujuan', 409);
    }

    if (!driverTrip.to_location_id) {
      throw new AppError('Lokasi tujuan perjalanan tidak tersedia', 409);
    }

    const isSuperAdmin = authUser.roles.includes(ROLE.SUPER_ADMIN);

    if (!isSuperAdmin) {
      const user = await userRepository.findById(authUser.id);

      if (!user?.default_location_id) {
        throw new AppError('Lokasi akun PIC belum tersedia', 400);
      }

      if (user.default_location_id !== driverTrip.to_location_id) {
        throw new AppError(
          'Anda hanya dapat mengeluarkan shipment yang tiba di lokasi Anda',
          403
        );
      }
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

    const removedAt = new Date();
    const trackingRows = [];
    const resultShipments = [];

    for (const shipment of shipments) {
      if (shipment.current_box_id !== box.id) {
        throw new AppError(`Shipment ${shipment.code} tidak berada di box ini`, 409);
      }

      if (shipment.current_driver_trip_id !== driverTrip.id) {
        throw new AppError(
          `Shipment ${shipment.code} tidak terhubung dengan perjalanan ini`,
          409
        );
      }

      if (shipment.current_location_id !== driverTrip.to_location_id) {
        throw new AppError(
          `Shipment ${shipment.code} belum berada di lokasi tujuan perjalanan`,
          409
        );
      }

      if (
        ![SHIPMENT_STATUS.AT_TRANSIT, SHIPMENT_STATUS.AT_DESTINATION].includes(
          shipment.status
        )
      ) {
        throw new AppError(
          `Shipment ${shipment.code} belum dapat dikeluarkan dari box`,
          409
        );
      }

      const nextStatus =
        shipment.destination_location_id === driverTrip.to_location_id
          ? SHIPMENT_STATUS.AT_DESTINATION
          : SHIPMENT_STATUS.AT_TRANSIT;

      const [updatedShipmentCount] = await shipmentRepository.unloadShipmentFromBox(
        shipment.id,
        box.id,
        driverTrip.id,
        driverTrip.to_location_id,
        nextStatus,
        transaction
      );

      if (updatedShipmentCount !== 1) {
        throw new AppError(`Shipment ${shipment.code} gagal dikeluarkan dari box`, 409);
      }

      const boxShipment = boxShipments.find((item) => item.shipment_id === shipment.id);
      const [updatedBoxShipmentCount] = await boxShipmentRepository.markBoxShipmentRemoved(
        boxShipment.id,
        removedAt,
        transaction
      );

      if (updatedBoxShipmentCount !== 1) {
        throw new AppError(`Riwayat box shipment ${shipment.code} gagal diperbarui`, 409);
      }

      trackingRows.push({
        shipment_id: shipment.id,
        box_id: box.id,
        driver_trip_id: driverTrip.id,
        location_id: driverTrip.to_location_id,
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
          driver_trip_code: driverTrip.code,
        },
      });

      resultShipments.push({
        id: shipment.id,
        code: shipment.code,
        status: nextStatus,
      });
    }

    await shipmentTrackingRepository.bulkCreateShipmentTracking(trackingRows, transaction);
    const remainingShipmentCount =
      await boxShipmentRepository.countActiveBoxShipmentsByBoxId(box.id, transaction);
    let boxStatus = box.status;

    if (remainingShipmentCount === 0) {
      const [updatedBoxCount] = await boxRepository.completeBoxById(
        box.id,
        removedAt,
        transaction
      );
      if (updatedBoxCount !== 1) {
        throw new AppError('Box gagal diselesaikan', 409);
      }
      boxStatus = BOXES_STATUS.COMPLETED;
    }

    return {
      box: {
        id: box.id,
        code: box.code,
        status: boxStatus,
      },
      driver_trip: {
        id: driverTrip.id,
        code: driverTrip.code,
        status: driverTrip.status,
        arrived_at: driverTrip.arrived_at,
      },
      removed_count: shipments.length,
      remaining_count: remainingShipmentCount,
      removed_at: removedAt,
      shipments: resultShipments,
    };
  });
};

export const forwardBoxShipmentsService = async (authUser, sourceBoxId, payload) => {
  return sequelize.transaction(async (transaction) => {
    const sourceBox = await boxRepository.findBoxByIdForUpdate(sourceBoxId, transaction);
    if (!sourceBox) {
      throw new AppError('Box asal tidak ditemukan', 404);
    }
    if (sourceBox.status !== BOXES_STATUS.PICKED_UP) {
      throw new AppError(
        'Shipment hanya dapat diteruskan dari box yang sudah dipickup',
        409
      );
    }
    const sourceTrip = await driverTripRepository.findDriverTripByBoxIdForUpdate(
      sourceBox.id,
      transaction
    );

    if (!sourceTrip) {
      throw new AppError('Perjalanan box asal tidak ditemukan', 404);
    }

    if (sourceTrip.status !== TRIP_STATUS.DEPARTED) {
      throw new AppError('Perjalanan box asal tidak sedang aktif', 409);
    }

    if (!sourceTrip.arrived_at) {
      throw new AppError('Box asal belum tiba di lokasi tujuan', 409);
    }

    const isSuperAdmin = authUser.roles.includes(ROLE.SUPER_ADMIN);
    if (!isSuperAdmin) {
      const user = await userRepository.findById(authUser.id);
      if (!user?.default_location_id) {
        throw new AppError('Lokasi akun PIC belum tersedia', 400);
      }

      if (user.default_location_id !== sourceTrip.to_location_id) {
        throw new AppError(
          'Anda hanya dapat meneruskan shipment yang tiba di lokasi Anda',
          403
        );
      }
    }

    if (payload.target_box_id === sourceBox.id) {
      throw new AppError('Box tujuan tidak boleh sama dengan box asal', 400);
    }

    const targetBox = await boxRepository.findBoxByIdForUpdate(
      payload.target_box_id,
      transaction
    );

    if (!targetBox) {
      throw new AppError('Box tujuan tidak ditemukan', 404);
    }

    if (targetBox.status !== BOXES_STATUS.OPEN) {
      throw new AppError(`Box tujuan ${targetBox.code} sudah tidak terbuka`, 409);
    }

    if (targetBox.location_id !== sourceTrip.to_location_id) {
      throw new AppError(
        `Box tujuan ${targetBox.code} bukan berasal dari lokasi kedatangan`,
        409
      );
    }

    const boxShipments =
      await boxShipmentRepository.findActiveBoxShipmentsByShipmentIdsForUpdate(
        sourceBox.id,
        payload.shipment_ids,
        transaction
      );

    if (boxShipments.length !== payload.shipment_ids.length) {
      throw new AppError('Satu atau lebih shipment tidak ditemukan di box asal', 409);
    }

    const shipments = await shipmentRepository.findShipmentsByIdsForUpdate(
      payload.shipment_ids,
      transaction
    );

    if (shipments.length !== payload.shipment_ids.length) {
      throw new AppError('Satu atau lebih data shipment tidak ditemukan', 409);
    }

    for (const shipment of shipments) {
      if (shipment.current_box_id !== sourceBox.id) {
        throw new AppError(
          `Shipment ${shipment.code} tidak berada di box ${sourceBox.code}`,
          409
        );
      }

      if (shipment.current_driver_trip_id !== sourceTrip.id) {
        throw new AppError(
          `Shipment ${shipment.code} tidak terhubung dengan perjalanan box ini`,
          409
        );
      }

      if (shipment.current_location_id !== sourceTrip.to_location_id) {
        throw new AppError(
          `Shipment ${shipment.code} belum berada di lokasi kedatangan`,
          409
        );
      }

      if (shipment.current_location_id === shipment.destination_location_id) {
        throw new AppError(
          `Shipment ${shipment.code} sudah berada di tujuan akhir dan tidak dapat diteruskan`,
          409
        );
      }

      if (shipment.status !== SHIPMENT_STATUS.AT_TRANSIT) {
        throw new AppError(
          `Shipment ${shipment.code} tidak dapat diteruskan karena status saat ini ${shipment.status}`,
          409
        );
      }
    }

    const now = new Date();
    const trackingRows = [];

    for (const shipment of shipments) {
      const boxShipment = boxShipments.find((item) => item.shipment_id === shipment.id);
      const [removedCount] = await boxShipmentRepository.markBoxShipmentRemoved(
        boxShipment.id,
        now,
        transaction
      );

      if (removedCount !== 1) {
        throw new AppError(
          `Shipment ${shipment.code} gagal dikeluarkan dari box ${sourceBox.code}`,
          409
        );
      }
      await boxShipmentRepository.createBoxShipment(
        {
          box_id: targetBox.id,
          shipment_id: shipment.id,
          added_by_id: authUser.id,
          source: BOX_SHIPMENT_SOURCE.PIC,
        },
        transaction
      );
      const [updatedShipmentCount] = await shipmentRepository.forwardShipmentToBox(
        shipment.id,
        sourceBox.id,
        sourceTrip.id,
        targetBox.id,
        sourceTrip.to_location_id,
        transaction
      );

      if (updatedShipmentCount !== 1) {
        throw new AppError(
          `Shipment ${shipment.code} gagal diteruskan ke box ${targetBox.code}`,
          409
        );
      }

      trackingRows.push({
        shipment_id: shipment.id,
        box_id: sourceBox.id,
        driver_trip_id: sourceTrip.id,
        location_id: sourceTrip.to_location_id,
        from_location_id: null,
        to_location_id: null,
        actor_id: authUser.id,
        event_type: SHIPMENT_TRACKING_EVENT.UNBOXED,
        shipment_status: SHIPMENT_STATUS.AT_TRANSIT,
        title: 'Kiriman dikeluarkan dari box',
        description: `Kiriman dikeluarkan dari box ${sourceBox.code}.`,
        metadata: {
          shipment_code: shipment.code,
          box_code: sourceBox.code,
          driver_trip_code: sourceTrip.code,
        },
      });

      trackingRows.push({
        shipment_id: shipment.id,
        box_id: targetBox.id,
        driver_trip_id: null,
        location_id: sourceTrip.to_location_id,
        from_location_id: null,
        to_location_id: null,
        actor_id: authUser.id,
        event_type: SHIPMENT_TRACKING_EVENT.BOXED,
        shipment_status: SHIPMENT_STATUS.BOXED,
        title: 'Kiriman dimasukkan ke box',
        description: `Kiriman diteruskan melalui box ${targetBox.code}.`,
        metadata: {
          shipment_code: shipment.code,
          box_code: targetBox.code,
          previous_box_code: sourceBox.code,
        },
      });
    }

    await shipmentTrackingRepository.bulkCreateShipmentTracking(trackingRows, transaction);
    const remainingCount = await boxShipmentRepository.countActiveBoxShipmentsByBoxId(
      sourceBox.id,
      transaction
    );

    let sourceBoxStatus = sourceBox.status;

    if (remainingCount === 0) {
      const [updatedBoxCount] = await boxRepository.completeBoxById(
        sourceBox.id,
        now,
        transaction
      );

      if (updatedBoxCount !== 1) {
        throw new AppError(`Box ${sourceBox.code} gagal diselesaikan`, 409);
      }

      sourceBoxStatus = BOXES_STATUS.COMPLETED;
    }

    return {
      source_box: {
        id: sourceBox.id,
        code: sourceBox.code,
        status: sourceBoxStatus,
        remaining_count: remainingCount,
      },

      target_box: {
        id: targetBox.id,
        code: targetBox.code,
        status: targetBox.status,
      },

      forwarded_count: shipments.length,

      shipments: shipments.map((shipment) => ({
        id: shipment.id,
        code: shipment.code,
        status: SHIPMENT_STATUS.BOXED,
      })),
    };
  });
};

export const entrustBoxShipmentsService = async (authUser, boxId, payload) => {
  return sequelize.transaction(async (transaction) => {
    const box = await boxRepository.findBoxByIdForUpdate(boxId, transaction);

    if (!box) {
      throw new AppError('Box tidak ditemukan', 404);
    }

    if (box.status !== BOXES_STATUS.PICKED_UP) {
      throw new AppError(
        'Shipment hanya dapat dititipkan dari box yang sudah dipickup',
        409
      );
    }

    const driverTrip = await driverTripRepository.findDriverTripByBoxIdForUpdate(
      box.id,
      transaction
    );

    if (!driverTrip) {
      throw new AppError('Perjalanan box tidak ditemukan', 404);
    }

    if (driverTrip.status !== TRIP_STATUS.DEPARTED) {
      throw new AppError('Perjalanan box tidak sedang aktif', 409);
    }

    if (!driverTrip.arrived_at) {
      throw new AppError('Box belum tiba di lokasi tujuan', 409);
    }

    const isSuperAdmin = authUser.roles.includes(ROLE.SUPER_ADMIN);

    if (!isSuperAdmin) {
      const user = await userRepository.findById(authUser.id);

      if (!user?.default_location_id) {
        throw new AppError('Lokasi akun PIC belum tersedia', 400);
      }

      if (user.default_location_id !== driverTrip.to_location_id) {
        throw new AppError(
          'Anda hanya dapat menitipkan shipment yang tiba di lokasi Anda',
          403
        );
      }
    }
    const courier = await userRepository.findActiveUserWithRolesForUpdate(
      payload.courier_id,
      transaction
    );

    const courierHasDriverRole =
      courier?.role === ROLE.DRIVER ||
      courier?.userRoles?.some((item) => item.role === ROLE.DRIVER);

    if (!courier || !courierHasDriverRole) {
      throw new AppError(
        'Kurir tidak ditemukan, tidak aktif, atau tidak memiliki role driver',
        404
      );
    }

    if (!courier.default_location_id) {
      throw new AppError('Kurir belum memiliki lokasi', 409);
    }

    if (courier.default_location_id !== driverTrip.to_location_id) {
      throw new AppError(
        `Kurir ${courier.name} tidak terdaftar di lokasi tujuan shipment`,
        409
      );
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

    const activeBagRows = await courierBagRepository.findActiveByShipmentIdsForUpdate(
      payload.shipment_ids,
      transaction
    );

    if (activeBagRows.length > 0) {
      const activeShipment = shipments.find(
        (shipment) => shipment.id === activeBagRows[0].shipment_id
      );

      throw new AppError(
        `Shipment ${activeShipment?.code ?? activeBagRows[0].shipment_id} sudah dititipkan ke kurir`,
        409
      );
    }

    for (const shipment of shipments) {
      if (shipment.current_box_id !== box.id) {
        throw new AppError(
          `Shipment ${shipment.code} tidak berada di box ${box.code}`,
          409
        );
      }

      if (shipment.current_driver_trip_id !== driverTrip.id) {
        throw new AppError(
          `Shipment ${shipment.code} tidak terhubung dengan perjalanan box ini`,
          409
        );
      }

      if (shipment.current_location_id !== driverTrip.to_location_id) {
        throw new AppError(
          `Shipment ${shipment.code} belum berada di lokasi kedatangan`,
          409
        );
      }

      if (shipment.current_location_id !== shipment.destination_location_id) {
        throw new AppError(
          `Shipment ${shipment.code} masih berada di lokasi transit dan tidak dapat dititipkan ke kurir`,
          409
        );
      }

      if (shipment.status !== SHIPMENT_STATUS.AT_DESTINATION) {
        throw new AppError(
          `Shipment ${shipment.code} tidak dapat dititipkan karena status saat ini ${shipment.status}`,
          409
        );
      }
    }

    const now = new Date();
    const trackingRows = [];

    for (const shipment of shipments) {
      const boxShipment = boxShipments.find((item) => item.shipment_id === shipment.id);

      const [removedCount] = await boxShipmentRepository.markBoxShipmentRemoved(
        boxShipment.id,
        now,
        transaction
      );

      if (removedCount !== 1) {
        throw new AppError(
          `Shipment ${shipment.code} gagal dikeluarkan dari box ${box.code}`,
          409
        );
      }

      const [updatedShipmentCount] = await shipmentRepository.entrustShipmentToCourier(
        shipment.id,
        box.id,
        driverTrip.id,
        driverTrip.to_location_id,
        transaction
      );

      if (updatedShipmentCount !== 1) {
        throw new AppError(`Shipment ${shipment.code} gagal dititipkan ke kurir`, 409);
      }

      trackingRows.push({
        shipment_id: shipment.id,

        box_id: box.id,
        driver_trip_id: driverTrip.id,

        location_id: driverTrip.to_location_id,
        from_location_id: null,
        to_location_id: null,

        actor_id: authUser.id,

        event_type: SHIPMENT_TRACKING_EVENT.INTERNAL_COURIER_ASSIGNED,

        shipment_status: SHIPMENT_STATUS.AT_DESTINATION,

        title: 'Kiriman dititipkan ke kurir internal',

        description: `Kiriman dititipkan kepada ${courier.name} untuk diteruskan ke penerima.`,

        metadata: {
          shipment_code: shipment.code,
          box_code: box.code,

          courier_id: courier.id,
          courier_name: courier.name,

          driver_trip_code: driverTrip.code,
        },
      });
    }

    await courierBagRepository.bulkAssignShipmentsToCourier(
      shipments.map((shipment) => ({
        courier_id: courier.id,
        shipment_id: shipment.id,
      })),
      transaction
    );

    await shipmentTrackingRepository.bulkCreateShipmentTracking(trackingRows, transaction);
    const remainingCount = await boxShipmentRepository.countActiveBoxShipmentsByBoxId(
      box.id,
      transaction
    );

    let boxStatus = box.status;

    if (remainingCount === 0) {
      const [updatedBoxCount] = await boxRepository.completeBoxById(
        box.id,
        now,
        transaction
      );

      if (updatedBoxCount !== 1) {
        throw new AppError(`Box ${box.code} gagal diselesaikan`, 409);
      }

      boxStatus = BOXES_STATUS.COMPLETED;
    }

    return {
      box: {
        id: box.id,
        code: box.code,
        status: boxStatus,
        remaining_count: remainingCount,
      },

      courier: {
        id: courier.id,
        name: courier.name,
      },

      entrusted_count: shipments.length,

      shipments: shipments.map((shipment) => ({
        id: shipment.id,
        code: shipment.code,
        status: SHIPMENT_STATUS.AT_DESTINATION,
      })),
    };
  });
};
