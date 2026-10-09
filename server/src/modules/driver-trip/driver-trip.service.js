import sequelize from '#config/db.config';
import * as boxRepository from '#modules/box/box.repository';
import * as boxShipmentRepository from '#modules/box-shipment/box-shipment.repository';
import {
  generatePicLessBoxData,
  getPicLessBoxCodePrefix,
} from '#modules/code-sequence/code-sequence.service';
import * as driverTripRepository from '#modules/driver-trip/driver-trip.repository';
import * as locationRepository from '#modules/location/location.repository';
import * as shipmentRepository from '#modules/shipment/shipment.repository';
import * as shipmentTrackingRepository from '#modules/shipment-tracking/shipment-tracking.repository';
import {
  BOX_SHIPMENT_SOURCE,
  BOXES_STATUS,
  OPERATION_MODE,
  SHIPMENT_STATUS,
  SHIPMENT_TRACKING_EVENT,
  TRIP_STATUS,
} from '#shared/constants/enum.constants';
import { AppError } from '#shared/errors/app.error';
import { getOperationalDate } from '#shared/utils/operational-date';

const validateShipmentForPickup = (shipment, trip, box) => {
  if (shipment.current_box_id !== box.id) {
    throw new AppError(`Shipment ${shipment.code} tidak berada di box ini`, 409);
  }

  if (shipment.current_driver_trip_id !== null) {
    throw new AppError(`Shipment ${shipment.code} sudah terhubung ke perjalanan`, 409);
  }

  if (shipment.current_location_id !== trip.from_location_id) {
    throw new AppError(`Shipment ${shipment.code} tidak berada di lokasi asal`, 409);
  }

  if (shipment.status !== SHIPMENT_STATUS.READY_FOR_PICKUP) {
    throw new AppError(
      `Shipment ${shipment.code} tidak dapat dibawa karena status saat ini ${shipment.status}`,
      409
    );
  }
};

const findOrCreateReplacementBox = async (
  originLocation,
  shipmentCategory,
  operationalDate,
  transaction
) => {
  const codePrefix = getPicLessBoxCodePrefix(
    originLocation,
    shipmentCategory,
    operationalDate
  );
  let replacementBox = await boxRepository.findOpenPicLessBox({
    locationId: originLocation.id,
    boxDate: operationalDate,
    codePrefix,
    transaction,
  });

  if (!replacementBox) {
    const boxData = await generatePicLessBoxData(
      originLocation,
      shipmentCategory,
      transaction,
      operationalDate
    );

    replacementBox = await boxRepository.createPicLessBox({
      code: boxData.code,
      name: boxData.name,
      locationId: originLocation.id,
      boxDate: boxData.boxDate,
      transaction,
    });
  }

  return replacementBox;
};

