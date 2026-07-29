import { Op } from 'sequelize';

import db from '#database/models/index';
import { AppError } from '#errors/app.error';

import {
  buildPagination,
  buildShipmentWhere,
  mapShipmentSummary,
} from './shipment.helpers.js';
import {
  shipmentDetailInclude,
  shipmentDetailIncludeWithoutTracking,
  shipmentDetailOrder,
  shipmentListInclude,
  shipmentSummaryAttributes,
  shipmentSummaryLocationInclude,
  trackingTimelineInclude,
} from './shipment.includes.js';

const { Shipment, ShipmentTracking } = db;

/**
 * Functions:
 * - getUserShipmentCollection
 * - getAllShipmentsService
 * - searchShipmentsService
 * - getMyShipmentsService
 * - getMyIncomingShipmentsService
 * - getShipmentByIdService
 * - getShipmentDetailByIdService
 * - getShipmentTrackingByIdService
 */

const getUserShipmentCollection = async ({ userId, relationField, query }) => {
  const { page, limit } = query;
  const offset = (page - 1) * limit;

  const { rows, count } = await Shipment.findAndCountAll({
    where: {
      [Op.and]: [{ [relationField]: userId }, buildShipmentWhere(query)],
    },
    attributes: shipmentSummaryAttributes,
    include: shipmentSummaryLocationInclude,
    distinct: true,
    order: [['created_at', 'DESC']],
    limit,
    offset,
  });

  return {
    rows: rows.map(mapShipmentSummary),
    pagination: buildPagination({ page, limit, totalData: count }),
  };
};

export const getAllShipmentsService = async (query) => {
  const { page, limit } = query;
  const offset = (page - 1) * limit;

  const { rows, count } = await Shipment.findAndCountAll({
    where: buildShipmentWhere(query),
    include: shipmentListInclude,
    distinct: true,
    order: [['created_at', 'DESC']],
    limit,
    offset,
  });

  return {
    rows,
    pagination: buildPagination({ page, limit, totalData: count }),
  };
};

export const searchShipmentsService = (query) =>
  Shipment.findAll({
    where: buildShipmentWhere(query),
    include: shipmentListInclude,
    distinct: true,
    order: [['created_at', 'DESC']],
    limit: 10,
  });

export const getMyShipmentsService = (userId, query) =>
  getUserShipmentCollection({
    userId,
    relationField: 'created_by_id',
    query,
  });

export const getMyIncomingShipmentsService = (userId, query) =>
  getUserShipmentCollection({
    userId,
    relationField: 'recipient_id',
    query,
  });

export const getShipmentByIdService = async (id) => {
  const shipment = await Shipment.findByPk(id, {
    include: shipmentDetailIncludeWithoutTracking,
    distinct: true,
  });

  if (!shipment) {
    throw new AppError('Shipment tidak ditemukan', 404);
  }

  return shipment;
};

export const getShipmentDetailByIdService = async (id) => {
  const shipment = await Shipment.findByPk(id, {
    include: shipmentDetailInclude,
    distinct: true,
    order: shipmentDetailOrder,
  });

  if (!shipment) {
    throw new AppError('Shipment tidak ditemukan', 404);
  }

  return shipment;
};

export const getShipmentTrackingByIdService = async (id) => {
  const shipment = await Shipment.findByPk(id, {
    attributes: ['id', 'code', 'status'],
  });

  if (!shipment) {
    throw new AppError('Shipment tidak ditemukan', 404);
  }

  const timeline = await ShipmentTracking.findAll({
    where: { shipment_id: id },
    include: trackingTimelineInclude,
    order: [['created_at', 'ASC']],
  });

  return { shipment, timeline };
};
