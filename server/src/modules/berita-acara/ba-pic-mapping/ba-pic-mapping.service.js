import sequelize from '#config/db.config';
import { AppError } from '#shared/errors/app.error';

import { auditBaAdminAction, requireItem, toPlain } from '../ba-admin.helper.js';
import * as flowRepository from '../ba-approval-flow/ba-approval-flow.repository.js';
import { validateBaFlowSteps } from '../ba-approval-flow/ba-approval-flow.rules.js';
import * as userRoleRepository from '../ba-user-role/ba-user-role.repository.js';
import * as repository from './ba-pic-mapping.repository.js';

export const getBaPicMappingDetail = async (item, transaction) => {
  const [steps, flowSteps] = await Promise.all([
    repository.findBaPicMappingSteps(item.id, transaction),
    flowRepository.findBaApprovalFlowSteps(item.ba_approval_flow_id, transaction),
  ]);
  const verifierStepIds = new Set(
    flowSteps
      .filter((step) => step.role === 'verificator')
      .map((step) => String(step.id))
  );
  return {
    ...toPlain(item),
    steps: steps
      .filter((step) => verifierStepIds.has(String(step.ba_approval_flow_step_id)))
      .map(toPlain),
  };
};

export const validateBaMappingSteps = async (flowId, items, transaction) => {
  const flowSteps = await flowRepository.findBaApprovalFlowSteps(flowId, transaction);
  const verifierSteps = flowSteps.filter((step) => step.role === 'verificator');
  if (flowSteps.length === 0) throw new AppError('Flow belum memiliki step', 400);

  const assigned = new Set();
  const verifierAssignments = [];
  for (const item of items) {
    const step = flowSteps.find(
      (entry) => String(entry.id) === String(item.ba_approval_flow_step_id)
    );
    if (!step || assigned.has(String(step.id))) {
      throw new AppError('Step mapping tidak sesuai dengan flow', 400);
    }
    assigned.add(String(step.id));
    if (step.role === 'creator') continue;

    const userId = item.user_id;
    const user = await userRoleRepository.findUserById(userId, transaction);
    if (!user || !user.is_active)
      throw new AppError('PIC tidak ditemukan atau tidak aktif', 400);
    if (
      !(await userRoleRepository.findBaUserRoleByUserIdAndRole(
        userId,
        step.role,
        transaction
      ))
    ) {
      throw new AppError('Role PIC tidak sesuai dengan step flow', 400);
    }
    verifierAssignments.push(item);
  }
  if (verifierSteps.some((step) => !assigned.has(String(step.id)))) {
    throw new AppError('Semua step verifikator harus memiliki satu PIC', 400);
  }
  return verifierAssignments;
};

export const listBaPicMappings = (flowId) => repository.findAllBaPicMappings(flowId);

export const getBaPicMapping = async (id) => {
  const item = requireItem(await repository.findBaPicMappingById(id), 'Mapping PIC');
  return getBaPicMappingDetail(item);
};

export const createBaPicMapping = (actor, data) =>
  sequelize.transaction(async (transaction) => {
    const flow = requireItem(
      await flowRepository.findBaApprovalFlowById(data.ba_approval_flow_id, transaction),
      'Flow BA'
    );
    const steps = await validateBaMappingSteps(flow.id, data.steps, transaction);
    const latest = await repository.findLatestBaPicMappingByFlowId(flow.id, transaction);
    const version = latest ? Number(latest.version) + 1 : 1;
    if (version > 2147483647)
      throw new AppError('Nomor versi mapping sudah mencapai batas', 409);
    const item = await repository.createBaPicMapping(
      { ba_approval_flow_id: flow.id, name: data.name, status: data.status ?? 'draft', version },
      transaction
    );
    await repository.createBaPicMappingSteps(item.id, steps, transaction);
    const detail = await getBaPicMappingDetail(item, transaction);
    await auditBaAdminAction(
      actor,
      'mapping.create',
      'ba_pic_mapping',
      item,
      null,
      transaction,
      detail
    );
    return detail;
  });

