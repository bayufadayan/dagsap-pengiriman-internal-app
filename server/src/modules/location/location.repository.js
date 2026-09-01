import db from '#database/models/index';

const { Location } = db;

/**
 * @param {number} id
 * @param {import('sequelize').FindOptions} [options={}]
 */
export const findById = async (id, options = {}) => {
  const location = await Location.findByPk(id, options);

  return location;
};