export const departDriverTripService = async (authUser, tripId, payload) => {
  return sequelize.transaction(async (transaction) => {
    const trip = await driverTripRepository.findDriverTripByIdForUpdate(
      tripId,
      transaction
    );

    if (!trip) {
      throw new AppError('Perjalanan tidak ditemukan', 404);
    }

    if (trip.status !== TRIP_STATUS.ASSIGNED) {
      throw new AppError('Perjalanan sudah tidak dapat diberangkatkan', 409);
    }

    if (trip.driver_id !== authUser.id && trip.kenek_id !== authUser.id) {
      throw new AppError('Anda tidak ditugaskan pada perjalanan ini', 403);
    }

    const box = await boxRepository.findBoxByIdForUpdate(trip.box_id, transaction);

    if (!box) {
      throw new AppError('Box perjalanan tidak ditemukan', 404);
    }

    if (box.id !== trip.box_id) {
      throw new AppError('Box tidak sesuai dengan perjalanan', 409);
    }

    if (box.status !== BOXES_STATUS.ASSIGNED || box.picked_up_at) {
      throw new AppError('Box sudah tidak dapat dipickup', 409);
    }

    const originLocation = await locationRepository.findById(trip.from_location_id, {
      attributes: ['id', 'code', 'name', 'operation_mode'],
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (!originLocation) {
      throw new AppError('Lokasi asal perjalanan tidak ditemukan', 404);
    }

    const activeBoxShipments =
      await boxShipmentRepository.findActiveBoxShipmentsByBoxIdForUpdate(
        box.id,
        transaction
      );

    if (activeBoxShipments.length === 0) {
      throw new AppError('Box tidak memiliki shipment aktif', 409);
    }

    const activeShipmentIds = activeBoxShipments.map((item) => item.shipment_id);
    const shipments = await shipmentRepository.findShipmentsByIdsForUpdate(
      activeShipmentIds,
      transaction
    );

    if (shipments.length !== activeBoxShipments.length) {
      throw new AppError('Data shipment aktif dalam box tidak lengkap', 409);
    }

    const shipmentById = new Map(shipments.map((shipment) => [shipment.id, shipment]));

    for (const shipmentId of payload.shipment_ids) {
      if (!shipmentById.has(shipmentId)) {
        throw new AppError('Satu atau lebih shipment tidak aktif di dalam box', 409);
      }
    }

    for (const shipment of shipments) {
      validateShipmentForPickup(shipment, trip, box);
    }

    const selectedShipmentIds = new Set(payload.shipment_ids);
    const pickedUpShipments = shipments.filter((shipment) =>
      selectedShipmentIds.has(shipment.id)
    );
    const leftBehindShipments = shipments.filter(
      (shipment) => !selectedShipmentIds.has(shipment.id)
    );
    const now = new Date();
    const trackingRows = [];

    const [pickedUpCount] = await shipmentRepository.markShipmentsOnTheWay(
      payload.shipment_ids,
      box.id,
      trip.id,
      trip.from_location_id,
      transaction
    );

    if (pickedUpCount !== pickedUpShipments.length) {
      throw new AppError('Satu atau lebih shipment gagal diberangkatkan', 409);
    }

    for (const shipment of pickedUpShipments) {
      trackingRows.push({
        shipment_id: shipment.id,
        box_id: box.id,
        driver_trip_id: trip.id,
        location_id: trip.from_location_id,
        from_location_id: trip.from_location_id,
        to_location_id: trip.to_location_id,
        actor_id: authUser.id,
        event_type: SHIPMENT_TRACKING_EVENT.ON_THE_WAY,
        shipment_status: SHIPMENT_STATUS.ON_THE_WAY,
        title: 'Kiriman mulai dibawa',
        description: 'Kiriman mulai dibawa menuju lokasi tujuan.',
        metadata: {
          shipment_code: shipment.code,
          box_code: box.code,
          driver_trip_code: trip.code,
        },
      });
    }

    if (leftBehindShipments.length > 0) {
      const activeBoxShipmentByShipmentId = new Map(
        activeBoxShipments.map((item) => [item.shipment_id, item])
      );

      for (const shipment of leftBehindShipments) {
        const boxShipment = activeBoxShipmentByShipmentId.get(shipment.id);
        const [removedCount] = await boxShipmentRepository.markBoxShipmentRemoved(
          boxShipment.id,
          now,
          transaction
        );

        if (removedCount !== 1) {
          throw new AppError(`Shipment ${shipment.code} gagal dikeluarkan dari box`, 409);
        }
      }

      if (originLocation.operation_mode === OPERATION_MODE.PIC_LESS) {
        const operationalDate = getOperationalDate();
        const shipmentsByCategory = new Map();

        for (const shipment of leftBehindShipments) {
          const categoryShipments = shipmentsByCategory.get(shipment.shipment_category);

          if (categoryShipments) {
            categoryShipments.push(shipment);
          } else {
            shipmentsByCategory.set(shipment.shipment_category, [shipment]);
          }
        }

        for (const [shipmentCategory, categoryShipments] of shipmentsByCategory) {
          const replacementBox = await findOrCreateReplacementBox(
            originLocation,
            shipmentCategory,
            operationalDate,
            transaction
          );
          const categoryShipmentIds = categoryShipments.map((shipment) => shipment.id);

          await boxShipmentRepository.bulkCreateBoxShipments(
            categoryShipments.map((shipment) => ({
              box_id: replacementBox.id,
              shipment_id: shipment.id,
              added_by_id: authUser.id,
              source: BOX_SHIPMENT_SOURCE.SYSTEM,
            })),
            transaction
          );

          const [movedCount] = await shipmentRepository.moveShipmentsToReplacementBox(
            categoryShipmentIds,
            box.id,
            replacementBox.id,
            trip.from_location_id,
            transaction
          );

          if (movedCount !== categoryShipments.length) {
            throw new AppError(
              'Satu atau lebih shipment gagal dipindahkan ke box pengganti',
              409
            );
          }

          for (const shipment of categoryShipments) {
            trackingRows.push(
              {
                shipment_id: shipment.id,
                box_id: box.id,
                driver_trip_id: null,
                location_id: trip.from_location_id,
                from_location_id: null,
                to_location_id: null,
                actor_id: authUser.id,
                event_type: SHIPMENT_TRACKING_EVENT.UNBOXED,
                shipment_status: SHIPMENT_STATUS.READY_FOR_PICKUP,
                title: 'Kiriman dikeluarkan dari box',
                description: `Kiriman tidak dibawa dan dikeluarkan dari box ${box.code}.`,
                metadata: {
                  shipment_code: shipment.code,
                  box_code: box.code,
                },
              },
              {
                shipment_id: shipment.id,
                box_id: replacementBox.id,
                driver_trip_id: null,
                location_id: trip.from_location_id,
                from_location_id: null,
                to_location_id: null,
                actor_id: authUser.id,
                event_type: SHIPMENT_TRACKING_EVENT.BOXED,
                shipment_status: SHIPMENT_STATUS.BOXED,
                title: 'Kiriman dipindahkan ke box',
                description: `Kiriman dipindahkan ke box ${replacementBox.code}.`,
                metadata: {
                  shipment_code: shipment.code,
                  box_code: replacementBox.code,
                  previous_box_code: box.code,
                  source: BOX_SHIPMENT_SOURCE.SYSTEM,
                },
              }
            );
          }
        }
      } else {
        const leftBehindShipmentIds = leftBehindShipments.map((shipment) => shipment.id);
        const [releasedCount] = await shipmentRepository.releaseShipmentsAtOrigin(
          leftBehindShipmentIds,
          box.id,
          trip.from_location_id,
          transaction
        );

        if (releasedCount !== leftBehindShipments.length) {
          throw new AppError('Satu atau lebih shipment gagal dikeluarkan dari box', 409);
        }

        for (const shipment of leftBehindShipments) {
          trackingRows.push({
            shipment_id: shipment.id,
            box_id: box.id,
            driver_trip_id: null,
            location_id: trip.from_location_id,
            from_location_id: null,
            to_location_id: null,
            actor_id: authUser.id,
            event_type: SHIPMENT_TRACKING_EVENT.UNBOXED,
            shipment_status: SHIPMENT_STATUS.PENDING,
            title: 'Kiriman dikeluarkan dari box',
            description: `Kiriman tidak dibawa dan dikeluarkan dari box ${box.code}.`,
            metadata: {
              shipment_code: shipment.code,
              box_code: box.code,
            },
          });
        }
      }
    }

    await shipmentTrackingRepository.bulkCreateShipmentTracking(trackingRows, transaction);

    const [updatedTripCount] = await driverTripRepository.markDriverTripDepartedById(
      trip.id,
      now,
      transaction
    );

    if (updatedTripCount !== 1) {
      throw new AppError('Perjalanan gagal diberangkatkan', 409);
    }

    const [updatedBoxCount] = await boxRepository.markBoxPickedUpById(
      box.id,
      now,
      transaction
    );

    if (updatedBoxCount !== 1) {
      throw new AppError('Status pickup box gagal diperbarui', 409);
    }

    return {
      trip: {
        id: trip.id,
        code: trip.code,
        status: TRIP_STATUS.DEPARTED,
        departed_at: now,
      },
      box: {
        id: box.id,
        code: box.code,
        status: BOXES_STATUS.PICKED_UP,
      },
      picked_up_count: pickedUpShipments.length,
      left_behind_count: leftBehindShipments.length,
    };
  });
};
