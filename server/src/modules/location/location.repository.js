import db from '#database/models/index';

const { Location } = db;

export const findById = async (id) => {
  const location = await Location.findByPk(id);

  return location;
};
