import sequelize from '#config/db.config';
import * as boxRepository from '#modules/box/box.repository';
import * as boxShipmentRepository from '#modules/box-shipment/box-shipment.repository';
import * as shipmentRepository from '#modules/shipment/shipment.repository';
import * as shipmentTrackingRepository from '#modules/shipment-tracking/shipment-tracking.repository';
import * as userRepository from '#modules/user/user.repository';
import {
  BOX_SHIPMENT_SOURCE,
  BOXES_STATUS,
  ROLE,
  SHIPMENT_STATUS,
  SHIPMENT_TRACKING_EVENT,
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
