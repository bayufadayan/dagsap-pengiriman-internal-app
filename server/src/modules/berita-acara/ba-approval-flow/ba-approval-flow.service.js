import sequelize from '#config/db.config';
import { AppError } from '#shared/errors/app.error';

import { auditBaAdminAction, requireItem, toPlain } from '../ba-admin.helper.js';
import * as mappingRepository from '../ba-pic-mapping/ba-pic-mapping.repository.js';
import { validateBaMappingSteps } from '../ba-pic-mapping/ba-pic-mapping.service.js';
import * as typeRepository from '../ba-type/ba-type.repository.js';
import * as repository from './ba-approval-flow.repository.js';

export const getBaApprovalFlowDetail = async (item, transaction) => {
  const steps = await repository.findBaApprovalFlowSteps(item.id, transaction);
  return { ...toPlain(item), steps: steps.map(toPlain) };
};

export const listBaApprovalFlows = (typeId) => repository.findAllBaApprovalFlows(typeId);

export const getBaApprovalFlow = async (id) => {
  const item = requireItem(await repository.findBaApprovalFlowById(id), 'Flow BA');
  return getBaApprovalFlowDetail(item);
};

export const createBaApprovalFlow = (actor, data) =>
  sequelize.transaction(async (transaction) => {
    requireItem(
      await typeRepository.findBaTypeById(data.ba_type_id, transaction),
      'Type BA'
    );
    const defaultFlow = await repository.findDefaultBaApprovalFlowByTypeId(
      data.ba_type_id,
      transaction
    );
    if (!defaultFlow && data.status && data.status !== 'draft') {
      throw new AppError(
        'Flow default baru harus berstatus draft sampai mapping default aktif',
        400
      );
    }
    const item = await repository.createBaApprovalFlow(
      {
        ba_type_id: data.ba_type_id,
        name: data.name,
        is_default: !defaultFlow,
        status: data.status ?? 'draft',
      },
      transaction
    );
    await repository.createBaApprovalFlowSteps(item.id, data.steps, transaction);
    const detail = await getBaApprovalFlowDetail(item, transaction);
    await auditBaAdminAction(
      actor,
      'flow.create',
      'ba_approval_flow',
      item,
      null,
      transaction,
      detail
    );
    return detail;
  });

export const patchBaApprovalFlow = (actor, id, data) =>
  sequelize.transaction(async (transaction) => {
    const existing = requireItem(await repository.findBaApprovalFlowById(id), 'Flow BA');
    requireItem(
      await typeRepository.findBaTypeById(existing.ba_type_id, transaction),
      'Type BA'
    );
    const item = requireItem(
      await repository.findBaApprovalFlowById(id, transaction),
      'Flow BA'
    );
    if (item.is_default && data.status === 'inactive') {
      throw new AppError('Flow default tidak dapat dinonaktifkan', 409);
    }
    if (item.is_default && data.status === 'active') {
      const mapping = await mappingRepository.findDefaultBaPicMappingByFlowId(
        item.id,
        transaction
      );
      if (!mapping || mapping.status !== 'active') {
        throw new AppError('Flow default memerlukan mapping default yang aktif', 400);
      }
      const mappingSteps = await mappingRepository.findBaPicMappingSteps(
        mapping.id,
        transaction
      );
      await validateBaMappingSteps(item.id, mappingSteps, transaction);
    }
    const currentSteps = data.steps
      ? await repository.findBaApprovalFlowSteps(item.id, transaction)
      : [];
    const hasMappings = data.steps
      ? await repository.countBaApprovalFlowMappings(item.id, transaction)
      : false;
    const hasRecords = data.steps
      ? await repository.countBaApprovalFlowRecords(item.id, transaction)
      : false;
    const structureChanged =
      data.steps &&
      (currentSteps.length !== data.steps.length ||
        currentSteps.some(
          (step, index) =>
            step.sequence !== data.steps[index]?.sequence ||
            step.label !== data.steps[index]?.label ||
            step.role !== data.steps[index]?.role
        ));
    const positionsChanged =
      data.steps &&
      currentSteps.some(
        (step, index) =>
          (step.position ?? '') !== (data.steps[index]?.position ?? '')
      );
    if ((hasMappings || hasRecords) && structureChanged) {
      throw new AppError('Step flow sudah digunakan; buat flow baru', 409);
    }
    if (hasRecords && positionsChanged) {
      throw new AppError('Posisi step tidak dapat diubah setelah BA dibuat', 409);
    }

    const before = await getBaApprovalFlowDetail(item, transaction);
    const { steps, ...updates } = data;
    await repository.updateBaApprovalFlow(item, updates, transaction);
    if (steps) {
      if (hasMappings || hasRecords) {
        if (positionsChanged) {
          await repository.updateBaApprovalFlowStepPositions(
            currentSteps.map((step, index) => ({ id: step.id, position: steps[index].position })),
            transaction
          );
        }
      } else {
        await repository.deleteBaApprovalFlowSteps(item.id, transaction);
        await repository.createBaApprovalFlowSteps(item.id, steps, transaction);
      }
    }
    const detail = await getBaApprovalFlowDetail(item, transaction);
    await auditBaAdminAction(
      actor,
      'flow.update',
      'ba_approval_flow',
      item,
      before,
      transaction,
      detail
    );
    return detail;
  });

export const setDefaultBaApprovalFlow = (actor, id) =>
  sequelize.transaction(async (transaction) => {
    const existing = requireItem(await repository.findBaApprovalFlowById(id), 'Flow BA');
    requireItem(
      await typeRepository.findBaTypeById(existing.ba_type_id, transaction),
      'Type BA'
    );
    const item = requireItem(
      await repository.findBaApprovalFlowById(id, transaction),
      'Flow BA'
    );
    const defaultMapping = await mappingRepository.findDefaultBaPicMappingByFlowId(
      item.id,
      transaction
    );
    if (!defaultMapping || defaultMapping.status !== 'active') {
      throw new AppError('Flow default memerlukan mapping default yang aktif', 400);
    }
    const steps = await mappingRepository.findBaPicMappingSteps(defaultMapping.id, transaction);
    await validateBaMappingSteps(item.id, steps, transaction);
    const before = toPlain(item);
    await repository.clearDefaultBaApprovalFlows(item.ba_type_id, item.id, transaction);
    await repository.updateBaApprovalFlow(item, { is_default: true, status: 'active' }, transaction);
    await auditBaAdminAction(
      actor,
      'flow.set_default',
      'ba_approval_flow',
      item,
      before,
      transaction
    );
    return getBaApprovalFlowDetail(item, transaction);
  });
