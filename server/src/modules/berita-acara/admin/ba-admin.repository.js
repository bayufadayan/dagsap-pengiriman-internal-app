import { Op } from 'sequelize';

import db from '#database/models/index';

const locked = (transaction) => transaction ? { transaction, lock: transaction.LOCK.UPDATE } : {};

export const user = {
  find: (id, transaction) => db.User.findByPk(id, locked(transaction)),
};

export const userRole = {
  list: () => db.BaUserRole.findAll({
    include: [{ association: 'user', attributes: ['id', 'name', 'employee_id', 'is_active'] }],
    order: [['id', 'ASC']],
  }),
  find: (id, transaction) => db.BaUserRole.findByPk(id, locked(transaction)),
  findForUser: (userId, role, transaction) => db.BaUserRole.findOne({ where: { user_id: userId, role }, ...locked(transaction) }),
  listForUser: (userId, transaction) => db.BaUserRole.findAll({ where: { user_id: userId }, ...locked(transaction) }),
  hasAssignments: (userId, role, transaction) => db.BaPicMappingStep.findOne({
    where: { user_id: userId },
    include: [{ association: 'flowStep', where: { role }, required: true }],
    transaction,
  }),
  create: (data, transaction) => db.BaUserRole.create(data, { transaction }),
  remove: (item, transaction) => item.destroy({ transaction }),
};

export const type = {
  list: () => db.BaType.findAll({ order: [['id', 'ASC']] }),
  find: (id, transaction) => db.BaType.findByPk(id, locked(transaction)),
  create: (data, transaction) => db.BaType.create(data, { transaction }),
  update: (item, data, transaction) => item.update(data, { transaction }),
};

export const flow = {
  list: (typeId) => db.BaApprovalFlow.findAll({ where: typeId ? { ba_type_id: typeId } : {}, order: [['id', 'ASC']] }),
  find: (id, transaction) => db.BaApprovalFlow.findByPk(id, locked(transaction)),
  create: (data, transaction) => db.BaApprovalFlow.create(data, { transaction }),
  update: (item, data, transaction) => item.update(data, { transaction }),
  clearDefault: (typeId, exceptId, transaction) => db.BaApprovalFlow.update({ is_default: false }, { where: { ba_type_id: typeId, is_default: true, id: { [Op.ne]: exceptId } }, transaction }),
  steps: (id, transaction) => db.BaApprovalFlowStep.findAll({ where: { ba_approval_flow_id: id }, order: [['sequence', 'ASC']], transaction }),
  createSteps: (flowId, items, transaction) => db.BaApprovalFlowStep.bulkCreate(items.map((item) => ({ ...item, ba_approval_flow_id: flowId })), { transaction }),
  removeSteps: (flowId, transaction) => db.BaApprovalFlowStep.destroy({ where: { ba_approval_flow_id: flowId }, transaction }),
  countMappings: (flowId, transaction) => db.BaPicMapping.count({ where: { ba_approval_flow_id: flowId }, transaction }),
  countRecords: (flowId, transaction) => db.BaRecord.count({ where: { ba_approval_flow_id: flowId }, transaction }),
};

export const mapping = {
  list: (flowId) => db.BaPicMapping.findAll({ where: flowId ? { ba_approval_flow_id: flowId } : {}, order: [['id', 'ASC']] }),
  find: (id, transaction) => db.BaPicMapping.findByPk(id, locked(transaction)),
  findDefault: (flowId, transaction) => db.BaPicMapping.findOne({ where: { ba_approval_flow_id: flowId, is_default: true }, transaction }),
  latest: (flowId, transaction) => db.BaPicMapping.findOne({ where: { ba_approval_flow_id: flowId }, order: [['version', 'DESC']], transaction }),
  create: (data, transaction) => db.BaPicMapping.create(data, { transaction }),
  update: (item, data, transaction) => item.update(data, { transaction }),
  clearDefault: (flowId, exceptId, transaction) => db.BaPicMapping.update({ is_default: false }, { where: { ba_approval_flow_id: flowId, is_default: true, id: { [Op.ne]: exceptId } }, transaction }),
  steps: (id, transaction) => db.BaPicMappingStep.findAll({ where: { ba_pic_mapping_id: id }, transaction }),
  createSteps: (mappingId, items, transaction) => db.BaPicMappingStep.bulkCreate(items.map((item) => ({ ...item, ba_pic_mapping_id: mappingId })), { transaction }),
  removeSteps: (mappingId, transaction) => db.BaPicMappingStep.destroy({ where: { ba_pic_mapping_id: mappingId }, transaction }),
  countRecords: (mappingId, transaction) => db.BaRecord.count({ where: { ba_pic_mapping_id: mappingId }, transaction }),
};
