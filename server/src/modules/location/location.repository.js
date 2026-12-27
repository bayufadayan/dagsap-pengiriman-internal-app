import { Op } from 'sequelize';

import db from '#database/models/index';
const { Location } = db;

/**
 * @param {string} id
 * @param {import('sequelize').FindOptions} [options={}]
 */
export const findById = async (id, options = {}) => {
  const location = await Location.findByPk(id, options);

  return location;
};

export const findByCode = async (code, options = {}) => {
  const location = await Location.findOne({
    where: { code: code },
    ...options,
  });

  return location;
};

export const create = async ({
  name,
  code,
  type,
  operationMode,
  pickupMethod,
  area,
  city,
  address,
  phone,
  isActive,
  accessType,
  transaction,
}) => {
  const location = Location.create(
    {
      name: name,
      code: code,
      type: type,
      access_type: accessType,
      operation_mode: operationMode,
      pickup_method: pickupMethod,
      area: area,
      city: city,
      address: address,
      phone: phone,
      is_active: isActive,
    },
    { transaction }
  );

  return location;
};

export const findAndCount = async ({
  q,
  name,
  code,
  type,
  access_type,
  operation_mode,
  pickup_method,
  address,
  phone,
  is_active,
  sort_by,
  sort_order,
  limit,
  offset,
}) => {
  const where = {};

  if (q) {
    where[Op.or] = [
      { name: { [Op.like]: `%${q}%` } },
      { code: { [Op.like]: `%${q}%` } },
      { address: { [Op.like]: `%${q}%` } },
      { phone: { [Op.like]: `%${q}%` } },
    ];
  }

  if (name) {
    where.name = {
      [Op.like]: `%${name}%`,
    };
  }

  if (code) {
    where.code = {
      [Op.like]: `%${code}%`,
    };
  }

  if (type) {
    where.type = type;
  }

  if (access_type) {
    where.access_type = access_type;
  }

  if (operation_mode) {
    where.operation_mode = operation_mode;
  }

  if (pickup_method) {
    where.pickup_method = pickup_method;
  }

  if (address) {
    where.address = {
      [Op.like]: `%${address}%`,
    };
  }

  if (phone) {
    where.phone = {
      [Op.like]: `%${phone}%`,
    };
  }

  if (typeof is_active === 'boolean') {
    where.is_active = is_active;
  }

  return Location.findAndCountAll({
    where,
    order: [[sort_by, sort_order]],
    limit,
    offset,
  });
};

export const updateById = async (
  id,
  { name, code, type, operationMode, pickupMethod, area, city, address, phone, isActive }
) => {
  const updateData = {};

  if (name !== undefined) {
    updateData.name = name;
  }

  if (code !== undefined) {
    updateData.code = code;
  }

  if (type !== undefined) {
    updateData.type = type;
  }

  if (operationMode !== undefined) {
    updateData.operation_mode = operationMode;
  }

  if (pickupMethod !== undefined) {
    updateData.pickup_method = pickupMethod;
  }

  if (area !== undefined) {
    updateData.area = area;
  }

  if (city !== undefined) {
    updateData.city = city;
  }

  if (address !== undefined) {
    updateData.address = address;
  }

  if (phone !== undefined) {
    updateData.phone = phone;
  }

  if (isActive !== undefined) {
    updateData.is_active = isActive;
  }

  await Location.update(updateData, {
    where: {
      id,
    },
  });

  return findById(id);
};

export const deleteById = async (id) => {
  return Location.destroy({
    where: {
      id,
    },
  });
};

export const findAllByIds = (ids) => {
  return Location.findAll({
    where: {
      id: ids,
    },
  });
};

export const findActiveExceptId = (id) => {
  return Location.findAll({
    where: {
      id: {
        [Op.ne]: id,
      },
      is_active: true,
    },
    attributes: ['id', 'code', 'name'],
    order: [
      ['name', 'ASC'],
      ['id', 'ASC'],
    ],
  });
};

export const findActiveForManualPickup = () => {
  return Location.findAll({
    where: { is_active: true },
    attributes: ['id', 'code', 'name', 'operation_mode', 'pickup_method'],
    order: [
      ['name', 'ASC'],
      ['id', 'ASC'],
    ],
  });
};
