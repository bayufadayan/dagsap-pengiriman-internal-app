import db from '#database/models/index';

export const findAllBaTypes = async () => {
  return db.BaType.findAll({ order: [['id', 'ASC']] });
};

export const findActiveBaTypes = async () => {
  return db.BaType.findAll({
    attributes: ['id', 'code', 'name', 'number_prefix'],
    where: { status: 'active' },
    order: [
      ['name', 'ASC'],
      ['id', 'ASC'],
    ],
  });
};

export const findActiveBaTypeById = async (id) => {
  return db.BaType.findOne({
    attributes: ['id', 'code', 'name', 'number_prefix', 'is_document_template', 'template_path', 'template_url', 'fields'],
    where: { id, status: 'active' },
  });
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

export const isTemplatePathUsed = (path, transaction) =>
  db.BaType.count({ where: { template_path: path }, transaction });
