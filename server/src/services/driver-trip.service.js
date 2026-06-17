import { Op } from 'sequelize';
import db from '#database/models/index';
import { AppError } from '#errors/app.error';

const cleanPayload = (payload = {}) => {
  return Object.fromEntries(
    Object.entries(payload).filter(([, value]) => value !== undefined)
  );
};

const buildSearchWhere = (q = '', fields = []) => {
  const keyword = typeof q === 'string' ? q.trim() : '';

  if (!keyword) return {};

  return {
    [Op.or]: fields.map((field) => ({
      [field]: { [Op.like]: `%${keyword}%` },
    })),
  };
};

const safeDestroy = async (record, message) => {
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

const { DriverTrip, User, Box, Location } = db;

const userSafeAttributes = ['id', 'employee_id', 'name', 'email', 'role', 'phone', 'position'];

const buildDriverTripWhere = ({ q, driver_id, box_id, from_location_id, to_location_id, status } = {}) => {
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

const driverTripInclude = [
  { model: User, as: 'driver', attributes: userSafeAttributes },
  { model: Box, as: 'box', attributes: ['id', 'code', 'box_date', 'status', 'location_id'] },
  { model: Location, as: 'fromLocation', attributes: ['id', 'name', 'code', 'type'] },
  { model: Location, as: 'toLocation', attributes: ['id', 'name', 'code', 'type'], required: false },
];

export const searchDriverTripsService = async (query) => {
  return DriverTrip.findAll({
    where: buildDriverTripWhere(query),
    include: driverTripInclude,
    order: [['created_at', 'DESC']],
    limit: 10,
  });
};

export const getAllDriverTripsService = async (query) => {
  const { page, limit } = query;
  const offset = (page - 1) * limit;

  const { rows, count } = await DriverTrip.findAndCountAll({
    where: buildDriverTripWhere(query),
    include: driverTripInclude,
    distinct: true,
    order: [['created_at', 'DESC']],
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

export const getDriverTripByIdService = async (id) => {
  const driverTrip = await DriverTrip.findByPk(id, {
    include: driverTripInclude,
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

  await driverTrip.update(cleanPayload(payload));

  return getDriverTripByIdService(id);
};

export const deleteDriverTripByIdService = async (id) => {
  const driverTrip = await DriverTrip.findByPk(id);

  if (!driverTrip) {
    throw new AppError('Trip driver tidak ditemukan', 404);
  }

  return safeDestroy(driverTrip, 'Trip driver tidak dapat dihapus karena masih digunakan oleh data lain');
};
