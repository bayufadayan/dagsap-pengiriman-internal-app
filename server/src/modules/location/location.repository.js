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

export const findByCode = async (code) => {
  const location = await Location.findOne({
    where: { code: code },
  });

  return location;
};

export const create = async ({
  name,
  code,
  type,
  operationMode,
  pickupMethod,
  address,
  phone,
  isActive,
}) => {
  const location = Location.create({
    name: name,
    code: code,
    type: type,
    operation_mode: operationMode,
    pickup_method: pickupMethod,
    address: address,
    phone: phone,
    is_active: isActive,
  });

  return location;
};

export const findAndCount = async ({
  q,
  name,
  code,
  type,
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
