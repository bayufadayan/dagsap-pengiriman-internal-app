import db from '#database/models/index';

import { AppError } from '#errors/app.error';

import {
  buildDriverTripWhere,
  cleanDriverTripPayload,
  safeDestroyDriverTrip,
} from './driver-trip.helpers.js';
import {
  driverTripDetailInclude,
  driverTripListInclude,
  driverTripNewestOrder,
} from './driver-trip.includes.js';

const { DriverTrip } = db;

/**
 * Functions:
 * - getAllDriverTripsService
 * - getDriverTripByIdService
 * - updateDriverTripByIdService
 * - deleteDriverTripByIdService
 */

export const getAllDriverTripsService = async (query) => {
  const { page, limit } = query;
  const offset = (page - 1) * limit;

  const { rows, count } = await DriverTrip.findAndCountAll({
    where: buildDriverTripWhere(query),
    include: driverTripListInclude,
    distinct: true,
    order: driverTripNewestOrder,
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

export const getDriverTripByIdService = async (id, options = {}) => {
  const driverTrip = await DriverTrip.findByPk(id, {
    include: driverTripDetailInclude,
    distinct: true,
    ...options,
  });

  if (!driverTrip) {
    throw new AppError('Trip driver tidak ditemukan', 404);
  }

  return driverTrip;
};

export const updateDriverTripByIdService = async (id, payload) => {
  const driverTrip = await DriverTrip.findByPk(id);

  if (!driverTrip) {
    throw new AppError('Trip driver tidak ditemukan', 404);
  }

  await driverTrip.update(cleanDriverTripPayload(payload));

  return getDriverTripByIdService(id);
};

export const deleteDriverTripByIdService = async (id) => {
  const driverTrip = await DriverTrip.findByPk(id);

  if (!driverTrip) {
    throw new AppError('Trip driver tidak ditemukan', 404);
  }

  return safeDestroyDriverTrip(
    driverTrip,
    'Trip driver tidak dapat dihapus karena masih digunakan oleh data lain'
  );
};
