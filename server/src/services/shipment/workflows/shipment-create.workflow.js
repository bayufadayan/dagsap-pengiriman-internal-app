import {
  CODE_PREFIX,
  CODE_SEQUENCE_TYPE,
  ROLE,
  SHIPMENT_CATEGORY,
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
import { getNextCodeSequence } from '#services/code-sequence.service';
import generateCode from '#utils/code-generator';

import {
  buildShipmentItemRows,
  findShipmentDetail,
  getOperationalDate,
  validateActiveRecord,
} from '../shipment.helpers.js';
import { userSafeAttributes } from '../shipment.includes.js';

const {
  sequelize,
  Shipment,
  User,
  UserRole,
  Location,
  ShipmentItem,
  ShipmentTracking,
} = db;

/**
 * Functions:
 * - validateShipmentRelations
 * - createShipmentWithinTransaction
 * - addShipmentToPicLessBox
 * - createShipmentStandardService
 * - createShipmentPicLessService
 */

// ======================================================
// RELATION VALIDATION
// ======================================================

const validateShipmentRelations = async (payload, transaction) => {
  const originLocation = await validateActiveRecord(
    Location,
    payload.origin_location_id,
    'Lokasi asal',
    { transaction }
  );

  await validateActiveRecord(
    Location,
    payload.destination_location_id,
    'Lokasi tujuan',
    { transaction }
  );

  await validateActiveRecord(User, payload.sender_id, 'Pengirim', {
    attributes: userSafeAttributes,
    optional: true,
    transaction,
  });

  if (payload.recipient_id) {
    const recipient = await User.findOne({
      where: {
        id: payload.recipient_id,
        is_active: true,
      },
      attributes: userSafeAttributes,
      include: [
        {
          model: UserRole,
          as: 'userRoles',
          attributes: [],
          required: true,
          where: { role: ROLE.USER },
        },
      ],
      transaction,
    });

    if (!recipient) {
      throw new AppError(
        'Penerima tidak ditemukan, tidak aktif, atau tidak memiliki role user',
        404
      );
    }
  }

  if (payload.parent_shipment_id) {
    const parentShipment = await Shipment.findByPk(payload.parent_shipment_id, {
      transaction,
    });

    if (!parentShipment) {
      throw new AppError('Parent shipment tidak ditemukan', 404);
    }
  }

  return originLocation;
};

// ======================================================
// SHIPMENT CREATION
// ======================================================

const createShipmentWithinTransaction = async ({
  userId,
  payload,
  transaction,
}) => {
  const originLocation = await validateShipmentRelations(payload, transaction);
  const operationalDate = getOperationalDate();

  const sequenceNumber = await getNextCodeSequence({
    entityType: CODE_SEQUENCE_TYPE.SHIPMENT,
    locationId: originLocation.id,
    sequenceDate: operationalDate,
    transaction,
  });

  const code = generateCode(
    CODE_PREFIX.SHIPMENT,
    originLocation,
    operationalDate,
    sequenceNumber
  );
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
      notes: payload.notes || null,
    },
    { transaction }
  );

  if (payload.items?.length) {
    const normalizedItems = payload.items.map((item) => ({
      ...item,
      quantity:
        payload.shipment_category === SHIPMENT_CATEGORY.DOCUMENT
          ? 1
          : item.quantity,
    }));

    await ShipmentItem.bulkCreate(
      buildShipmentItemRows(shipment.id, normalizedItems),
      { transaction }
    );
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

  return {
    shipment,
    operationalDate,
  };
};

// ======================================================
// PIC-LESS BOX HANDLING
// ======================================================

const addShipmentToPicLessBox = async ({
  shipment,
  operationalDate,
  userId,
  transaction,
}) => {
  const openBoxes = await getOpenBoxService(
    {
      location_id: shipment.origin_location_id,
      date: operationalDate,
    },
    { transaction }
  );

  const matchingBox = openBoxes.find((box) => {
    if (box.boxShipments.length === 0) {
      return true;
    }

    return (
      box.boxShipments[0].shipment.shipment_category ===
      shipment.shipment_category
    );
  });

  let targetBoxId = matchingBox?.id;

  if (!targetBoxId) {
    const { box } = await createBoxService(
      {
        location_id: shipment.origin_location_id,
        box_date: operationalDate,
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

// ======================================================
// PUBLIC SERVICES
// ======================================================

export const createShipmentStandardService = async (userId, payload) => {
  const shipmentId = await sequelize.transaction(async (transaction) => {
    const { shipment } = await createShipmentWithinTransaction({
      userId,
      payload,
      transaction,
    });

    return shipment.id;
  });

  return findShipmentDetail(shipmentId);
};

export const createShipmentPicLessService = async (userId, payload) => {
  const shipmentId = await sequelize.transaction(async (transaction) => {
    const { shipment, operationalDate } = await createShipmentWithinTransaction(
      {
        userId,
        payload,
        transaction,
      }
    );

    await addShipmentToPicLessBox({
      shipment,
      operationalDate,
      userId,
      transaction,
    });

    return shipment.id;
  });

  return findShipmentDetail(shipmentId);
};
