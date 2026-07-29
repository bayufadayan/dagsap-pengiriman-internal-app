import { Op } from 'sequelize';

import db from '#database/models/index';
import { AppError } from '#errors/app.error';

import {
  buildPagination,
  buildShipmentWhere,
  findShipmentDetail,
  mapShipmentSummary,
} from './shipment.helpers.js';
import {
  deliveryProofUploaderInclude,
  shipmentListInclude,
  shipmentSummaryAttributes,
  shipmentSummaryLocationInclude,
  trackingTimelineInclude,
} from './shipment.includes.js';

const { Shipment, ShipmentTracking, DeliveryProof } = db;

/**
 * Functions:
 * - findShipmentReferenceOrFail
 * - getUserShipmentCollection
 * - searchShipmentsService
 * - getMyShipmentsService
 * - getMyIncomingShipmentsService
 * - getShipmentDetailByIdService
 * - getShipmentTrackingByIdService
 * - getReturnShipmentsService
 * - getDeliveryProofsByShipmentService
 */

// ======================================================
// PRIVATE HELPERS
// ======================================================

const findShipmentReferenceOrFail = async (
  shipmentId,
  attributes = ['id', 'code']
) => {
  const shipment = await Shipment.findByPk(shipmentId, {
    attributes,
  });

  if (!shipment) {
    throw new AppError('Shipment tidak ditemukan', 404);
  }

  return shipment;
};

const getUserShipmentCollection = async ({
  userId,
  relationField,
  query,
}) => {
  const { page, limit } = query;
  const offset = (page - 1) * limit;

  const { rows, count } = await Shipment.findAndCountAll({
    where: {
      [Op.and]: [
        { [relationField]: userId },
        buildShipmentWhere(query),
      ],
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
    pagination: buildPagination({
      page,
      limit,
      totalData: count,
    }),
  };
};

// ======================================================
// COLLECTION QUERIES
// ======================================================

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

// ======================================================
// DETAIL QUERIES
// ======================================================

export const getShipmentDetailByIdService = (id) =>
  findShipmentDetail(id);

export const getShipmentTrackingByIdService = async (id) => {
  const shipment = await findShipmentReferenceOrFail(id, [
    'id',
    'code',
    'status',
  ]);

  const timeline = await ShipmentTracking.findAll({
    where: {
      shipment_id: id,
    },
    include: trackingTimelineInclude,
    order: [['created_at', 'ASC']],
  });

  return {
    shipment,
    timeline,
  };
};

export const getReturnShipmentsService = async (shipmentId) => {
  await findShipmentReferenceOrFail(shipmentId);

  return Shipment.findAll({
    where: {
      parent_shipment_id: shipmentId,
    },
    include: shipmentListInclude,
    order: [['created_at', 'DESC']],
  });
};

export const getDeliveryProofsByShipmentService = async (shipmentId) => {
  await findShipmentReferenceOrFail(shipmentId);

  return DeliveryProof.findAll({
    where: {
      shipment_id: shipmentId,
    },
    include: deliveryProofUploaderInclude,
    order: [['created_at', 'DESC']],
  });
};
