import { Op } from 'sequelize';

import { SHIPMENT_STATUS } from '#constants/enums.constants';

import db from '#database/models/index';

import { AppError } from '#errors/app.error';

import { activeBoxShipmentInclude } from './driver-trip.includes.js';

const { Box, BoxShipment } = db;

// ======================================================
// PRIVATE HELPERS
// ======================================================

const buildSearchWhere = (q = '', fields = []) => {
  const keyword = typeof q === 'string' ? q.trim() : '';

  if (!keyword) return {};

  return {
    [Op.or]: fields.map((field) => ({
      [field]: { [Op.like]: `%${keyword}%` },
    })),
  };
};

// ======================================================
// QUERY BUILDERS
// ======================================================

export const buildDriverTripWhere = ({
  q,
  driver_id,
  box_id,
  from_location_id,
  to_location_id,
  status,
} = {}) => {
  const where = {
    ...buildSearchWhere(q, ['code', 'notes']),
  };

  if (driver_id) where.driver_id = driver_id;
  if (box_id) where.box_id = box_id;
  if (from_location_id) where.from_location_id = from_location_id;
  if (to_location_id) where.to_location_id = to_location_id;
  if (status) where.status = status;

  return where;
};

// ======================================================
// VALIDATION HELPERS
// ======================================================

export const isFinalShipmentStatus = (status) => {
  return [SHIPMENT_STATUS.COMPLETED, SHIPMENT_STATUS.CANCELLED].includes(
    status
  );
};

// ======================================================
// PAYLOAD HELPERS
// ======================================================

export const cleanDriverTripPayload = (payload = {}) => {
  return Object.fromEntries(
    Object.entries(payload).filter(([, value]) => value !== undefined)
  );
};

// ======================================================
// DATABASE HELPERS
// ======================================================

export const findBoxForUpdate = async (id, transaction) => {
  const box = await Box.findByPk(id, {
    transaction,
    lock: transaction.LOCK.UPDATE,
  });

  if (!box) {
    throw new AppError('Box tidak ditemukan', 404);
  }

  return box;
};

export const getActiveBoxShipments = async (boxId, transaction) => {
  return BoxShipment.findAll({
    where: {
      box_id: boxId,
      removed_at: null,
    },
    include: activeBoxShipmentInclude,
    transaction,
    lock: transaction.LOCK.UPDATE,
  });
};

export const safeDestroyDriverTrip = async (record, message) => {
  try {
    await record.destroy();
    return true;
  } catch (error) {
    if (error.name === 'SequelizeForeignKeyConstraintError') {
      throw new AppError(message, 409);
    }
    throw error;
  }
};
