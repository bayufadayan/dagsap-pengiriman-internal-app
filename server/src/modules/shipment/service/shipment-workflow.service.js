import sequelize from '#config/db.config';
import * as boxRepository from '#modules/box/box.repository';
import * as boxShipmentRepository from '#modules/box-shipment/box-shipment.repository';
import * as deliveryProofRepository from '#modules/delivery-proof/delivery-proof.repository';
import * as driverTripRepository from '#modules/driver-trip/driver-trip.repository';
import * as imageManagementRepository from '#modules/image-management/image-management.repository';
import * as shipmentRepository from '#modules/shipment/shipment.repository';
import * as shipmentTrackingRepository from '#modules/shipment-tracking/shipment-tracking.repository';
import { recordAdminAction } from '#modules/admin/admin-audit.service';
import { IMAGE_SOURCE_TYPE } from '#modules/upload/upload.constant';
import {
  BOXES_STATUS,
  SHIPMENT_CONFIRM_ERROR,
  SHIPMENT_STATUS,
  SHIPMENT_TRACKING_EVENT,
  TRIP_STATUS,
} from '#shared/constants/enum.constants';
import { AppError } from '#shared/errors/app.error';
import { formatDateTime } from '#shared/utils/date-time';

export const confirmShipmentReceivedService = async (shipmentId, userId, adminContext = null) => {
  const confirmedShipmentId = await sequelize.transaction(async (transaction) => {
    const shipment = await shipmentRepository.findShipmentByIdForUpdate(shipmentId, transaction);

    if (!shipment) {
      throw new AppError('Pengiriman tidak ditemukan', 404, {
        code: SHIPMENT_CONFIRM_ERROR.NOT_FOUND,
        force_confirm_allowed: false,
      });
    }
    if (shipment.recipient_id !== userId) {
      throw new AppError('Hanya penerima yang dapat mengonfirmasi pengiriman ini', 403, {
        code: SHIPMENT_CONFIRM_ERROR.NOT_RECIPIENT,
        force_confirm_allowed: false,
      });
    }
    if (shipment.confirmed_at) {
      throw new AppError(
        `Pengiriman sudah dikonfirmasi pada ${formatDateTime(shipment.confirmed_at)}`,
        409,
        {
          code: SHIPMENT_CONFIRM_ERROR.ALREADY_CONFIRMED,
          force_confirm_allowed: false,
        }
      );
    }
    if (shipment.status === SHIPMENT_STATUS.CANCELLED) {
      throw new AppError('Pengiriman sudah dibatalkan dan tidak dapat dikonfirmasi', 409, {
        code: SHIPMENT_CONFIRM_ERROR.CANCELLED,
        force_confirm_allowed: false,
      });
    }
    if (
      shipment.status !== SHIPMENT_STATUS.AT_DESTINATION ||
      shipment.current_location_id !== shipment.destination_location_id
    ) {
      throw new AppError('Pengiriman belum tiba di lokasi tujuan', 409, {
        code: SHIPMENT_CONFIRM_ERROR.NOT_AT_DESTINATION,
        force_confirm_allowed: true,
      });
    }
    if (shipment.current_box_id !== null) {
      throw new AppError('Pengiriman masih berada di dalam box', 409, {
        code: SHIPMENT_CONFIRM_ERROR.STILL_IN_BOX,
        force_confirm_allowed: true,
      });
    }
    if (shipment.current_driver_trip_id !== null) {
      throw new AppError('Pengiriman masih berada dalam perjalanan', 409, {
        code: SHIPMENT_CONFIRM_ERROR.IN_ACTIVE_TRIP,
        force_confirm_allowed: true,
      });
    }

    const trackingLogs = await shipmentTrackingRepository.findAllByShipmentId(shipmentId);
    const latestTracking =
      trackingLogs.length > 0 ? trackingLogs[trackingLogs.length - 1] : null;
    if (latestTracking?.event_type === SHIPMENT_TRACKING_EVENT.INTERNAL_COURIER_ASSIGNED) {
      throw new AppError(
        'Pengiriman masih dalam proses pengantaran oleh OB/Security',
        409,
        {
          code: SHIPMENT_CONFIRM_ERROR.INTERNAL_COURIER_ACTIVE,
          force_confirm_allowed: true,
        }
      );
    }

    const confirmedAt = new Date();
    const [updatedCount] = await shipmentRepository.confirmShipmentById(
      shipmentId,
      confirmedAt,
      transaction
    );

    if (updatedCount !== 1) {
      throw new AppError('Pengiriman gagal dikonfirmasi', 409);
    }

    await shipmentTrackingRepository.createShipmentTracking(
      {
        shipment_id: shipment.id,
        box_id: null,
        driver_trip_id: null,
        location_id: shipment.destination_location_id,
        from_location_id: null,
        to_location_id: null,
        actor_id: userId,
        event_type: SHIPMENT_TRACKING_EVENT.DELIVERED,
        shipment_status: SHIPMENT_STATUS.DELIVERED,
        title: 'Pengiriman diterima',
        description: 'Penerima telah mengonfirmasi penerimaan pengiriman.',
        metadata: null,
      },
      transaction
    );

    if (adminContext) {
      await recordAdminAction({ ...adminContext, action: 'shipment.confirm', entityType: 'shipment', entityId: shipment.id,
        beforeData: { status: shipment.status, confirmed_at: shipment.confirmed_at },
        afterData: { status: SHIPMENT_STATUS.DELIVERED, confirmed_at: confirmedAt }, transaction });
    }

    return shipment.id;
  });

  return shipmentRepository.findShipmentDetailById(confirmedShipmentId);
};

