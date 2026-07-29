import db from '#database/models/index';

import { AppError } from '#errors/app.error';

import {
  buildBoxWhere,
  cleanBoxPayload,
  safeDestroyBox,
} from './box.helpers.js';
import {
  boxDetailInclude,
  boxListInclude,
  boxNewestOrder,
} from './box.includes.js';

const { sequelize, Box } = db;

/**
 * Functions:
 * - getAllBoxesService
 * - getBoxByIdService
 * - updateBoxByIdService
 * - deleteBoxByIdService
 */

export const getAllBoxesService = async (query) => {
  const { page, limit } = query;
  const offset = (page - 1) * limit;

  const { rows, count } = await Box.findAndCountAll({
    where: buildBoxWhere(query),
    include: boxListInclude,
    distinct: true,
    order: boxNewestOrder,
    limit,
    offset,
  });

  return {
    rows,
    pagination: {
      page,
      limit,
      totalData: count,
      totalPage: Math.ceil(count / limit),
    },
  };
};

export const getBoxByIdService = async (id, options = {}) => {
  const box = await Box.findByPk(id, {
    include: boxDetailInclude,
    distinct: true,
    ...options,
  });

  if (!box) {
    throw new AppError('Box tidak ditemukan', 404);
  }

  return box;
};

export const updateBoxByIdService = async (id, payload, options = {}) => {
  const run = async (transaction) => {
    const box = await Box.findByPk(id, {
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (!box) {
      throw new AppError('Box tidak ditemukan', 404);
    }

    await box.update(cleanBoxPayload(payload), { transaction });

    return getBoxByIdService(id, { transaction });
  };

  return options.transaction
    ? run(options.transaction)
    : sequelize.transaction(run);
};

export const deleteBoxByIdService = async (id) => {
  const box = await Box.findByPk(id);

  if (!box) {
    throw new AppError('Box tidak ditemukan', 404);
  }

  return safeDestroyBox(
    box,
    'Box tidak dapat dihapus karena masih digunakan oleh data lain'
  );
};
