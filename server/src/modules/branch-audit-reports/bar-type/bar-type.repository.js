import { Op } from 'sequelize';

import db from '#database/models/index';

export const findAllBarTypes = async () => {
  return db.BarType.findAll({
    include: [
      {
        association: 'typeSections',
        attributes: ['id', 'section_id', 'response_role_id', 'sort_order'],
        include: [
          { association: 'section', attributes: ['id', 'name', 'is_active'] },
          { association: 'responseRole', attributes: ['id', 'code', 'name'] },
        ],
        required: false,
      },
    ],
    order: [
      ['id', 'ASC'],
      [{ model: db.BarTypeSection, as: 'typeSections' }, 'sort_order', 'ASC'],
    ],
  });
};

export const findBarTypeById = async (id, transaction) => {
  return db.BarType.findByPk(id, {
    ...(transaction ? { transaction, lock: transaction.LOCK.UPDATE } : {}),
  });
};

export const findBarTypeByCode = async (code, excludeId, transaction) => {
  return db.BarType.findOne({
    where: { code, ...(excludeId ? { id: { [Op.ne]: excludeId } } : {}) },
    transaction,
  });
};

export const createBarType = async (data, transaction) => {
  return db.BarType.create(data, { transaction });
};

export const updateBarType = async (item, data, transaction) => {
  return item.update(data, { transaction });
};

export const deleteBarType = async (item, transaction) => {
  return item.destroy({ transaction });
};

export const countBarTypeSections = async (typeId, transaction) => {
  return db.BarTypeSection.count({ where: { type_id: typeId }, transaction });
};
