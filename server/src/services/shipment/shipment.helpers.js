import { Op } from 'sequelize';

import db from '#database/models/index';
import { AppError } from '#errors/app.error';

import {
  shipmentDetailInclude,
  shipmentDetailOrder,
} from './shipment.includes.js';

const { Shipment } = db;

// ======================================================
// QUERY CONFIGURATION
// ======================================================

const SEARCH_FIELDS = [
  'code',
  'sender_name',
  'sender_phone',
  'recipient_name',
  'recipient_phone',
  'notes',
];

const FILTER_FIELDS = [
  'status',
  'created_by_id',
  'sender_id',
  'recipient_id',
  'origin_location_id',
  'destination_location_id',
  'current_location_id',
  'current_box_id',
  'current_driver_trip_id',
];

// ======================================================
// PRIVATE HELPERS
// ======================================================

const hasFilterValue = (value) =>
  value !== undefined && value !== null && value !== '';

const isDefined = (value) => value !== undefined;

const buildKeywordSearch = (keyword, searchLocationAlias) => [
  ...SEARCH_FIELDS.map((field) => ({
    [field]: {
      [Op.like]: `%${keyword}%`,
    },
  })),
  ...(searchLocationAlias
    ? [
        {
          [`$${searchLocationAlias}.name$`]: {
            [Op.like]: `%${keyword}%`,
          },
        },
      ]
    : []),
];

// ======================================================
// QUERY BUILDERS
// ======================================================

export const buildShipmentWhere = (
  { q, is_round_trip: isRoundTrip, ...filters } = {},
  { searchLocationAlias } = {}
) => {
  const keyword = typeof q === 'string' ? q.trim() : '';
  const where = {};

  if (keyword) {
    where[Op.or] = buildKeywordSearch(keyword, searchLocationAlias);
  }

  for (const field of FILTER_FIELDS) {
    const value = filters[field];

    if (hasFilterValue(value)) {
      where[field] = value;
    }
  }

  if (typeof isRoundTrip === 'boolean') {
    where.is_round_trip = isRoundTrip;
  }

  return where;
};

// ======================================================
// VALIDATION HELPERS
// ======================================================

export const validateActiveRecord = async (
  model,
  id,
  label,
  { attributes, optional = false, transaction } = {}
) => {
  if (!id && optional) {
    return null;
  }

  const record = await model.findOne({
    where: {
      id,
      is_active: true,
    },
    attributes,
    transaction,
  });

  if (!record) {
    throw new AppError(`${label} tidak ditemukan atau tidak aktif`, 404);
  }

  return record;
};

// ======================================================
// PAYLOAD HELPERS
// ======================================================

export const sanitizePayload = (payload = {}) =>
  Object.fromEntries(
    Object.entries(payload).filter(([, value]) => isDefined(value))
  );

// ======================================================
// PAGINATION HELPERS
// ======================================================

export const buildPagination = ({ page, limit, totalData }) => ({
  page,
  limit,
  totalData,
  totalPage: Math.ceil(totalData / limit),
});

// ======================================================
// RESPONSE MAPPERS
// ======================================================

export const mapShipmentSummary = (shipment) => {
  const {
    id,
    code,
    status,
    sender_name,
    recipient_name,
    originLocation,
    destinationLocation,
    currentLocation,
    created_at,
  } = shipment.get({
    plain: true,
  });

  return {
    id,
    code,
    status,
    sender_name,
    recipient_name,
    origin_location: originLocation?.name ?? null,
    destination_location: destinationLocation?.name ?? null,
    current_location: currentLocation?.name ?? null,
    created_at,
  };
};

// ======================================================
// SHIPMENT ITEM BUILDERS
// ======================================================

export const buildShipmentItemRows = (shipmentId, items = []) =>
  items.map((item, index) => ({
    shipment_id: shipmentId,
    position: index + 1,
    item_name: item.item_name,
    quantity: item.quantity,
    description: item.description || null,
    img_item_url: item.img_item_url || null,
  }));

// ======================================================
// DATE HELPERS
// ======================================================

export const getOperationalDate = () => new Date().toLocaleDateString('en-CA');

// ======================================================
// DATABASE HELPERS
// ======================================================

export const findShipmentDetail = async (shipmentId) => {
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
