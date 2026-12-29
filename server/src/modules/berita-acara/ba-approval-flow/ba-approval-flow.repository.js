import { Op } from 'sequelize';

import db from '#database/models/index';

export const findAllBaApprovalFlows = async (typeId) => {
  return db.BaApprovalFlow.findAll({
    where: typeId ? { ba_type_id: typeId } : {},
    include: [
      { association: 'steps' },
      {
        association: 'mappings',
        where: { is_default: true },
        required: false,
        attributes: ['id', 'status'],
      },
    ],
    order: [
      ['id', 'ASC'],
      [{ model: db.BaApprovalFlowStep, as: 'steps' }, 'sequence', 'ASC'],
    ],
  });
};

export const findBaApprovalFlowById = async (id, transaction) => {
  const options = transaction ? { transaction, lock: transaction.LOCK.UPDATE } : {};
  return db.BaApprovalFlow.findByPk(id, options);
};

export const findDefaultBaApprovalFlowByTypeId = async (typeId, transaction) => {
  return db.BaApprovalFlow.findOne({
    where: { ba_type_id: typeId, is_default: true },
    transaction,
  });
};

export const createBaApprovalFlow = async (data, transaction) => {
  return db.BaApprovalFlow.create(data, { transaction });
};

export const updateBaApprovalFlow = async (item, data, transaction) => {
  return item.update(data, { transaction });
};

export const clearDefaultBaApprovalFlows = async (typeId, exceptId, transaction) => {
  return db.BaApprovalFlow.update(
    { is_default: false },
    {
      where: { ba_type_id: typeId, is_default: true, id: { [Op.ne]: exceptId } },
      transaction,
    }
  );
};

export const findBaApprovalFlowSteps = async (flowId, transaction) => {
  return db.BaApprovalFlowStep.findAll({
    where: { ba_approval_flow_id: flowId },
    order: [['sequence', 'ASC']],
    transaction,
  });
};

export const createBaApprovalFlowSteps = async (flowId, items, transaction) => {
  return db.BaApprovalFlowStep.bulkCreate(
    items.map((item) => ({ ...item, ba_approval_flow_id: flowId })),
    { transaction }
  );
};

export const updateBaApprovalFlowStepPositions = (items, transaction) =>
  Promise.all(
    items.map(({ id, position }) =>
      db.BaApprovalFlowStep.update({ position }, { where: { id }, transaction })
    )
  );

export const updateBaApprovalFlowStepPermissions = (items, transaction) =>
  Promise.all(
    items.map(({ id, can_request_revision, can_reject }) =>
      db.BaApprovalFlowStep.update(
        { can_request_revision, can_reject }, { where: { id }, transaction }
      )
    )
  );

export const deleteBaApprovalFlowSteps = async (flowId, transaction) => {
  return db.BaApprovalFlowStep.destroy({
    where: { ba_approval_flow_id: flowId },
    transaction,
  });
};

export const countBaApprovalFlowMappings = async (flowId, transaction) => {
  return db.BaPicMapping.count({ where: { ba_approval_flow_id: flowId }, transaction });
};

export const countBaApprovalFlowRecords = async (flowId, transaction) => {
  return db.BaRecord.count({ where: { ba_approval_flow_id: flowId }, transaction });
};
