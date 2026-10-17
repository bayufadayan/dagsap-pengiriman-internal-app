import { Op } from 'sequelize';

import db from '#database/models/index';
import {
  attachImageToSource,
  findActiveImagesByIdsAndUserId,
} from '#modules/image-management/image-management.repository';
import { bulkCreateShipmentItems } from '#modules/shipment-item/shipment-item.repository';
import { getNextStep } from '#modules/shipment-tracking/shipment-tracking.utils';
import { IMAGE_SOURCE_TYPE } from '#modules/upload/upload.constant';
import {
  SHIPMENT_CATEGORY,
  SHIPMENT_STATUS,
  SHIPMENT_TRACKING_EVENT,
} from '#shared/constants/enum.constants';
import { AppError } from '#shared/errors/app.error';

const { Shipment } = db;

// --------- SERVICE HELPER ---------

export const createShipmentItemsWithImages = async ({
  shipmentId,
  items,
  shipmentCategory,
  userId,
  transaction,
}) => {
  const imageIds = [];

  for (const item of items) {
    if (item.image_management_id != null) {
      imageIds.push(item.image_management_id);
    }
  }

  const images =
    imageIds.length > 0 ? await findActiveImagesByIdsAndUserId(imageIds, userId) : [];

  const itemsToCreate = items.map((item) => {
    const image = images.find((row) => Number(row.id) === item.image_management_id);

    return {
      item_name: item.item_name,
      quantity: shipmentCategory === SHIPMENT_CATEGORY.DOCUMENT ? 1 : item.quantity,
      description: item.description,
      img_item_url: image?.image_url ?? null,
    };
  });

  const createdItems = await bulkCreateShipmentItems(
    shipmentId,
    itemsToCreate,
    transaction
  );

  for (let index = 0; index < items.length; index++) {
    const imageId = items[index].image_management_id;

    if (imageId == null) {
      continue;
    }

    const updatedCount = await attachImageToSource({
      imageId,
      sourceType: IMAGE_SOURCE_TYPE.SHIPMENT_ITEM,
      sourceRowId: createdItems[index].id,
      userId,
      transaction,
    });

    if (updatedCount !== 1) {
      throw new AppError(`Gambar untuk item ke-${index + 1} tidak dapat digunakan`, 400);
    }
  }
};

export const mapShipmentCard = (shipment, events = []) => {
  const latestEvent = events.length > 0 ? events[events.length - 1] : null;
  const canConfirmReceipt =
    shipment.status === SHIPMENT_STATUS.AT_DESTINATION &&
    shipment.current_location_id === shipment.destination_location_id &&
    shipment.current_box_id === null &&
    shipment.current_driver_trip_id === null &&
    !shipment.confirmed_at &&
    latestEvent?.event_type !== SHIPMENT_TRACKING_EVENT.INTERNAL_COURIER_ASSIGNED;

  return {
    id: shipment.id,
    code: shipment.code,
    sender: {
      id: shipment.sender_id,
      name: shipment.sender_name,
    },
    recipient: {
      id: shipment.recipient_id,
      name: shipment.recipient_name,
    },
    origin_location: shipment.originLocation,
    destination_location: shipment.destinationLocation,
    current_location: shipment.currentLocation,
    category: shipment.shipment_category,
    notes: shipment.notes,
    status: shipment.status,
    item_count: shipment.items.length,
    total_quantity: shipment.items.reduce((total, item) => total + item.quantity, 0),
    items: shipment.items.map((item) => ({
      id: item.id,
      name: item.item_name,
      quantity: item.quantity,
      image_url: item.img_item_url,
      description: item.description,
      position: item.position,
    })),
    tracking_preview: {
      events,
      next_step: getNextStep(shipment, latestEvent),
    },
    created_at: shipment.created_at,
    can_confirm_receipt: canConfirmReceipt,
  };
};

export const findAndCountForUser = ({
  userField,
  userId,
  q,
  code,
  sender_name,
  recipient_name,
  shipment_category,
  status,
  origin_location_id,
  destination_location_id,
  current_location_id,
  is_round_trip,
  sort_by,
  sort_order,
  limit,
  offset,
}) => {
  const where = {
    [userField]: userId,
  };

  if (q) {
    const relatedPersonField = userField === 'sender_id' ? 'recipient_name' : 'sender_name';

    where[Op.or] = [
      { code: { [Op.like]: `%${q}%` } },
      { [relatedPersonField]: { [Op.like]: `%${q}%` } },
      { notes: { [Op.like]: `%${q}%` } },
    ];
  }

  if (code) {
    where.code = { [Op.like]: `%${code}%` };
  }

  if (sender_name) {
    where.sender_name = { [Op.like]: `%${sender_name}%` };
  }

  if (recipient_name) {
    where.recipient_name = { [Op.like]: `%${recipient_name}%` };
  }

  if (shipment_category) {
    where.shipment_category = shipment_category;
  }

  if (status) {
    where.status = status;
  }

  if (origin_location_id) {
    where.origin_location_id = origin_location_id;
  }

  if (destination_location_id) {
    where.destination_location_id = destination_location_id;
  }

  if (current_location_id) {
    where.current_location_id = current_location_id;
  }

  if (typeof is_round_trip === 'boolean') {
    where.is_round_trip = is_round_trip;
  }

  return Shipment.findAndCountAll({
    where,
    attributes: [
      'id',
      'code',
      'sender_id',
      'sender_name',
      'recipient_id',
      'recipient_name',
      'shipment_category',
      'notes',
      'status',
      'created_at',
    ],
    include: [
      {
        association: 'originLocation',
        attributes: ['id', 'code', 'name'],
      },
      {
        association: 'destinationLocation',
        attributes: ['id', 'code', 'name'],
      },
      {
        association: 'currentLocation',
        attributes: ['id', 'code', 'name'],
      },
      {
        association: 'items',
        attributes: [
          'id',
          'position',
          'item_name',
          'quantity',
          'description',
          'img_item_url',
        ],
        separate: true,
        order: [['position', 'ASC']],
      },
    ],
    distinct: true,
    order: [
      [sort_by, sort_order],
      ['id', sort_order],
    ],
    limit,
    offset,
  });
};
