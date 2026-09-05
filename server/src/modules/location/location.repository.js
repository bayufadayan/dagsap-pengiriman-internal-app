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
  operation_mode,
  pickup_method,
  address,
  phone,
  is_active,
}) => {
  const location = Location.create({
    name,
    code,
    type,
    operation_mode,
    pickup_method,
    address,
    phone,
    is_active,
  });

  return location;
};
