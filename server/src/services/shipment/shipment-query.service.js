import { Op } from 'sequelize';

import { ROLE, SHIPMENT_STATUS } from '#constants/enums.constants';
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

const { Shipment, ShipmentTracking, DeliveryProof, User } = db;

const BOX_QUEUE_STATUSES = [
  SHIPMENT_STATUS.PENDING,
  SHIPMENT_STATUS.AT_ORIGIN,
  SHIPMENT_STATUS.AT_LOCATION,
  SHIPMENT_STATUS.RETURN_REQUESTED,
];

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
  searchLocationAlias,
  query,
}) => {
  const { page, limit } = query;
  const offset = (page - 1) * limit;

  const { rows, count } = await Shipment.findAndCountAll({
    where: {
      [Op.and]: [
        { [relationField]: userId },
        buildShipmentWhere(query, { searchLocationAlias }),
      ],
    },
    attributes: shipmentSummaryAttributes,
    include: shipmentSummaryLocationInclude,
    distinct: true,
    subQuery: false,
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
    searchLocationAlias: 'destinationLocation',
    query,
  });

export const getMyIncomingShipmentsService = (userId, query) =>
  getUserShipmentCollection({
    userId,
    relationField: 'recipient_id',
    searchLocationAlias: 'originLocation',
    query,
  });

const resolveBoxQueueLocationId = async (actor, requestedLocationId) => {
  if (actor?.role === ROLE.SUPER_ADMIN) {
    if (!requestedLocationId) {
      throw new AppError('location_id wajib diisi oleh super admin', 400);
    }
    return requestedLocationId;
  }

  const pic = await User.findOne({
    where: { id: actor?.id, is_active: true },
    attributes: ['default_location_id'],
  });

  if (!pic) {
    throw new AppError('Data PIC tidak ditemukan atau tidak aktif', 404);
  }

  if (!pic.default_location_id) {
    throw new AppError('PIC belum memiliki lokasi default', 400);
  }

  return pic.default_location_id;
};

export const getBoxQueueShipmentsService = async (actor, query) => {
  const locationId = await resolveBoxQueueLocationId(
    actor,
    query.location_id
  );
  const { page, limit, q } = query;
  const offset = (page - 1) * limit;

  const { rows, count } = await Shipment.findAndCountAll({
    where: {
      [Op.and]: [
        buildShipmentWhere({ q }),
        {
          current_location_id: locationId,
          current_box_id: { [Op.is]: null },
          current_driver_trip_id: { [Op.is]: null },
          status: { [Op.in]: BOX_QUEUE_STATUSES },
        },
      ],
    },
    include: shipmentListInclude,
    distinct: true,
    order: [['created_at', 'DESC']],
    limit,
    offset,
  });

  const queueRows = rows.map((shipment) => {
    const plainShipment = shipment.get({ plain: true });
    const canEnterBox =
      plainShipment.destination_location_id !== locationId;

    return {
      ...plainShipment,
      queue_type: canEnterBox ? 'ready_for_box' : 'ready_to_receive',
      can_enter_box: canEnterBox,
    };
  });

  return {
    location_id: locationId,
    ready_for_box: queueRows.filter((item) => item.can_enter_box),
    ready_to_receive: queueRows.filter((item) => !item.can_enter_box),
    pagination: buildPagination({ page, limit, totalData: count }),
  };
};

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
