import db from '#database/models/index';
import {
  BOXES_STATUS,
  PICKUP_ASSIGNMENT_MODE,
  ROLE,
} from '#constants/enums.constants';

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

const { sequelize, Box, DriverTrip, Location } = db;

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

    if (Object.hasOwn(payload, 'destination_location_id')) {
      if (![ROLE.SUPER_ADMIN, ROLE.PIC].includes(options.actor?.role)) {
        throw new AppError('Anda tidak berhak mengubah tujuan box', 403);
      }

      if (![BOXES_STATUS.OPEN, BOXES_STATUS.LOCKED].includes(box.status)) {
        throw new AppError(
          'Tujuan hanya dapat diubah sebelum box dipickup',
          409
        );
      }

      const [sourceLocation, destinationLocation, existingTrip] =
        await Promise.all([
          Location.findByPk(box.location_id, { transaction }),
          Location.findOne({
            where: { id: payload.destination_location_id, is_active: true },
            transaction,
          }),
          DriverTrip.findOne({
            where: { box_id: box.id },
            attributes: ['id'],
            transaction,
          }),
        ]);

      if (
        sourceLocation?.pickup_assignment_mode !==
        PICKUP_ASSIGNMENT_MODE.PIC_ASSIGNED
      ) {
        throw new AppError(
          'Tujuan box hanya dapat diubah pada mode assignment oleh PIC',
          409
        );
      }

      if (existingTrip) {
        throw new AppError(
          'Tujuan tidak dapat diubah setelah driver ditugaskan',
          409
        );
      }

      if (payload.destination_location_id === box.location_id) {
        throw new AppError(
          'Lokasi tujuan box tidak boleh sama dengan lokasi asal',
          400
        );
      }

      if (!destinationLocation) {
        throw new AppError(
          'Lokasi tujuan tidak ditemukan atau tidak aktif',
          404
        );
      }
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
