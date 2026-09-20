import { Op } from 'sequelize';

import db from '#database/models/index';
import { AppError } from '#errors/app.error';

const { Location, Shipment, User } = db;

// HELPER FUNCTION
const buildLocationSearchWhere = (q = '') => {
  const keyword = q.trim();

  if (!keyword) return {};

  return {
    [Op.or]: [
      { name: { [Op.like]: `%${keyword}%` } },
      { code: { [Op.like]: `%${keyword}%` } },
      { address: { [Op.like]: `%${keyword}%` } },
    ],
  };
};

// SERVICE
export const searchLocationsService = async (searchQuery, excludeIds = []) => {
  const locations = await Location.findAll({
    where: {
      is_active: true,
      ...buildLocationSearchWhere(searchQuery),
      ...(excludeIds.length > 0 && {
        id: { [Op.notIn]: excludeIds }
      }),
    },
    attributes: ['id', 'name', 'code', 'address'],
    order: [['name', 'ASC']],
    limit: 15,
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

  const { rows, count } = await Location.findAndCountAll({
    where,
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

export const createLocationService = async (payload) => {
  let locationCode = payload.code?.trim();

  const TYPE_PREFIXES = {
    factory: 'FAC',
    office: 'OFC',
    other: 'OTH',
  };

  if (!locationCode) {
    const prefix = TYPE_PREFIXES[payload.type];
    if (!prefix) {
      throw new AppError('Tipe lokasi tidak valid untuk pembuatan kode otomatis', 400);
    }

    // Location Code Generator
    const words = payload.name.trim().split(/\s+/);
    const targetWord = words.length > 1 ? words[1] : words[0];
    const nameAbbreviation = targetWord.toUpperCase().substring(0, 3);

    let generatedCode = `${prefix}-${nameAbbreviation}`;
    let isDuplicate = await Location.findOne({ where: { code: generatedCode } });
    let counter = 1;

    while (isDuplicate) {
      generatedCode = `${prefix}-${nameAbbreviation}${counter}`;
      isDuplicate = await Location.findOne({ where: { code: generatedCode } });
      counter++;
    }

    locationCode = generatedCode;
  } else {
    const existingLocation = await Location.findOne({
      where: { code: locationCode },
    });

    if (existingLocation) {
      throw new AppError('Kode lokasi sudah digunakan', 409);
    }
  }

  const finalPayload = {
    ...payload,
    code: locationCode,
  };

  const location = await Location.create(finalPayload);
  return location;
};

export const getLocationByIdService = async (id) => {
  const location = await Location.findByPk(id);

  if (!location) {
    throw new AppError('Lokasi tidak ditemukan', 404);
  }

  return location;
};

export const getShipmentUnboxedByLocationIdService = async (id) => {
  const location = await Location.findByPk(id);

  if (!location) {
    throw new AppError('Lokasi tidak ditemukan', 404);
  }

  const shipments = await Shipment.findAll({
    where: {
      current_location_id: location.id,
      current_box_id: null
    }
  });

  return shipments;
}

export const updateLocationService = async (id, payload) => {
  const location = await Location.findByPk(id);

  if (!location) {
    throw new AppError('Lokasi tidak ditemukan', 404);
  }

  if (payload.code && payload.code !== location.code) {
    const existingLocation = await Location.findOne({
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

const resolvePicLocationId = async (userId) => {
  const user = await User.findByPk(userId, {
    attributes: ['default_location_id'],
  });

  if (!user) {
    throw new AppError('User PIC tidak ditemukan', 404);
  }

  if (!user.default_location_id) {
    throw new AppError('Lokasi akun PIC belum tersedia', 400);
  }

  return user.default_location_id;
};

export const getPicLocationService = async (userId) => {
  const locationId = await resolvePicLocationId(userId);
  return getLocationByIdService(locationId);
};

export const updatePicLocationService = async (userId, payload) => {
  const locationId = await resolvePicLocationId(userId);
  return updateLocationService(locationId, payload);
};

export const deleteLocationService = async (id) => {
  const location = await Location.findByPk(id);

  if (!location) {
    throw new AppError('Lokasi tidak ditemukan', 404);
  }

  await location.update({ is_active: false });

  return null;
};

export const locationFlowTypeCheckService = async (id) => {
  const location = await Location.findByPk(id);

  if (!location) {
    throw new AppError('Lokasi tidak ditemukan', 404);
  }

  return location.location_flow_type;
}
