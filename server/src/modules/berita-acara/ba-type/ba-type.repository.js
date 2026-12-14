import db from '#database/models/index';

export const findAllBaTypes = async () => {
  return db.BaType.findAll({ order: [['id', 'ASC']] });
};

export const findBaTypeById = async (id, transaction) => {
  const options = transaction ? { transaction, lock: transaction.LOCK.UPDATE } : {};
  return db.BaType.findByPk(id, options);
};

export const createBaType = async (data, transaction) => {
  return db.BaType.create(data, { transaction });
};

export const updateBaType = async (item, data, transaction) => {
  return item.update(data, { transaction });
};
