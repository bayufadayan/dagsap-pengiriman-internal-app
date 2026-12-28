import { Op } from 'sequelize';

import db from '#database/models/index';

export const lockTypeSectionMappings = (where, transaction) =>
  db.BarTypeSection.findAll({ where, transaction, lock: transaction.LOCK.UPDATE });

export const findTypeSectionsByTypeId = async (typeId, transaction) => {
  return db.BarTypeSection.findAll({
    where: { type_id: typeId },
    include: [
      { association: 'section', attributes: ['id', 'name', 'is_active'] },
      { association: 'responseRole', attributes: ['id', 'code', 'name'] },
    ],
    order: [
      ['sort_order', 'ASC'],
      ['id', 'ASC'],
    ],
    transaction,
  });
};

export const findTypeSectionsBySectionId = async (sectionId, transaction) => {
  return db.BarTypeSection.findAll({
    where: { section_id: sectionId },
    include: [
      { association: 'type', attributes: ['id', 'code', 'name', 'is_active'] },
      { association: 'responseRole', attributes: ['id', 'code', 'name'] },
    ],
    order: [
      [{ model: db.BarType, as: 'type' }, 'name', 'ASC'],
      ['sort_order', 'ASC'],
    ],
    transaction,
  });
};

export const findBarTypeById = async (id, transaction) =>
  db.BarType.findByPk(id, { transaction });
export const findBarSectionById = async (id, transaction) =>
  db.BarSection.findByPk(id, { transaction });

export const findSectionsByIds = async (ids, transaction) => {
  return db.BarSection.findAll({
    attributes: ['id'],
    where: { id: { [Op.in]: ids } },
    transaction,
  });
};

export const findTypesByIds = async (ids, transaction) => {
  return db.BarType.findAll({
    attributes: ['id'],
    where: { id: { [Op.in]: ids } },
    transaction,
  });
};

export const findOtherTypeSectionSortOrders = async (typeIds, sectionId, transaction) => {
  return db.BarTypeSection.findAll({
    attributes: ['type_id', 'sort_order'],
    where: {
      type_id: { [Op.in]: typeIds },
      section_id: { [Op.ne]: sectionId },
    },
    transaction,
  });
};

export const findRolesByIds = async (ids, transaction) => {
  return db.BarRole.findAll({
    attributes: ['id'],
    where: { id: { [Op.in]: ids } },
    transaction,
  });
};

export const deleteTypeSections = async (typeId, transaction) => {
  return db.BarTypeSection.destroy({ where: { type_id: typeId }, transaction });
};

export const createTypeSections = async (typeId, sections, transaction) => {
  if (sections.length === 0) return [];
  return db.BarTypeSection.bulkCreate(
    sections.map((item) => ({ ...item, type_id: typeId })),
    { transaction }
  );
};

export const deleteSectionTypes = async (sectionId, transaction) => {
  return db.BarTypeSection.destroy({ where: { section_id: sectionId }, transaction });
};

export const createSectionTypes = async (sectionId, types, transaction) => {
  if (types.length === 0) return [];
  return db.BarTypeSection.bulkCreate(
    types.map(({ type_id, response_role_id, sort_order }) => ({
      type_id,
      section_id: sectionId,
      response_role_id,
      sort_order,
    })),
    { transaction }
  );
};