export const patchBaPicMapping = (actor, id, data) =>
  sequelize.transaction(async (transaction) => {
    const existing = requireItem(await repository.findBaPicMappingById(id), 'Mapping PIC');
    requireItem(
      await flowRepository.findBaApprovalFlowById(
        existing.ba_approval_flow_id,
        transaction
      ),
      'Flow BA'
    );
    const item = requireItem(
      await repository.findBaPicMappingById(id, transaction),
      'Mapping PIC'
    );
    if (item.is_default && data.status && data.status !== 'active') {
      throw new AppError('Mapping default tidak dapat dinonaktifkan', 409);
    }
    if (data.steps && (await repository.countBaPicMappingRecords(item.id, transaction))) {
      throw new AppError('Mapping sudah digunakan; buat mapping baru', 409);
    }
    const validatedSteps = data.steps
      ? await validateBaMappingSteps(item.ba_approval_flow_id, data.steps, transaction)
      : undefined;
    if (data.status === 'active' && !validatedSteps) {
      const steps = await repository.findBaPicMappingSteps(item.id, transaction);
      await validateBaMappingSteps(item.ba_approval_flow_id, steps, transaction);
    }

    const before = await getBaPicMappingDetail(item, transaction);
    const { steps, ...updates } = data;
    await repository.updateBaPicMapping(item, updates, transaction);
    if (steps) {
      await repository.deleteBaPicMappingSteps(item.id, transaction);
      await repository.createBaPicMappingSteps(item.id, validatedSteps, transaction);
    }
    const detail = await getBaPicMappingDetail(item, transaction);
    await auditBaAdminAction(
      actor,
      'mapping.update',
      'ba_pic_mapping',
      item,
      before,
      transaction,
      detail
    );
    return detail;
  });

export const setDefaultBaPicMapping = (actor, id) =>
  sequelize.transaction(async (transaction) => {
    const existing = requireItem(await repository.findBaPicMappingById(id), 'Mapping PIC');
    const flow = requireItem(
      await flowRepository.findBaApprovalFlowById(
        existing.ba_approval_flow_id,
        transaction
      ),
      'Flow BA'
    );
    const item = requireItem(
      await repository.findBaPicMappingById(id, transaction),
      'Mapping PIC'
    );
    if (item.status !== 'active') {
      throw new AppError('Mapping harus Aktif sebelum dijadikan default', 409);
    }
    const steps = await repository.findBaPicMappingSteps(item.id, transaction);
    await validateBaMappingSteps(flow.id, steps, transaction);
    const previousDefault = await repository.findDefaultBaPicMappingByFlowId(flow.id, transaction);
    if (flow.status === 'active' || (!previousDefault && flow.status === 'draft')) {
      validateBaFlowSteps(await flowRepository.findBaApprovalFlowSteps(flow.id, transaction), {
        requireVerifier: true,
      });
    }
    const before = toPlain(item);
    await repository.clearDefaultBaPicMappings(flow.id, item.id, transaction);
    await repository.updateBaPicMapping(
      item,
      { is_default: true, status: 'active' },
      transaction
    );
    if (!previousDefault && flow.status === 'draft') {
      await flowRepository.updateBaApprovalFlow(flow, { status: 'active' }, transaction);
    }
    await auditBaAdminAction(
      actor,
      'mapping.set_default',
      'ba_pic_mapping',
      item,
      before,
      transaction
    );
    return getBaPicMappingDetail(item, transaction);
  });

export const deleteBaPicMapping = (actor, id) =>
  sequelize.transaction(async (transaction) => {
    const existing = requireItem(await repository.findBaPicMappingById(id), 'Mapping PIC');
    requireItem(
      await flowRepository.findBaApprovalFlowById(existing.ba_approval_flow_id, transaction),
      'Flow BA'
    );
    const item = requireItem(
      await repository.findBaPicMappingById(id, transaction),
      'Mapping PIC'
    );
    if (item.is_default) throw new AppError('Mapping default tidak dapat dihapus', 409);
    if (await repository.countBaPicMappingRecords(item.id, transaction)) {
      throw new AppError('Mapping sudah digunakan BA dan tidak dapat dihapus', 409);
    }

    const before = await getBaPicMappingDetail(item, transaction);
    await repository.deleteBaPicMappingSteps(item.id, transaction);
    await repository.deleteBaPicMapping(item, transaction);
    await auditBaAdminAction(actor, 'mapping.delete', 'ba_pic_mapping', item, before, transaction);
  });
