import sequelize from '#config/db.config';
import * as boxRepository from '#modules/box/box.repository';
import * as boxShipmentRepository from '#modules/box-shipment/box-shipment.repository';
import * as deliveryProofRepository from '#modules/delivery-proof/delivery-proof.repository';
import * as driverTripRepository from '#modules/driver-trip/driver-trip.repository';
import * as imageManagementRepository from '#modules/image-management/image-management.repository';
import * as locationRepository from '#modules/location/location.repository';
import * as shipmentRepository from '#modules/shipment/shipment.repository';
import { getStatusAfterRemovedFromBox } from '#modules/shipment/shipment.utils';
import * as shipmentTrackingRepository from '#modules/shipment-tracking/shipment-tracking.repository';
import { IMAGE_SOURCE_TYPE } from '#modules/upload/upload.constant';
import { uploadImagesService } from '#modules/upload/upload.service';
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

import {
  findOrCreateReplacementBox,
  loadAndValidateArrivalContext,
  validateProofFiles,
  validateShipmentForPickup,
} from '../driver-trip.helper.js';

export const departDriverTripService = async (authUser, tripId, payload, adminAudit = null) => {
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
            trackingRows.push({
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
            });
          }
        }
      } else {
        const shipmentsByNextStatus = new Map();

        for (const shipment of leftBehindShipments) {
          const nextStatus = getStatusAfterRemovedFromBox(shipment);
          const shipmentIds = shipmentsByNextStatus.get(nextStatus) ?? [];

          shipmentIds.push(shipment.id);
          shipmentsByNextStatus.set(nextStatus, shipmentIds);
        }

        let releasedCount = 0;

        for (const [nextStatus, shipmentIds] of shipmentsByNextStatus) {
          const [updatedCount] = await shipmentRepository.releaseShipmentsFromBox(
            shipmentIds,
            box.id,
            trip.from_location_id,
            nextStatus,
            transaction
          );

          releasedCount += updatedCount;
        }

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
            event_type: SHIPMENT_TRACKING_EVENT.REMOVED_FROM_BOX,
            shipment_status: getStatusAfterRemovedFromBox(shipment),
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

    if (adminAudit) await adminAudit(transaction);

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

export const arriveDriverTripService = async ({ authUser, tripId, payload, files, adminAudit = null }) => {
  validateProofFiles(files);

  await loadAndValidateArrivalContext({
    authUser,
    tripId,
    shipmentIds: payload.shipment_ids,
  });

  const uploadedImages = await uploadImagesService({
    files,
    sourceType: IMAGE_SOURCE_TYPE.DELIVERY_PROOF,
    uploadedById: authUser.id,
  });
  const uploadedProof = uploadedImages.proof;

  if (!uploadedProof) {
    throw new AppError('Foto bukti gagal disimpan', 502);
  }

  return sequelize.transaction(async (transaction) => {
    const { trip, box, shipments, activeBoxShipments } =
      await loadAndValidateArrivalContext({
        authUser,
        tripId,
        shipmentIds: payload.shipment_ids,
        transaction,
      });
    const arrivedAt = new Date();
    const destinationLocation = await locationRepository.findById(trip.to_location_id, {
      attributes: ['id', 'operation_mode'],
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (!destinationLocation) {
      throw new AppError('Lokasi tujuan perjalanan tidak ditemukan', 404);
    }

    const isPicLessDestination =
      destinationLocation.operation_mode === OPERATION_MODE.PIC_LESS;
    const destinationShipments = shipments.filter(
      (shipment) => shipment.destination_location_id === trip.to_location_id
    );
    const transitShipments = shipments.filter(
      (shipment) => shipment.destination_location_id !== trip.to_location_id
    );

    if (destinationShipments.length > 0) {
      const [updatedCount] = await shipmentRepository.markShipmentsArrived(
        destinationShipments.map((shipment) => shipment.id),
        box.id,
        trip.id,
        trip.from_location_id,
        trip.to_location_id,
        SHIPMENT_STATUS.AT_DESTINATION,
        transaction
      );

      if (updatedCount !== destinationShipments.length) {
        throw new AppError('Shipment tujuan akhir gagal diperbarui', 409);
      }
    }

    if (transitShipments.length > 0) {
      const [updatedCount] = await shipmentRepository.markShipmentsArrived(
        transitShipments.map((shipment) => shipment.id),
        box.id,
        trip.id,
        trip.from_location_id,
        trip.to_location_id,
        SHIPMENT_STATUS.AT_TRANSIT,
        transaction
      );

      if (updatedCount !== transitShipments.length) {
        throw new AppError('Shipment transit gagal diperbarui', 409);
      }
    }

    const destinationShipmentIds = new Set(
      destinationShipments.map((shipment) => shipment.id)
    );

    await shipmentTrackingRepository.bulkCreateShipmentTracking(
      shipments.map((shipment) => {
        const isFinalDestination = destinationShipmentIds.has(shipment.id);
        const status = isFinalDestination
          ? SHIPMENT_STATUS.AT_DESTINATION
          : SHIPMENT_STATUS.AT_TRANSIT;

        return {
          shipment_id: shipment.id,
          box_id: box.id,
          driver_trip_id: trip.id,
          location_id: trip.to_location_id,
          from_location_id: trip.from_location_id,
          to_location_id: trip.to_location_id,
          actor_id: authUser.id,
          event_type: isFinalDestination
            ? SHIPMENT_TRACKING_EVENT.AT_DESTINATION
            : SHIPMENT_TRACKING_EVENT.AT_TRANSIT,
          shipment_status: status,
          title: isFinalDestination
            ? 'Kiriman tiba di lokasi tujuan'
            : 'Kiriman tiba di lokasi transit',
          description: isFinalDestination
            ? 'Kiriman telah tiba di lokasi tujuan.'
            : 'Kiriman telah tiba di lokasi transit untuk proses berikutnya.',
          metadata: {
            shipment_code: shipment.code,
            box_code: box.code,
            driver_trip_code: trip.code,
          },
        };
      }),
      transaction
    );

    let firstDeliveryProof = null;

    for (const shipment of shipments) {
      const deliveryProof = await deliveryProofRepository.createDeliveryProof(
        {
          shipmentId: shipment.id,
          uploadedById: authUser.id,
          fileUrl: uploadedProof.image_url,
          notes: payload.notes ?? null,
        },
        transaction
      );

      if (!firstDeliveryProof) {
        firstDeliveryProof = deliveryProof;
      }
    }

    const attachedImageCount = await imageManagementRepository.attachImageToSource({
      imageId: uploadedProof.image_management_id,
      sourceType: IMAGE_SOURCE_TYPE.DELIVERY_PROOF,
      sourceRowId: firstDeliveryProof.id,
      userId: authUser.id,
      transaction,
    });

    if (attachedImageCount !== 1) {
      throw new AppError('Foto bukti gagal dihubungkan ke pengiriman', 409);
    }

    const [updatedTripCount] = await driverTripRepository.markDriverTripArrivedById(
      trip.id,
      arrivedAt,
      transaction
    );

    if (updatedTripCount !== 1) {
      throw new AppError('Waktu kedatangan perjalanan gagal diperbarui', 409);
    }

    const [completedTripCount] = await driverTripRepository.completeDriverTripById(
      trip.id,
      arrivedAt,
      transaction
    );

    if (completedTripCount !== 1) {
      throw new AppError('Perjalanan gagal diselesaikan', 409);
    }

    const [arrivedBoxCount] = await boxRepository.markBoxArrivedById(box.id, transaction);

    if (arrivedBoxCount !== 1) {
      throw new AppError('Status kedatangan box gagal diperbarui', 409);
    }

    let boxStatus = BOXES_STATUS.ARRIVED;
    let unloadedCount = 0;

    if (isPicLessDestination) {
      const boxShipmentByShipmentId = new Map(
        activeBoxShipments.map((item) => [item.shipment_id, item])
      );
      const removedTrackingRows = [];

      for (const shipment of shipments) {
        const nextStatus = destinationShipmentIds.has(shipment.id)
          ? SHIPMENT_STATUS.AT_DESTINATION
          : SHIPMENT_STATUS.AT_TRANSIT;
        const [updatedShipmentCount] = await shipmentRepository.unloadShipmentFromBox(
          shipment.id,
          box.id,
          trip.id,
          trip.to_location_id,
          nextStatus,
          transaction
        );

        if (updatedShipmentCount !== 1) {
          throw new AppError(`Shipment ${shipment.code} gagal dikeluarkan dari box`, 409);
        }

        const boxShipment = boxShipmentByShipmentId.get(shipment.id);
        if (!boxShipment) {
          throw new AppError(
            `Riwayat box shipment ${shipment.code} tidak ditemukan`,
            409
          );
        }

        const [updatedBoxShipmentCount] =
          await boxShipmentRepository.markBoxShipmentRemoved(
            boxShipment.id,
            arrivedAt,
            transaction
          );

        if (updatedBoxShipmentCount !== 1) {
          throw new AppError(
            `Riwayat box shipment ${shipment.code} gagal diperbarui`,
            409
          );
        }

        removedTrackingRows.push({
          shipment_id: shipment.id,
          box_id: box.id,
          driver_trip_id: trip.id,
          location_id: trip.to_location_id,
          from_location_id: null,
          to_location_id: null,
          actor_id: authUser.id,
          event_type: SHIPMENT_TRACKING_EVENT.REMOVED_FROM_BOX,
          shipment_status: nextStatus,
          title: 'Kiriman dikeluarkan dari box',
          description: `Kiriman dikeluarkan dari box ${box.code}.`,
          metadata: {
            shipment_code: shipment.code,
            box_code: box.code,
            driver_trip_code: trip.code,
            automatic: true,
          },
        });
      }

      await shipmentTrackingRepository.bulkCreateShipmentTracking(
        removedTrackingRows,
        transaction
      );

      const remainingShipmentCount =
        await boxShipmentRepository.countActiveBoxShipmentsByBoxId(
          box.id,
          transaction
        );

      if (remainingShipmentCount !== 0) {
        throw new AppError('Masih ada shipment aktif di dalam box', 409);
      }

      const [completedBoxCount] = await boxRepository.completeBoxById(
        box.id,
        arrivedAt,
        transaction
      );

      if (completedBoxCount !== 1) {
        throw new AppError('Box gagal diselesaikan', 409);
      }

      boxStatus = BOXES_STATUS.COMPLETED;
      unloadedCount = shipments.length;
    }

    if (adminAudit) await adminAudit(transaction);

    return {
      trip: {
        id: trip.id,
        code: trip.code,
        status: TRIP_STATUS.COMPLETED,
        arrived_at: arrivedAt,
        completed_at: arrivedAt,
      },
      box: {
        id: box.id,
        code: box.code,
        status: boxStatus,
      },
      arrived_count: shipments.length,
      auto_unloaded: isPicLessDestination,
      unloaded_count: unloadedCount,
    };
  });
};

