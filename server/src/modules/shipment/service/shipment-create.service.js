import sequelize from '#config/db.config';
import {
  createPicLessBox,
  findOpenPicLessBox,
} from '#modules/box/box.repository';
import { createBoxShipment } from '#modules/box-shipment/box-shipment.repository';
import {
  generatePicLessBoxData,
  generateShipmentCode,
  getPicLessBoxCodePrefix,
} from '#modules/code-sequence/code-sequence.service';
import { findById as findLocationById } from '#modules/location/location.repository';
import { createShipmentItemsWithImages } from '#modules/shipment/shipment.helper';
import {
  assignShipmentToBox,
  createShipment,
  findShipmentById,
  findShipmentDetailById,
} from '#modules/shipment/shipment.repository';
import { createShipmentTracking } from '#modules/shipment-tracking/shipment-tracking.repository';
import { recordAdminAction } from '#modules/admin/admin-audit.service';
import { findActiveUserWithRolesById } from '#modules/user/user.repository';
import {
  BOX_SHIPMENT_SOURCE,
  OPERATION_MODE,
  ROLE,
  SHIPMENT_STATUS,
  SHIPMENT_TRACKING_EVENT,
} from '#shared/constants/enum.constants';
import { AppError } from '#shared/errors/app.error';
import { getOperationalDate } from '#shared/utils/operational-date';

export const createShipmentCommonService = async ({
  userId,
  payload,
  expectedOperationMode,
  transaction,
  imageOwnerId = userId,
}) => {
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

  if (originLocation.operation_mode !== expectedOperationMode) {
    const message =
      expectedOperationMode === OPERATION_MODE.STANDARD
        ? 'Lokasi asal ini menggunakan alur PIC-less'
        : 'Lokasi asal ini menggunakan alur standard';

    throw new AppError(message, 400);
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

  const operationalDate = getOperationalDate();
  const code = await generateShipmentCode(
    originLocation,
    transaction,
    operationalDate
  );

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
    userId: imageOwnerId,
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

  return {
    shipment,
    originLocation,
    operationalDate,
  };
};

export const createShipmentStandardService = async (userId, payload, adminContext = null) => {
  const shipmentId = await sequelize.transaction(async (transaction) => {
    const { shipment } = await createShipmentCommonService({
      userId,
      payload,
      expectedOperationMode: OPERATION_MODE.STANDARD,
      transaction,
      imageOwnerId: adminContext?.actorUserId ?? userId,
    });

    if (adminContext) {
      await recordAdminAction({
        ...adminContext,
        action: 'shipment.create', entityType: 'shipment', entityId: shipment.id,
        afterData: { code: shipment.code, created_by_id: userId, status: shipment.status }, transaction,
      });
    }

    return shipment.id;
  });

  return findShipmentDetailById(shipmentId);
};

export const createShipmentPicLessService = async (userId, payload, adminContext = null) => {
  const shipmentId = await sequelize.transaction(async (transaction) => {
    await findLocationById(payload.origin_location_id, {
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    const { shipment, originLocation, operationalDate } =
      await createShipmentCommonService({
        userId,
        payload,
        expectedOperationMode: OPERATION_MODE.PIC_LESS,
        transaction,
        imageOwnerId: adminContext?.actorUserId ?? userId,
      });

    const codePrefix = getPicLessBoxCodePrefix(
      originLocation,
      payload.shipment_category,
      operationalDate
    );

    let box = await findOpenPicLessBox({
      locationId: originLocation.id,
      boxDate: operationalDate,
      codePrefix,
      transaction,
    });

    if (!box) {
      const boxData = await generatePicLessBoxData(
        originLocation,
        payload.shipment_category,
        transaction,
        operationalDate
      );

      box = await createPicLessBox({
        code: boxData.code,
        name: boxData.name,
        locationId: originLocation.id,
        boxDate: boxData.boxDate,
        transaction,
      });
    }

    await createBoxShipment(
      {
        box_id: box.id,
        shipment_id: shipment.id,
        added_by_id: userId,
        source: BOX_SHIPMENT_SOURCE.SYSTEM,
      },
      transaction
    );

    const [updatedCount] = await assignShipmentToBox(
      shipment.id,
      box.id,
      transaction
    );

    if (updatedCount !== 1) {
      throw new AppError('Shipment tidak dapat dimasukkan ke box', 409);
    }

    await createShipmentTracking(
      {
        shipment_id: shipment.id,
        box_id: box.id,
        driver_trip_id: null,
        location_id: originLocation.id,
        from_location_id: null,
        to_location_id: shipment.destination_location_id,
        actor_id: userId,
        event_type: SHIPMENT_TRACKING_EVENT.BOXED,
        shipment_status: SHIPMENT_STATUS.BOXED,
        title: 'Pengiriman dimasukkan ke box',
        description: `Pengiriman otomatis dimasukkan ke box ${box.code}.`,
        metadata: {
          shipment_code: shipment.code,
          box_code: box.code,
          source: BOX_SHIPMENT_SOURCE.SYSTEM,
        },
      },
      transaction
    );

    if (adminContext) {
      await recordAdminAction({
        ...adminContext,
        action: 'shipment.create', entityType: 'shipment', entityId: shipment.id,
        afterData: { code: shipment.code, created_by_id: userId, status: SHIPMENT_STATUS.BOXED },
        metadata: { auto_box_id: box.id }, transaction,
      });
    }

    return shipment.id;
  });

  return findShipmentDetailById(shipmentId);
};

