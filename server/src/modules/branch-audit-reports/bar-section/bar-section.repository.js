import db from '#database/models/index';

export const findAllBarSections = async () => {
  return db.BarSection.findAll({
    include: [
      {
        association: 'typeSections',
        attributes: ['id', 'type_id', 'response_role_id', 'sort_order'],
        include: [{ association: 'type', attributes: ['id', 'code', 'name'] }],
        required: false,
      },
    ],
    order: [
      ['name', 'ASC'],
      ['id', 'ASC'],
    ],
  });
};

export const findBarSectionById = async (id, transaction) => {
  return db.BarSection.findByPk(id, {
    ...(transaction ? { transaction, lock: transaction.LOCK.UPDATE } : {}),
  });
};

export const createBarSection = async (data, transaction) => {
  return db.BarSection.create(data, { transaction });
};

export const updateBarSection = async (item, data, transaction) => {
  return item.update(data, { transaction });
};

export const deleteBarSection = async (item, transaction) => {
  return item.destroy({ transaction });
};

export const countBarSectionTypeSections = async (sectionId, transaction) => {
  return db.BarTypeSection.count({ where: { section_id: sectionId }, transaction });
};
