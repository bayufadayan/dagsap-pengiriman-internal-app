import sequelize from '#config/db.config';
import * as boxShipmentRepository from '#modules/box-shipment/box-shipment.repository';
import * as shipmentRepository from '#modules/shipment/shipment.repository';
import * as shipmentTrackingRepository from '#modules/shipment-tracking/shipment-tracking.repository';
import {
  SHIPMENT_CONFIRM_ERROR,
  SHIPMENT_STATUS,
  SHIPMENT_TRACKING_EVENT,
} from '#shared/constants/enum.constants';
import { AppError } from '#shared/errors/app.error';
import { formatDateTime } from '#shared/utils/date-time';

export const confirmShipmentReceivedService = async (shipmentId, userId) => {
  const confirmedShipmentId = await sequelize.transaction(async (transaction) => {
    const shipment = await shipmentRepository.findShipmentById(shipmentId, transaction);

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
    if (shipment.current_location_id !== shipment.destination_location_id) {
      throw new AppError('Pengiriman belum berada di lokasi tujuan', 409, {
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

    return shipment.id;
  });

  return shipmentRepository.findShipmentDetailById(confirmedShipmentId);
};

export const cancelShipmentService = async (shipmentId, userId) => {
  const cancelledShipmentId = await sequelize.transaction(async (transaction) => {
    const shipment = await shipmentRepository.findShipmentById(shipmentId, transaction);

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

    return shipment.id;
  });

  const shipment = await shipmentRepository.findShipmentById(cancelledShipmentId);

  return {
    shipment,
  };
};
