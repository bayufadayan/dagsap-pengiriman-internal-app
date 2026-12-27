import db from '#database/models/index';

export const findBaApprovalById = (id, transaction) =>
  db.BaApproval.findByPk(id, {
    ...(transaction ? { transaction, lock: transaction.LOCK.UPDATE } : {}),
  });

export const findBaApprovalsByRecord = (recordId, transaction) =>
  db.BaApproval.findAll({
    where: { ba_record_id: recordId },
    include: [{ association: 'flowStep', attributes: ['id', 'sequence', 'role'] }],
    order: [[{ model: db.BaApprovalFlowStep, as: 'flowStep' }, 'sequence', 'ASC']],
    transaction,
  });

export const findBaPicAssignment = (mappingId, stepId, userId, transaction) =>
  db.BaPicMappingStep.findOne({
    where: {
      ba_pic_mapping_id: mappingId,
      ba_approval_flow_step_id: stepId,
      user_id: userId,
    },
    transaction,
  });

export const updateBaApproval = (item, values, transaction) =>
  item.update(values, { transaction });

export const updateBaRecord = (item, values, transaction) =>
  item.update(values, { transaction });
