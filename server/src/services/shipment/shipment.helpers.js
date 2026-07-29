import { Op } from 'sequelize';

import db from '#database/models/index';
import { AppError } from '#errors/app.error';

import {
  shipmentDetailInclude,
  shipmentDetailOrder,
} from './shipment.includes.js';

const { Shipment } = db;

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

export const buildShipmentWhere = ({ q, is_round_trip, ...filters } = {}) => {
  const keyword = typeof q === 'string' ? q.trim() : '';
  const where = {};

  if (keyword) {
    where[Op.or] = SEARCH_FIELDS.map((field) => ({
      [field]: { [Op.like]: `%${keyword}%` },
    }));
  }

  for (const field of FILTER_FIELDS) {
    const value = filters[field];

    if (value !== undefined && value !== null && value !== '') {
      where[field] = value;
    }
  }

  if (typeof is_round_trip === 'boolean') {
    where.is_round_trip = is_round_trip;
  }

  return where;
};

export const validateActiveRecord = async (
  model,
  id,
  label,
  { attributes, optional = false, transaction } = {}
) => {
  if (!id && optional) return null;

  const record = await model.findOne({
    where: { id, is_active: true },
    attributes,
    transaction,
  });

  if (!record) {
    throw new AppError(`${label} tidak ditemukan atau tidak aktif`, 404);
  }

  return record;
};

export const sanitizePayload = (payload = {}) =>
  Object.fromEntries(Object.entries(payload).filter(([, value]) => value !== undefined));

export const buildPagination = ({ page, limit, totalData }) => ({
  page,
  limit,
  totalData,
  totalPage: Math.ceil(totalData / limit),
});

export const mapShipmentSummary = (shipment) => {
  const data = shipment.get({ plain: true });

  return {
    id: data.id,
    code: data.code,
    status: data.status,
    sender_name: data.sender_name,
    recipient_name: data.recipient_name,
    origin_location: data.originLocation?.name ?? null,
    destination_location: data.destinationLocation?.name ?? null,
    current_location: data.currentLocation?.name ?? null,
    created_at: data.created_at,
  };
};

export const buildShipmentItemRows = (shipmentId, items = []) =>
  items.map((item) => ({
    shipment_id: shipmentId,
    item_name: item.item_name,
    quantity: item.quantity,
    description: item.description || null,
    img_item_url: item.img_item_url || null,
  }));

export const getOperationalDate = () => new Date().toLocaleDateString('en-CA');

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
