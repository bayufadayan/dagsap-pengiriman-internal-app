import { Op } from 'sequelize';

import db from '#database/models/index';

import { AppError } from '#errors/app.error';

const { Location } = db;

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

export const buildBoxWhere = ({ q, location_id, status, box_date } = {}) => {
  const where = {
    ...buildSearchWhere(q, ['code', 'name', 'notes']),
  };

  if (location_id) where.location_id = location_id;
  if (status) where.status = status;
  if (box_date) where.box_date = box_date;

  return where;
};

// ======================================================
// VALIDATION HELPERS
// ======================================================

export const validateActiveLocation = async (id, transaction) => {
  const location = await Location.findOne({
    where: { id, is_active: true },
    transaction,
    lock: transaction?.LOCK?.UPDATE,
  });

  if (!location) {
    throw new AppError('Lokasi tidak ditemukan atau tidak aktif', 404);
  }

  return location;
};

// ======================================================
// PAYLOAD HELPERS
// ======================================================

export const cleanBoxPayload = (payload = {}) => {
  return Object.fromEntries(
    Object.entries(payload).filter(([, value]) => value !== undefined)
  );
};

// ======================================================
// DATABASE HELPERS
// ======================================================

export const safeDestroyBox = async (record, message) => {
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