export const forceConfirmShipmentReceivedService = async (shipmentId, userId, payload, adminContext = null) => {
  const forceConfirmedShipmentId = await sequelize.transaction(async (transaction) => {
    const shipment = await shipmentRepository.findShipmentByIdForUpdate(
      shipmentId,
      transaction
    );

    if (!shipment) {
      throw new AppError('Pengiriman tidak ditemukan', 404, {
        code: SHIPMENT_CONFIRM_ERROR.NOT_FOUND,
        force_confirm_allowed: false,
      });
    }

    if (shipment.recipient_id !== userId) {
      throw new AppError('Hanya penerima yang dapat melakukan konfirmasi paksa', 403, {
        code: SHIPMENT_CONFIRM_ERROR.NOT_RECIPIENT,
        force_confirm_allowed: false,
      });
    }

    if (shipment.confirmed_at) {
      throw new AppError(
        `Pengiriman sudah dikonfirmasi pada ${formatDateTime(shipment.confirmed_at)}`,
        409,
        {
          code: SHIPMENT_CONFIRM_ERROR.ALREADY_CONFIRMED,
          force_confirm_allowed: false,
        }
      );
    }

    if (shipment.status === SHIPMENT_STATUS.CANCELLED) {
      throw new AppError('Pengiriman sudah dibatalkan dan tidak dapat dikonfirmasi', 409, {
        code: SHIPMENT_CONFIRM_ERROR.CANCELLED,
        force_confirm_allowed: false,
      });
    }

    const images = await imageManagementRepository.findActiveImagesByIdsAndUserId(
      [payload.image_management_id],
      adminContext?.actorUserId ?? userId
    );

    const image = images[0];

    if (!image) {
      throw new AppError('Bukti foto tidak ditemukan atau tidak dapat digunakan', 400);
    }

    if (image.source_type !== IMAGE_SOURCE_TYPE.DELIVERY_PROOF) {
      throw new AppError('Gambar harus diunggah sebagai bukti penerimaan', 400);
    }

    if (image.source_row_id !== null) {
      throw new AppError(
        'Bukti foto sudah pernah digunakan. Silakan unggah foto baru',
        409
      );
    }

    const forceConfirmedAt = new Date();

    const previousLocationId = shipment.current_location_id;
    const previousBoxId = shipment.current_box_id;
    const previousDriverTripId = shipment.current_driver_trip_id;

    let driverTrip = null;
    let relatedBoxId = previousBoxId;

    if (previousDriverTripId) {
      driverTrip = await driverTripRepository.findDriverTripByIdForUpdate(
        previousDriverTripId,
        transaction
      );

      if (!driverTrip) {
        throw new AppError(
          'Data perjalanan pengiriman tidak ditemukan. Konfirmasi paksa tidak dapat dilakukan',
          409
        );
      }

      if (previousBoxId !== null && driverTrip.box_id !== previousBoxId) {
        throw new AppError(
          'Data box pengiriman tidak sesuai dengan perjalanan aktif. Konfirmasi paksa tidak dapat dilakukan',
          409
        );
      }

      relatedBoxId = driverTrip.box_id;
    }

    let box = null;
    let activeBoxShipment = null;

    if (relatedBoxId) {
      box = await boxRepository.findBoxByIdForUpdate(relatedBoxId, transaction);

      if (!box) {
        throw new AppError(
          'Data box pengiriman tidak ditemukan. Konfirmasi paksa tidak dapat dilakukan',
          409
        );
      }

      activeBoxShipment = await boxShipmentRepository.findActiveBoxShipmentForUpdate(
        shipment.id,
        relatedBoxId,
        transaction
      );

      if (!activeBoxShipment) {
        throw new AppError(
          'Data pengiriman di dalam box tidak konsisten. Konfirmasi paksa tidak dapat dilakukan',
          409
        );
      }
    }

    if (activeBoxShipment) {
      const [removedCount] = await boxShipmentRepository.markBoxShipmentRemoved(
        activeBoxShipment.id,
        forceConfirmedAt,
        transaction
      );

      if (removedCount !== 1) {
        throw new AppError('Pengiriman gagal dikeluarkan dari box. Silakan coba lagi', 409);
      }

      const remainingBoxShipmentCount =
        await boxShipmentRepository.countActiveBoxShipmentsByBoxId(
          relatedBoxId,
          transaction
        );

      if (box && remainingBoxShipmentCount === 0) {
        if (box.status === BOXES_STATUS.CANCELLED) {
          throw new AppError(
            'Box pengiriman sudah dibatalkan. Konfirmasi paksa tidak dapat dilakukan',
            409
          );
        }

        const [completedBoxCount] = await boxRepository.completeBoxById(
          box.id,
          forceConfirmedAt,
          transaction
        );

        if (completedBoxCount !== 1) {
          throw new AppError('Box gagal diselesaikan. Silakan coba lagi', 409);
        }

        if (driverTrip) {
          if (driverTrip.status === TRIP_STATUS.CANCELLED) {
            throw new AppError(
              'Perjalanan pengiriman sudah dibatalkan. Konfirmasi paksa tidak dapat dilakukan',
              409
            );
          }

          const [completedTripCount] = await driverTripRepository.completeDriverTripById(
            driverTrip.id,
            forceConfirmedAt,
            transaction
          );

          if (completedTripCount !== 1) {
            throw new AppError(
              'Perjalanan pengiriman gagal diselesaikan. Silakan coba lagi',
              409
            );
          }
        }
      }
    }

    const [updatedShipmentCount] = await shipmentRepository.forceConfirmShipmentById(
      shipment.id,
      shipment.destination_location_id,
      forceConfirmedAt,
      transaction
    );

    if (updatedShipmentCount !== 1) {
      throw new AppError(
        'Pengiriman gagal dikonfirmasi secara paksa. Silakan coba lagi',
        409
      );
    }

    const deliveryProof = await deliveryProofRepository.createDeliveryProof(
      {
        shipmentId: shipment.id,
        uploadedById: adminContext?.actorUserId ?? userId,
        fileUrl: image.image_url,
        notes: payload.notes ?? null,
      },
      transaction
    );

    const attachedImageCount = await imageManagementRepository.attachImageToSource({
      imageId: payload.image_management_id,
      sourceType: IMAGE_SOURCE_TYPE.DELIVERY_PROOF,
      sourceRowId: deliveryProof.id,
      userId: adminContext?.actorUserId ?? userId,
      transaction,
    });

    if (attachedImageCount !== 1) {
      throw new AppError('Bukti foto gagal digunakan. Silakan unggah ulang foto', 409);
    }

    await shipmentTrackingRepository.createShipmentTracking(
      {
        shipment_id: shipment.id,
        box_id: null,
        driver_trip_id: null,
        location_id: shipment.destination_location_id,
        from_location_id: null,
        to_location_id: null,
        actor_id: userId,
        event_type: SHIPMENT_TRACKING_EVENT.DELIVERED,
        shipment_status: SHIPMENT_STATUS.DELIVERED,
        title: 'Pengiriman diterima melalui konfirmasi manual',
        description:
          'Penerima mengonfirmasi bahwa kiriman telah diterima dengan menyertakan bukti foto.',
        metadata: {
          force_confirm: true,
          previous_location_id: previousLocationId,
          previous_box_id: previousBoxId,
          previous_driver_trip_id: previousDriverTripId,
        },
      },
      transaction
    );

    if (adminContext) {
      await recordAdminAction({ ...adminContext, action: 'shipment.force_confirm', entityType: 'shipment', entityId: shipment.id,
        beforeData: { status: shipment.status, location_id: previousLocationId, box_id: previousBoxId, trip_id: previousDriverTripId },
        afterData: { status: SHIPMENT_STATUS.DELIVERED, confirmed_at: forceConfirmedAt }, transaction });
    }

    return shipment.id;
  });

  return shipmentRepository.findShipmentDetailById(forceConfirmedShipmentId);
};

