import {
  CODE_PREFIX,
  SHIPMENT_STATUS,
  SHIPMENT_TRACKING_EVENT_TYPE,
} from '#constants/enums.constants';
import db from '#database/models/index';
import { AppError } from '#errors/app.error';
import {
  createBoxService,
  getOpenBoxService,
  scanShipmentToBoxService,
} from '#services/box.service';
import generateCode from '#utils/code-generator';
import generateAndSaveQRCode from '#utils/qr-code-generator';

import {
  buildShipmentItemRows,
  getOperationalDate,
  validateActiveRecord,
} from './shipment.helpers.js';
import {
  shipmentDetailInclude,
  shipmentDetailOrder,
  userSafeAttributes,
} from './shipment.includes.js';

const { sequelize, Shipment, User, Location, ShipmentItem, ShipmentTracking } = db;

/**
 * Functions:
 * - validateShipmentRelations
 * - createShipmentWithinTransaction
 * - addShipmentToPicLessBox
 * - findCreatedShipment
 * - createShipmentStandardService
 * - createShipmentPicLessService
 */

const validateShipmentRelations = async (payload, transaction) => {
  const originLocation = await validateActiveRecord(
    Location,
    payload.origin_location_id,
    'Lokasi asal',
    { transaction }
  );

  await validateActiveRecord(Location, payload.destination_location_id, 'Lokasi tujuan', {
    transaction,
  });

  await validateActiveRecord(User, payload.sender_id, 'Pengirim', {
    attributes: userSafeAttributes,
    optional: true,
    transaction,
  });

  await validateActiveRecord(User, payload.recipient_id, 'Penerima', {
    attributes: userSafeAttributes,
    optional: true,
    transaction,
  });

  if (payload.parent_shipment_id) {
    const parentShipment = await Shipment.findByPk(payload.parent_shipment_id, { transaction });

    if (!parentShipment) {
      throw new AppError('Parent shipment tidak ditemukan', 404);
    }
  }

  return originLocation;
};

const createShipmentWithinTransaction = async ({ userId, payload, transaction }) => {
  const originLocation = await validateShipmentRelations(payload, transaction);
  const shipmentDate = getOperationalDate();
  const code = generateCode(CODE_PREFIX.SHIPMENT, originLocation, shipmentDate);
  const img_qrcode_url = await generateAndSaveQRCode(code);

  const shipment = await Shipment.create(
    {
      code,
      created_by_id: userId,
      shipment_category: payload.shipment_category,
      sender_id: payload.sender_id || null,
      sender_name: payload.sender_name,
      sender_phone: payload.sender_phone || null,
      recipient_id: payload.recipient_id || null,
      recipient_name: payload.recipient_name,
      recipient_alias: payload.recipient_alias || null,
      recipient_phone: payload.recipient_phone || null,
      origin_location_id: payload.origin_location_id,
      destination_location_id: payload.destination_location_id,
      current_location_id: payload.origin_location_id,
      current_box_id: null,
      current_driver_trip_id: null,
      status: SHIPMENT_STATUS.PENDING,
      is_round_trip: payload.is_round_trip || false,
      parent_shipment_id: payload.parent_shipment_id || null,
      img_qrcode_url,
      notes: payload.notes || null,
    },
    { transaction }
  );

  if (payload.items?.length) {
    await ShipmentItem.bulkCreate(buildShipmentItemRows(shipment.id, payload.items), {
      transaction,
    });
  }

  await ShipmentTracking.create(
    {
      shipment_id: shipment.id,
      box_id: null,
      driver_trip_id: null,
      location_id: payload.origin_location_id,
      from_location_id: null,
      to_location_id: payload.destination_location_id,
      actor_id: userId,
      event_type: SHIPMENT_TRACKING_EVENT_TYPE.CREATED,
      shipment_status: SHIPMENT_STATUS.PENDING,
      notes: 'Shipment dibuat',
      metadata: {
        shipment_code: code,
        is_round_trip: payload.is_round_trip || false,
      },
    },
    { transaction }
  );

  return { shipment, shipmentDate };
};

const addShipmentToPicLessBox = async ({ shipment, shipmentDate, userId, transaction }) => {
  const openBoxes = await getOpenBoxService(
    {
      location_id: shipment.origin_location_id,
      date: shipmentDate,
    },
    { transaction }
  );

  const matchingBox = openBoxes.find((box) => {
    if (box.boxShipments.length === 0) return true;

    return box.boxShipments[0].shipment.shipment_category === shipment.shipment_category;
  });

  let targetBoxId = matchingBox?.id;

  if (!targetBoxId) {
    const { box } = await createBoxService(
      {
        location_id: shipment.origin_location_id,
        box_date: shipmentDate,
        notes: `Auto-generated for PIC-less flow (${shipment.shipment_category})`,
      },
      { transaction }
    );

    targetBoxId = box.id;
  }

  await scanShipmentToBoxService(
    targetBoxId,
    userId,
    {
      shipment_id: shipment.id,
      notes: 'Auto-added from PIC-less flow',
    },
    { transaction }
  );
};

const findCreatedShipment = async (shipmentId) => {
  const shipment = await Shipment.findByPk(shipmentId, {
    include: shipmentDetailInclude,
    distinct: true,
    order: shipmentDetailOrder,
  });

  if (!shipment) {
    throw new AppError('Shipment tidak ditemukan', 404);
  }

  return shipment;
};

export const createShipmentStandardService = async (userId, payload) => {
  const shipmentId = await sequelize.transaction(async (transaction) => {
    const { shipment } = await createShipmentWithinTransaction({
      userId,
      payload,
      transaction,
    });

    return shipment.id;
  });

  return findCreatedShipment(shipmentId);
};

export const createShipmentPicLessService = async (userId, payload) => {
  const shipmentId = await sequelize.transaction(async (transaction) => {
    const { shipment, shipmentDate } = await createShipmentWithinTransaction({
      userId,
      payload,
      transaction,
    });

    await addShipmentToPicLessBox({
      shipment,
      shipmentDate,
      userId,
      transaction,
    });

    return shipment.id;
  });

  return findCreatedShipment(shipmentId);
};
