import { Op } from 'sequelize';

import db from '#database/models/index';

export const findUserRoles = (userId, transaction) =>
  db.BarUserRole.findAll({
    where: { user_id: userId },
    include: [{ association: 'role', attributes: ['id', 'code'], required: true }],
    transaction,
  });
export const findRecord = (id, transaction) =>
  db.BarRecord.findByPk(id, {
    ...(transaction
      ? { transaction, lock: transaction.LOCK.UPDATE }
      : {
          include: [
            { association: 'type', attributes: ['id', 'code', 'name'] },
            { association: 'location', attributes: ['id', 'code', 'name'] },
            { association: 'auditor', attributes: ['id', 'name', 'position'], include: [{ association: 'defaultLocation', attributes: ['id', 'name'] }] },
          ],
        }),
  });
export const findRecordSections = (recordId, transaction) =>
  db.BarRecordSection.findAll({
    where: { record_id: recordId },
    include: [
      { association: 'section', attributes: ['id', 'name'] },
      { association: 'responseRole', attributes: ['id', 'code', 'name'] },
    ],
    order: [['sort_order', 'ASC']],
    transaction,
  });
export const findRecordResponses = (recordId, transaction) =>
  db.BarRecordResponse.findAll({
    where: { record_id: recordId },
    include: [{ association: 'user', attributes: ['id', 'name', 'position'], include: [{ association: 'defaultLocation', attributes: ['id', 'name'] }] }],
    transaction,
  });
export const findRecordReview = (recordId, transaction) =>
  db.BarRecordReview.findOne({
    where: { record_id: recordId },
    include: [{ association: 'reviewer', attributes: ['id', 'name', 'position'], include: [{ association: 'defaultLocation', attributes: ['id', 'name'] }] }],
    transaction,
  });
export const findActiveType = (id, transaction) =>
  db.BarType.findOne({ where: { id, is_active: true }, transaction });
export const findActiveTypes = () =>
  db.BarType.findAll({
    where: { is_active: true },
    attributes: ['id', 'code', 'name'],
    order: [['name', 'ASC']],
  });
export const findTypeSections = (typeId, transaction) =>
  db.BarTypeSection.findAll({
    where: { type_id: typeId },
    include: [{ association: 'section', where: { is_active: true }, required: true }],
    order: [['sort_order', 'ASC']],
    transaction,
  });
export const findLocation = (id, transaction) => db.Location.findByPk(id, { transaction });
export const createRecord = (data, transaction) =>
  db.BarRecord.create(data, { transaction });
export const createRecordSections = (data, transaction) =>
  db.BarRecordSection.bulkCreate(data, { transaction });
export const findResponse = (recordId, userId, transaction) =>
  db.BarRecordResponse.findOne({
    where: { record_id: recordId, user_id: userId, submitted_at: null },
    transaction,
  });
export const createResponse = (data, transaction) =>
  db.BarRecordResponse.create(data, { transaction });
export const createReview = (data, transaction) =>
  db.BarRecordReview.create(data, { transaction });
export const listRecords = (where, include = []) =>
  db.BarRecord.findAll({
    where,
    attributes: { exclude: ['auditor_signature_url'] },
    include: [
      { association: 'type', attributes: ['id', 'code', 'name'] },
      { association: 'location', attributes: ['id', 'code', 'name'] },
      ...include,
    ],
    order: [
      ['created_at', 'DESC'],
      ['id', 'DESC'],
    ],
  });
export const findRoleViews = (roleIds, transaction) => db.BarRoleViewRole.findAll({
  where: { role_id: { [Op.in]: roleIds } }, raw: true, transaction,
});

export const findResponseRoleIds = async (roleIds) => {
  const rows = await Promise.all([
    db.BarTypeSection.findAll({ where: { response_role_id: { [Op.in]: roleIds } }, attributes: ['response_role_id'], group: ['response_role_id'], raw: true }),
    db.BarRecordSection.findAll({ where: { response_role_id: { [Op.in]: roleIds } }, attributes: ['response_role_id'], group: ['response_role_id'], raw: true }),
  ]);
  return new Set(rows.flat().map((row) => row.response_role_id));
};

export const findScopedRecords = (scopes, { status, locationId, pending = false } = {}) => {
  if (!scopes.length) return [];
  const conditions = scopes.map(({ roleId, area }) => ({
    '$sections.response_role_id$': roleId,
    ...(area !== 'all' && { location_area: area }),
    ...(pending && { '$sections.response_id$': null }),
  }));
  return db.BarRecord.findAll({
    attributes: { exclude: ['auditor_signature_url'] },
    where: {
      status: status ?? { [Op.ne]: 'DRAFT' },
      ...(locationId && { location_id: locationId }),
      [Op.or]: conditions,
    },
    include: [
      { association: 'type', attributes: ['id', 'code', 'name'] },
      { association: 'location', attributes: ['id', 'code', 'name'] },
      { association: 'sections', attributes: [], required: true },
    ],
    subQuery: false,
    order: [['created_at', 'DESC'], ['id', 'DESC']],
  });
};

export const findEligibleMembers = (roleIds, area, transaction) => db.BarUserRole.findAll({
  where: { bar_role_id: { [Op.in]: roleIds }, area: { [Op.in]: ['all', area] } },
  include: [{ association: 'user', attributes: [], where: { is_active: true }, required: true }],
  attributes: ['bar_role_id'], transaction,
});
