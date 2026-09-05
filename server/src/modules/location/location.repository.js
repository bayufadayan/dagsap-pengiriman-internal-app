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