export const cancelShipmentService = async (shipmentId, userId, adminContext = null) => {
  const cancelledShipmentId = await sequelize.transaction(async (transaction) => {
    const shipment = await shipmentRepository.findShipmentByIdForUpdate(shipmentId, transaction);

    if (!shipment) {
      throw new AppError('Pengiriman tidak ditemukan', 404);
    }

    if (shipment.sender_id !== userId) {
      throw new AppError('Hanya pengirim yang dapat membatalkan pengiriman ini', 403);
    }

    if (shipment.status === SHIPMENT_STATUS.CANCELLED) {
      throw new AppError('Pengiriman sudah dibatalkan', 409);
    }

    if (shipment.confirmed_at || shipment.status === SHIPMENT_STATUS.DELIVERED) {
      throw new AppError('Pengiriman yang sudah diterima tidak dapat dibatalkan', 409);
    }

    if (shipment.current_location_id !== shipment.origin_location_id) {
      throw new AppError(
        'Pengiriman sudah meninggalkan lokasi asal dan tidak dapat dibatalkan langsung',
        409
      );
    }

    if (shipment.current_driver_trip_id !== null) {
      throw new AppError(
        'Pengiriman sedang dalam perjalanan dan tidak dapat dibatalkan langsung',
        409
      );
    }

    const currentBoxId = shipment.current_box_id;

    if (currentBoxId !== null) {
      const deletedCount = await boxShipmentRepository.deleteBoxShipmentByShipmentAndBoxId(
        shipment.id,
        currentBoxId,
        transaction
      );

      if (deletedCount === 0) {
        throw new AppError('Data pengiriman pada box tidak ditemukan', 409);
      }
    }

    const cancelledAt = new Date();

    const [updatedCount] = await shipmentRepository.cancelShipmentById(
      shipment.id,
      cancelledAt,
      transaction
    );

    if (updatedCount !== 1) {
      throw new AppError('Pengiriman gagal dibatalkan', 409);
    }

    await shipmentTrackingRepository.createShipmentTracking(
      {
        shipment_id: shipment.id,
        box_id: currentBoxId,
        driver_trip_id: null,
        location_id: shipment.current_location_id,
        from_location_id: null,
        to_location_id: null,
        actor_id: userId,
        event_type: SHIPMENT_TRACKING_EVENT.CANCELLED,
        shipment_status: SHIPMENT_STATUS.CANCELLED,
        title: 'Pengiriman dibatalkan',
        description: 'Pengirim membatalkan pengiriman sebelum diberangkatkan.',
        metadata: null,
      },
      transaction
    );

    if (adminContext) {
      await recordAdminAction({ ...adminContext, action: 'shipment.cancel', entityType: 'shipment', entityId: shipment.id,
        beforeData: { status: shipment.status, current_box_id: currentBoxId },
        afterData: { status: SHIPMENT_STATUS.CANCELLED, cancelled_at: cancelledAt }, transaction });
    }

    return shipment.id;
  });

  const shipment = await shipmentRepository.findShipmentById(cancelledShipmentId);

  return {
    shipment,
  };
};

