import {
  BOXES_STATUS,
  DRIVER_TRIP_STATUS,
  PICKUP_CANCELLATION_STATUS,
  ROLE,
  SHIPMENT_STATUS,
  SHIPMENT_TRACKING_EVENT_TYPE,
} from '#constants/enums.constants';
import db from '#database/models/index';
import { AppError } from '#errors/app.error';

import {
  findBoxForUpdate,
  getActiveBoxShipments,
  isFinalShipmentStatus,
} from '../driver-trip.helpers.js';
import { getDriverTripByIdService } from '../driver-trip-base.service.js';

const {
  sequelize,
  DriverTrip,
  BoxShipment,
  Shipment,
  ShipmentTracking,
  DeliveryProof,
  Location,
  PickupCancellationRequest,
} = db;

/**
 * Functions:
 * - findDriverTripForUpdate
 * - assertActorCanOperateTrip
 * - getShipmentArrivalStatus
 * - getShipmentUnloadStatus
 * - getArrivalEventType
 * - departDriverTripService
 * - arriveDriverTripService
 * - arriveDriverTripPicLessService
 * - unloadDriverTripService
 * - completeDriverTripService
 */

const findDriverTripForUpdate = async (id, transaction) => {
  const driverTrip = await DriverTrip.findByPk(id, {
    transaction,
    lock: transaction.LOCK.UPDATE,
  });

  if (!driverTrip) {
    throw new AppError('Trip driver tidak ditemukan', 404);
  }

  return driverTrip;
};

const assertActorCanOperateTrip = (driverTrip, actor) => {
  if (!actor) {
    throw new AppError('User login tidak valid', 401);
  }

  if (actor.role === ROLE.SUPER_ADMIN || actor.role === ROLE.PIC) return;

  if (actor.role === ROLE.DRIVER && actor.id === driverTrip.driver_id) return;

  throw new AppError('Anda tidak berhak memproses trip driver ini', 403);
};

const getShipmentArrivalStatus = () => {
  // Tidak menambah enum baru: status transit/tujuan sama-sama memakai status yang sudah ada.
  return SHIPMENT_STATUS.AT_LOCATION;
};

const getShipmentUnloadStatus = () => {
  // Setelah keluar dari box, shipment berada di lokasi saat ini.
  // Jika belum tujuan akhir, shipment nanti bisa di-scan lagi ke box berikutnya.
  return SHIPMENT_STATUS.AT_LOCATION;
};

const getArrivalEventType = (shipment, toLocationId) => {
  return shipment.destination_location_id === toLocationId
    ? SHIPMENT_TRACKING_EVENT_TYPE.ARRIVED_AT_DESTINATION
    : SHIPMENT_TRACKING_EVENT_TYPE.ARRIVED_AT_LOCATION;
};

