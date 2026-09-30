import sequelize from '#config/db.config';
import { findById as findLocationById } from '#modules/location/location.repository';
import {
  createShipmentItemsWithImages,
  generateShipmentCode,
} from '#modules/shipment/shipment.helper';
import {
  createShipment,
  findShipmentById,
  findShipmentDetailById,
} from '#modules/shipment/shipment.repository';
import { createShipmentTracking } from '#modules/shipment-tracking/shipment-tracking.repository';
import { findActiveUserWithRolesById } from '#modules/user/user.repository';
import {
  OPERATION_MODE,
  ROLE,
  SHIPMENT_STATUS,
  SHIPMENT_TRACKING_EVENT,
} from '#shared/constants/enum.constants';
import { AppError } from '#shared/errors/app.error';

export const createShipmentStandardService = async (userId, payload) => {
  const shipmentId = await sequelize.transaction(async (transaction) => {
    const originLocation = await findLocationById(payload.origin_location_id, {
      transaction,
    });

    const destinationLocation = await findLocationById(
      payload.destination_location_id,
      { transaction }
    );

    if (!originLocation || !destinationLocation) {
      throw new AppError('Lokasi asal atau tujuan tidak ditemukan', 404);
    }

    if (!originLocation.is_active || !destinationLocation.is_active) {
      throw new AppError('Lokasi asal atau tujuan tidak aktif', 400);
    }

    if (originLocation.id === destinationLocation.id) {
      throw new AppError('Lokasi asal dan tujuan tidak boleh sama', 400);
    }

    if (originLocation.operation_mode !== OPERATION_MODE.STANDARD) {
      throw new AppError('Lokasi asal ini menggunakan alur PIC-less', 400);
    }

    if (payload.sender_id) {
      const sender = await findActiveUserWithRolesById(
        payload.sender_id,
        transaction
      );

      if (!sender) {
        throw new AppError('Pengirim tidak ditemukan atau tidak aktif', 404);
      }
    }

    if (payload.recipient_id) {
      const invalidRecipientMessage =
        'Penerima tidak ditemukan, tidak aktif, atau tidak memiliki role user';

      const recipient = await findActiveUserWithRolesById(
        payload.recipient_id,
        transaction
      );

      if (!recipient) {
        throw new AppError(invalidRecipientMessage, 404);
      }

      const isPrimaryUser = recipient.role === ROLE.USER;
      const hasAdditionalUserRole = recipient.userRoles.some(
        (userRole) => userRole.role === ROLE.USER
      );

      if (!isPrimaryUser && !hasAdditionalUserRole) {
        throw new AppError(invalidRecipientMessage, 404);
      }
    }

    if (payload.parent_shipment_id) {
      const parentShipment = await findShipmentById(
        payload.parent_shipment_id,
        transaction
      );

      if (!parentShipment) {
        throw new AppError('Parent shipment tidak ditemukan', 404);
      }
    }

    const code = await generateShipmentCode(originLocation, transaction);

    const shipment = await createShipment(
      {
        code,
        created_by_id: userId,
        shipment_category: payload.shipment_category,
        sender_id: payload.sender_id ?? null,
        sender_name: payload.sender_name,
        sender_phone: payload.sender_phone || null,
        recipient_id: payload.recipient_id ?? null,
        recipient_name: payload.recipient_name,
        recipient_alias: payload.recipient_alias || null,
        recipient_phone: payload.recipient_phone || null,
        origin_location_id: originLocation.id,
        destination_location_id: destinationLocation.id,
        current_location_id: originLocation.id,
        status: SHIPMENT_STATUS.PENDING,
        is_round_trip: payload.is_round_trip,
        parent_shipment_id: payload.parent_shipment_id ?? null,
        notes: payload.notes || null,
      },
      transaction
    );

    await createShipmentItemsWithImages({
      shipmentId: shipment.id,
      items: payload.items,
      shipmentCategory: payload.shipment_category,
      userId,
      transaction,
    });

    await createShipmentTracking(
      {
        shipment_id: shipment.id,
        box_id: null,
        driver_trip_id: null,
        location_id: originLocation.id,
        from_location_id: null,
        to_location_id: destinationLocation.id,
        actor_id: userId,
        event_type: SHIPMENT_TRACKING_EVENT.CREATED,
        shipment_status: SHIPMENT_STATUS.PENDING,
        title: 'Pengiriman dibuat',
        description: 'Pengiriman berhasil dibuat dan menunggu diproses.',
        metadata: {
          shipment_code: code,
          is_round_trip: payload.is_round_trip,
        },
      },
      transaction
    );

    return shipment.id;
  });

  return findShipmentDetailById(shipmentId);
};
