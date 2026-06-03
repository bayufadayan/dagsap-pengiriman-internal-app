import { Op } from 'sequelize';
import db from '#database/models/index';
import { AppError } from '#errors/app.error';

const { OfficeLocation } = db;

const locationAttributes = [
  'id',
  'name',
  'code',
  'address',
  'building',
  'floor',
  'room',
  'department',
  'notes',
  'is_active',
  'createdAt',
  'updatedAt',
];

const buildLocationSearchWhere = (q = '') => {
  const keyword = q.trim();

  if (!keyword) return {};

  return {
    [Op.or]: [
      { name: { [Op.like]: `%${keyword}%` } },
      { code: { [Op.like]: `%${keyword}%` } },
      { address: { [Op.like]: `%${keyword}%` } },
      { building: { [Op.like]: `%${keyword}%` } },
      { room: { [Op.like]: `%${keyword}%` } },
      { department: { [Op.like]: `%${keyword}%` } },
    ],
  };
};

export const searchLocationsService = async (searchQuery) => {
  const locations = await OfficeLocation.findAll({
    where: {
      is_active: true,
      ...buildLocationSearchWhere(searchQuery),
    },
    attributes: ['id', 'name', 'code', 'building', 'floor', 'room', 'department'],
    order: [['name', 'ASC']],
    limit: 10,
  });

  return locations;
};

export const getAllLocationsService = async ({ q, is_active, page, limit }) => {
  const offset = (page - 1) * limit;

  const where = {
    ...buildLocationSearchWhere(q),
  };

  if (typeof is_active === 'boolean') {
    where.is_active = is_active;
  }

  const { rows, count } = await OfficeLocation.findAndCountAll({
    where,
    attributes: locationAttributes,
    order: [['createdAt', 'DESC']],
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

export const getLocationByIdService = async (id) => {
  const location = await OfficeLocation.findByPk(id, {
    attributes: locationAttributes,
  });

  if (!location) {
    throw new AppError('Lokasi tidak ditemukan', 404);
  }

  return location;
};

export const createLocationService = async (payload) => {
  const existingLocation = await OfficeLocation.findOne({
    where: { code: payload.code },
  });

  if (existingLocation) {
    throw new AppError('Kode lokasi sudah digunakan', 409);
  }

  const location = await OfficeLocation.create(payload);

  return location;
};

export const updateLocationService = async (id, payload) => {
  const location = await OfficeLocation.findByPk(id);

  if (!location) {
    throw new AppError('Lokasi tidak ditemukan', 404);
  }

  if (payload.code && payload.code !== location.code) {
    const existingLocation = await OfficeLocation.findOne({
      where: {
        code: payload.code,
        id: { [Op.ne]: id },
      },
    });

    if (existingLocation) {
      throw new AppError('Kode lokasi sudah digunakan', 409);
    }
  }

  await location.update(payload);

  return location;
};

export const deleteLocationService = async (id) => {
  const location = await OfficeLocation.findByPk(id);

  if (!location) {
    throw new AppError('Lokasi tidak ditemukan', 404);
  }

  await location.update({ is_active: false });

  return null;
};