export const departDriverTripService = async (id, actor, payload = {}) => {
  const result = await sequelize.transaction(async (transaction) => {
    const driverTrip = await findDriverTripForUpdate(id, transaction);

    assertActorCanOperateTrip(driverTrip, actor);

    if (driverTrip.status !== DRIVER_TRIP_STATUS.PREPARING) {
      throw new AppError('Trip driver tidak dalam status preparing', 409);
    }

    const box = await findBoxForUpdate(driverTrip.box_id, transaction);

    if ([BOXES_STATUS.COMPLETED, BOXES_STATUS.CANCELLED].includes(box.status)) {
      throw new AppError(
        'Box sudah completed/cancelled dan tidak bisa diberangkatkan',
        409
      );
    }

    const activeBoxShipments = await getActiveBoxShipments(box.id, transaction);

    if (!activeBoxShipments.length) {
      throw new AppError(
        'Box tidak memiliki shipment aktif untuk diberangkatkan',
        400
      );
    }

    const destinationLocationId =
      payload.to_location_id ||
      driverTrip.to_location_id ||
      box.destination_location_id;

    const sourceLocation = await Location.findByPk(driverTrip.from_location_id, {
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (!sourceLocation) {
      throw new AppError('Lokasi asal trip tidak ditemukan', 404);
    }

    if (
      payload.to_location_id &&
      driverTrip.to_location_id &&
      payload.to_location_id !== driverTrip.to_location_id
    ) {
      throw new AppError(
        'Lokasi tujuan trip tidak dapat diubah saat keberangkatan',
        409
      );
    }

    if (
      box.destination_location_id &&
      destinationLocationId !== box.destination_location_id
    ) {
      throw new AppError(
        'Tujuan trip harus sama dengan tujuan yang sudah ditetapkan pada box',
        409
      );
    }

    if (!destinationLocationId) {
      throw new AppError('Lokasi tujuan wajib dipilih sebelum pickup', 400);
    }

    if (destinationLocationId === driverTrip.from_location_id) {
      throw new AppError('Lokasi tujuan tidak boleh sama dengan lokasi asal', 400);
    }

    const destinationLocation = await Location.findOne({
      where: { id: destinationLocationId, is_active: true },
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (!destinationLocation) {
      throw new AppError('Lokasi tujuan tidak ditemukan atau tidak aktif', 404);
    }

    if (!box.destination_location_id) {
      await box.update(
        { destination_location_id: destinationLocationId },
        { transaction }
      );
    }

    let departingBoxShipments = activeBoxShipments;

    if (payload.shipments) {
      const selectedShipmentIds = new Set(
        payload.shipments.map((item) => item.shipment_id)
      );
      const activeShipmentIds = new Set(
        activeBoxShipments.map((item) => item.shipment_id)
      );
      const hasUnknownShipment = [...selectedShipmentIds].some(
        (shipmentId) => !activeShipmentIds.has(shipmentId)
      );

      if (hasUnknownShipment) {
        throw new AppError(
          'Pilihan shipment tidak sesuai dengan shipment aktif dalam box',
          409
        );
      }

      departingBoxShipments = activeBoxShipments.filter((item) =>
        selectedShipmentIds.has(item.shipment_id)
      );

      if (!departingBoxShipments.length) {
        throw new AppError('Minimal satu shipment harus dipilih', 400);
      }

      const removedBoxShipments = activeBoxShipments.filter(
        (item) => !selectedShipmentIds.has(item.shipment_id)
      );

      for (const boxShipment of removedBoxShipments) {
        const shipment = boxShipment.shipment;

        // Shipment yang tidak dipilih tidak pernah ikut perjalanan box ini.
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
            actor_id: actor.id,
            event_type: SHIPMENT_TRACKING_EVENT_TYPE.STATUS_CHANGED,
            shipment_status: SHIPMENT_STATUS.PENDING,
            notes: 'Shipment tidak dipilih saat pengecekan pickup driver',
            metadata: {
              action: 'removed_from_box_during_pickup',
              box_code: box.code,
              shipment_code: shipment.code,
            },
          },
          { transaction }
        );
      }
    }

    const now = new Date();

    await box.update(
      {
        status: BOXES_STATUS.PICKED_UP,
        locked_at: box.locked_at || now,
        picked_up_at: now,
      },
      { transaction }
    );

    await driverTrip.update(
      {
        to_location_id: destinationLocationId,
        status: DRIVER_TRIP_STATUS.DEPARTED,
        departed_at: now,
      },
      { transaction }
    );

    for (const boxShipment of departingBoxShipments) {
      const shipment = boxShipment.shipment;

      if (isFinalShipmentStatus(shipment.status)) {
        throw new AppError(
          `Shipment ${shipment.code} sudah completed/cancelled`,
          409
        );
      }

      await Shipment.update(
        {
          current_driver_trip_id: driverTrip.id,
          current_box_id: box.id,
          status: SHIPMENT_STATUS.IN_TRANSIT,
        },
        {
          where: { id: shipment.id },
          transaction,
        }
      );

      await ShipmentTracking.create(
        {
          shipment_id: shipment.id,
          box_id: box.id,
          driver_trip_id: driverTrip.id,
          location_id: driverTrip.from_location_id,
          from_location_id: driverTrip.from_location_id,
          to_location_id: destinationLocationId,
          actor_id: actor.id,
          event_type: SHIPMENT_TRACKING_EVENT_TYPE.DEPARTED,
          shipment_status: SHIPMENT_STATUS.IN_TRANSIT,
          notes: `Driver berangkat membawa box ${box.code}`,
          metadata: {
            box_code: box.code,
            driver_trip_code: driverTrip.code,
            shipment_code: shipment.code,
          },
        },
        { transaction }
      );
    }

    return {
      driver_trip_id: driverTrip.id,
      affected_shipments: departingBoxShipments.length,
    };
  });

  return {
    ...result,
    trip: await getDriverTripByIdService(id),
  };
};

export const arriveDriverTripService = async (
  id,
  actor,
  payload = {},
  options = {}
) => {
  const run = async (transaction) => {
    const driverTrip = await findDriverTripForUpdate(id, transaction);

    assertActorCanOperateTrip(driverTrip, actor);

    if (driverTrip.status !== DRIVER_TRIP_STATUS.DEPARTED) {
      throw new AppError(
        'Trip driver belum berangkat atau sudah tidak dalam perjalanan',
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
      throw new AppError('Trip tidak dapat ditandai sampai selama pembatalan menunggu keputusan PIC', 409);
    }

    if (driverTrip.arrived_at) {
      throw new AppError('Trip driver sudah pernah ditandai sampai', 409);
    }

    const box = await findBoxForUpdate(driverTrip.box_id, transaction);
    const activeBoxShipments = await getActiveBoxShipments(box.id, transaction);

    if (!activeBoxShipments.length) {
      throw new AppError(
        'Tidak ada shipment aktif dalam box untuk ditandai sampai',
        400
      );
    }

    const now = new Date();

    await driverTrip.update(
      {
        status: DRIVER_TRIP_STATUS.ARRIVED,
        arrived_at: now,
      },
      { transaction }
    );

    for (const boxShipment of activeBoxShipments) {
      const shipment = boxShipment.shipment;
      const nextStatus = getShipmentArrivalStatus(
        shipment,
        driverTrip.to_location_id
      );
      const eventType = getArrivalEventType(
        shipment,
        driverTrip.to_location_id
      );

      await Shipment.update(
        {
          current_location_id: driverTrip.to_location_id,
          status: nextStatus,
        },
        {
          where: { id: shipment.id },
          transaction,
        }
      );

      await ShipmentTracking.create(
        {
          shipment_id: shipment.id,
          box_id: box.id,
          driver_trip_id: driverTrip.id,
          location_id: driverTrip.to_location_id,
          from_location_id: driverTrip.from_location_id,
          to_location_id: driverTrip.to_location_id,
          actor_id: actor.id,
          event_type: eventType,
          shipment_status: nextStatus,
          notes: `Driver sampai di lokasi tujuan/transit dengan box ${box.code}`,
          metadata: {
            box_code: box.code,
            driver_trip_code: driverTrip.code,
            shipment_code: shipment.code,
            is_final_destination:
              shipment.destination_location_id === driverTrip.to_location_id,
          },
        },
        { transaction }
      );

      await DeliveryProof.create(
        {
          shipment_id: shipment.id,
          uploaded_by_id: actor.id,
          file_url: payload.notes,
          notes: null,
        },
        { transaction }
      );
    }

    return {
      driver_trip_id: driverTrip.id,
      affected_shipments: activeBoxShipments.length,
    };
  };

  const result = options.transaction
    ? await run(options.transaction)
    : await sequelize.transaction(run);

  const currentTransaction = options.transaction ? options.transaction : null;

  return {
    ...result,
    trip: await getDriverTripByIdService(id, {
      transaction: currentTransaction,
    }),
  };
};

export const arriveDriverTripPicLessService = async (
  id,
  actor,
  payload = {}
) => {
  return await sequelize.transaction(async (transaction) => {
    const arrivalResult = await arriveDriverTripService(id, actor, payload, {
      transaction,
    });

    const unloadPayload = {
      ...payload,
      unload_all: true,
    };

    const unloadResult = await unloadDriverTripService(id, actor, unloadPayload, {
      transaction,
    });

    const completionResult = await completeDriverTripService(id, actor, payload, {
      transaction,
    });

    return {
      ...arrivalResult,
      ...unloadResult,
      ...completionResult,
      trip: completionResult.trip,
    };
  });
};

export const arriveAndCompleteDriverTripService = async (
  id,
  actor,
  payload = {}
) => {
  return await sequelize.transaction(async (transaction) => {
    const arrivalResult = await arriveDriverTripService(id, actor, payload, {
      transaction,
    });
    const completionResult = await completeDriverTripService(id, actor, payload, {
      transaction,
    });

    return {
      ...arrivalResult,
      ...completionResult,
      trip: completionResult.trip,
    };
  });
};

export const unloadDriverTripService = async (
  id,
  actor,
  payload = {},
  options = {}
) => {
  const run = async (transaction) => {
    const driverTrip = await findDriverTripForUpdate(id, transaction);

    assertActorCanOperateTrip(driverTrip, actor);

    if (
      driverTrip.status !== DRIVER_TRIP_STATUS.ARRIVED &&
      driverTrip.status !== DRIVER_TRIP_STATUS.COMPLETED
    ) {
      throw new AppError('Trip driver harus sudah sampai sebelum unload', 409);
    }

    const box = await findBoxForUpdate(driverTrip.box_id, transaction);
    const activeBoxShipments = await getActiveBoxShipments(box.id, transaction);

    if (!activeBoxShipments.length) {
      throw new AppError(
        'Tidak ada shipment aktif dalam box untuk di-unload',
        400
      );
    }

    const selectedBoxShipments = payload.unload_all
      ? activeBoxShipments
      : activeBoxShipments.filter((boxShipment) =>
          payload.shipment_ids.includes(boxShipment.shipment_id)
        );

    if (!selectedBoxShipments.length) {
      throw new AppError(
        'Shipment yang dipilih tidak ditemukan di box aktif ini',
        404
      );
    }

    if (
      !payload.unload_all &&
      selectedBoxShipments.length !== payload.shipment_ids.length
    ) {
      throw new AppError(
        'Sebagian shipment yang dipilih tidak aktif di box ini',
        400
      );
    }

    const now = new Date();
    const unloadedShipments = [];

    for (const boxShipment of selectedBoxShipments) {
      const shipment = boxShipment.shipment;
      const nextStatus = getShipmentUnloadStatus(
        shipment,
        driverTrip.to_location_id
      );

      await boxShipment.update(
        {
          removed_at: now,
        },
        { transaction }
      );

      await Shipment.update(
        {
          current_box_id: null,
          current_driver_trip_id: null,
          current_location_id: driverTrip.to_location_id,
          status: nextStatus,
        },
        {
          where: { id: shipment.id },
          transaction,
        }
      );

      await ShipmentTracking.create(
        {
          shipment_id: shipment.id,
          box_id: box.id,
          driver_trip_id: driverTrip.id,
          location_id: driverTrip.to_location_id,
          from_location_id: driverTrip.from_location_id,
          to_location_id: driverTrip.to_location_id,
          actor_id: actor.id,
          event_type: SHIPMENT_TRACKING_EVENT_TYPE.SCANNED_BY_PIC_AT_LOCATION,
          shipment_status: nextStatus,
          notes: `Shipment dikeluarkan dari box ${box.code}`,
          metadata: {
            box_code: box.code,
            driver_trip_code: driverTrip.code,
            shipment_code: shipment.code,
            unload_all: Boolean(payload.unload_all),
            is_final_destination:
              shipment.destination_location_id === driverTrip.to_location_id,
          },
        },
        { transaction }
      );

      unloadedShipments.push({
        id: shipment.id,
        code: shipment.code,
        status: nextStatus,
      });
    }

    const remainingActiveCount = await BoxShipment.count({
      where: {
        box_id: box.id,
        removed_at: null,
      },
      transaction,
    });
    if (remainingActiveCount === 0) {
      await box.update(
        {
          status: BOXES_STATUS.COMPLETED,
          completed_at: box.completed_at || now,
        },
        { transaction }
      );
    }

    return {
      driver_trip_id: driverTrip.id,
      unloaded_count: unloadedShipments.length,
      remaining_active_count: remainingActiveCount,
      unloaded_shipments: unloadedShipments,
    };
  };

  const result = options.transaction
    ? await run(options.transaction)
    : await sequelize.transaction(run);

  const currentTransaction = options.transaction ? options.transaction : null;

  return {
    ...result,
    trip: await getDriverTripByIdService(id, {
      transaction: currentTransaction,
    }),
  };
};

export const completeDriverTripService = async (
  id,
  actor,
  payload = {},
  options = {}
) => {
  const run = async (transaction) => {
    const driverTrip = await findDriverTripForUpdate(id, transaction);

    assertActorCanOperateTrip(driverTrip, actor);

    if (
      driverTrip.status !== DRIVER_TRIP_STATUS.ARRIVED &&
      driverTrip.status !== DRIVER_TRIP_STATUS.COMPLETED
    ) {
      throw new AppError(
        'Trip driver hanya bisa diselesaikan setelah status arrived',
        409
      );
    }

    const box = await findBoxForUpdate(driverTrip.box_id, transaction);
    const remainingActiveCount = await BoxShipment.count({
      where: {
        box_id: box.id,
        removed_at: null,
      },
      transaction,
      lock: transaction.LOCK.UPDATE,
    });
    const wasAlreadyCompleted =
      driverTrip.status === DRIVER_TRIP_STATUS.COMPLETED;

    // if (remainingActiveCount > 0) {
    //   throw new AppError(
    //     'Masih ada shipment aktif di box. Unload semua shipment terlebih dahulu',
    //     409
    //   );
    // }

    const now = new Date();

    if (driverTrip.status !== DRIVER_TRIP_STATUS.COMPLETED) {
      await driverTrip.update(
        {
          status: DRIVER_TRIP_STATUS.COMPLETED,
          completed_at: now,
          notes: payload.notes ?? driverTrip.notes,
        },
        { transaction }
      );
    }

    if (
      remainingActiveCount === 0 &&
      (box.status !== BOXES_STATUS.COMPLETED || !box.completed_at)
    ) {
      await box.update(
        {
          status: BOXES_STATUS.COMPLETED,
          completed_at: box.completed_at || now,
        },
        { transaction }
      );
    }

    return {
      driver_trip_id: driverTrip.id,
      remaining_active_count: remainingActiveCount,
      already_completed: wasAlreadyCompleted,
    };
  };

  const result = options.transaction
    ? await run(options.transaction)
    : await sequelize.transaction(run);

  const currentTransaction = options.transaction ? options.transaction : null;

  return {
    ...result,
    trip: await getDriverTripByIdService(id, {
      transaction: currentTransaction,
    }),
  };
};
