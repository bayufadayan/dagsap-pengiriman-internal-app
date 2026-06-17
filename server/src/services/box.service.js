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

const { Box, Location, DriverTrip } = db;

const buildBoxWhere = ({ q, location_id, status, box_date } = {}) => {
  const where = {
    ...buildSearchWhere(q, ['code', 'notes']),
  };

  if (location_id) where.location_id = location_id;
  if (status) where.status = status;
  if (box_date) where.box_date = box_date;

  return where;
};

const boxInclude = [
  {
    model: Location,
    as: 'location',
    attributes: ['id', 'name', 'code', 'type', 'address'],
  },
  {
    model: DriverTrip,
    as: 'driverTrip',
    attributes: ['id', 'code', 'status', 'driver_id', 'from_location_id', 'to_location_id'],
    required: false,
  },
];

export const searchBoxesService = async (query) => {
  return Box.findAll({
    where: buildBoxWhere(query),
    include: boxInclude,
    order: [['created_at', 'DESC']],
    limit: 10,
  });
};

export const getAllBoxesService = async (query) => {
  const { page, limit } = query;
  const offset = (page - 1) * limit;

  const { rows, count } = await Box.findAndCountAll({
    where: buildBoxWhere(query),
    include: boxInclude,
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

export const getBoxByIdService = async (id) => {
  const box = await Box.findByPk(id, {
    include: boxInclude,
  });

  if (!box) {
    throw new AppError('Box tidak ditemukan', 404);
  }

  return box;
};

export const updateBoxByIdService = async (id, payload) => {
  const box = await Box.findByPk(id);

  if (!box) {
    throw new AppError('Box tidak ditemukan', 404);
  }

  await box.update(cleanPayload(payload));

  return getBoxByIdService(id);
};

export const deleteBoxByIdService = async (id) => {
  const box = await Box.findByPk(id);

  if (!box) {
    throw new AppError('Box tidak ditemukan', 404);
  }

  return safeDestroy(box, 'Box tidak dapat dihapus karena masih digunakan oleh data lain');
};
