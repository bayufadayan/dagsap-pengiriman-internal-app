import { Op } from 'sequelize';

import db from '#database/models/index';

export const findAllBaPicMappings = async (flowId) => {
  return db.BaPicMapping.findAll({
    where: flowId ? { ba_approval_flow_id: flowId } : {},
    order: [['id', 'ASC']],
  });
};

export const findBaPicMappingById = async (id, transaction) => {
  const options = transaction ? { transaction, lock: transaction.LOCK.UPDATE } : {};
  return db.BaPicMapping.findByPk(id, options);
};

export const findDefaultBaPicMappingByFlowId = async (flowId, transaction) => {
  return db.BaPicMapping.findOne({
    where: { ba_approval_flow_id: flowId, is_default: true },
    transaction,
  });
};

export const findLatestBaPicMappingByFlowId = async (flowId, transaction) => {
  return db.BaPicMapping.findOne({
    where: { ba_approval_flow_id: flowId },
    order: [['version', 'DESC']],
    transaction,
  });
};

export const createBaPicMapping = async (data, transaction) => {
  return db.BaPicMapping.create(data, { transaction });
};

export const updateBaPicMapping = async (item, data, transaction) => {
  return item.update(data, { transaction });
};

export const clearDefaultBaPicMappings = async (flowId, exceptId, transaction) => {
  return db.BaPicMapping.update(
    { is_default: false },
    {
      where: { ba_approval_flow_id: flowId, is_default: true, id: { [Op.ne]: exceptId } },
      transaction,
    }
  );
};

export const findBaPicMappingSteps = async (mappingId, transaction) => {
  return db.BaPicMappingStep.findAll({
    where: { ba_pic_mapping_id: mappingId },
    transaction,
  });
};

export const findBaPicMappingStepsWithUsers = async (mappingId) => {
  return db.BaPicMappingStep.findAll({
    where: { ba_pic_mapping_id: mappingId },
    include: [{ association: 'user', attributes: ['id', 'name'] }],
  });
};

export const createBaPicMappingSteps = async (mappingId, items, transaction) => {
  return db.BaPicMappingStep.bulkCreate(
    items.map((item) => ({ ...item, ba_pic_mapping_id: mappingId })),
    { transaction }
  );
};

export const deleteBaPicMappingSteps = async (mappingId, transaction) => {
  return db.BaPicMappingStep.destroy({
    where: { ba_pic_mapping_id: mappingId },
    transaction,
  });
};

export const deleteBaPicMapping = async (item, transaction) => {
  return item.destroy({ transaction });
};

export const countBaPicMappingRecords = async (mappingId, transaction) => {
  return db.BaRecord.count({ where: { ba_pic_mapping_id: mappingId }, transaction });
};
