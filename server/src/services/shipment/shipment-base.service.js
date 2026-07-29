import db from '#database/models/index';
import { AppError } from '#errors/app.error';

import {
  buildPagination,
  buildShipmentWhere,
  sanitizePayload,
} from './shipment.helpers.js';
import {
  shipmentDetailIncludeWithoutTracking,
  shipmentListInclude,
} from './shipment.includes.js';

const { Shipment } = db;

/**
 * Functions:
 * - findShipmentByIdOrFail
 * - getAllShipmentsService
 * - getShipmentByIdService
 * - updateShipmentByIdService
 * - deleteShipmentByIdService
 */

// ======================================================
// PRIVATE HELPERS
// ======================================================

const findShipmentByIdOrFail = async (id, options = {}) => {
  const shipment = await Shipment.findByPk(id, options);

  if (!shipment) {
    throw new AppError('Shipment tidak ditemukan', 404);
  }

  return shipment;
};

// ======================================================
// READ
// ======================================================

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
    pagination: buildPagination({
      page,
      limit,
      totalData: count,
    }),
  };
};

export const getShipmentByIdService = (id) =>
  findShipmentByIdOrFail(id, {
    include: shipmentDetailIncludeWithoutTracking,
    distinct: true,
  });

// ======================================================
// UPDATE
// ======================================================

export const updateShipmentByIdService = async (id, payload) => {
  const shipment = await findShipmentByIdOrFail(id);

  await shipment.update(sanitizePayload(payload));

  return getShipmentByIdService(id);
};

// ======================================================
// DELETE
// ======================================================

export const deleteShipmentByIdService = async (id) => {
  const shipment = await findShipmentByIdOrFail(id);

  try {
    await shipment.destroy();
    return true;
  } catch (error) {
    if (error.name === 'SequelizeForeignKeyConstraintError') {
      throw new AppError(
        'Shipment tidak dapat dihapus karena masih digunakan oleh data lain',
        409
      );
    }

    throw error;
  }
};
