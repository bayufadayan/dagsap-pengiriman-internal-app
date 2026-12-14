import { AppError } from '#shared/errors/app.error';

import * as flowRepository from '../ba-approval-flow/ba-approval-flow.repository.js';
import * as mappingRepository from '../ba-pic-mapping/ba-pic-mapping.repository.js';
import { validateBaMappingSteps } from '../ba-pic-mapping/ba-pic-mapping.service.js';
import * as typeRepository from '../ba-type/ba-type.repository.js';
import * as userRoleRepository from '../ba-user-role/ba-user-role.repository.js';
import * as repository from './ba-record.repository.js';

export const getBaTypeReadiness = async (typeId) => {
  const flow = await flowRepository.findDefaultBaApprovalFlowByTypeId(typeId);
  if (!flow || flow.status !== 'active') {
    return { is_ready: false, reason: 'Flow default belum aktif atau belum tersedia.' };
  }
  const mapping = await mappingRepository.findDefaultBaPicMappingByFlowId(flow.id);
  if (!mapping || mapping.status !== 'active') {
    return {
      is_ready: false,
      reason: 'Mapping PIC default belum aktif atau belum tersedia.',
    };
  }
  const steps = await mappingRepository.findBaPicMappingSteps(mapping.id);
  try {
    await validateBaMappingSteps(flow.id, steps);
  } catch (error) {
    if (error instanceof AppError && error.statusCode === 400) {
      return {
        is_ready: false,
        reason: 'Mapping PIC default belum lengkap atau tidak valid.',
      };
    }
    throw error;
  }
  return { is_ready: true, reason: null };
};

export const listAvailableBaTypes = async (userId) => {
  const roles = await userRoleRepository.findByUserId(userId);
  if (!roles.some((item) => item.role === 'creator')) {
    throw new AppError('Akses Berita Acara ditolak', 403);
  }
  const types = await typeRepository.findActiveBaTypes();
  return Promise.all(
    types.map(async (type) => ({
      id: type.id,
      code: type.code,
      name: type.name,
      ...(await getBaTypeReadiness(type.id)),
    }))
  );
};

export const getAvailableBaType = async (userId, typeId) => {
  const roles = await userRoleRepository.findByUserId(userId);
  if (!roles.some((item) => item.role === 'creator')) {
    throw new AppError('Akses Berita Acara ditolak', 403);
  }
  const type = await typeRepository.findActiveBaTypeById(typeId);
  if (!type) throw new AppError('Type BA tidak ditemukan atau tidak aktif', 404);
  return {
    id: type.id,
    code: type.code,
    name: type.name,
    template_url: type.template_url,
    fields: type.fields,
    ...(await getBaTypeReadiness(type.id)),
  };
};

export const listMyBaRecords = async (userId, view) => {
  const roles = await userRoleRepository.findByUserId(userId);
  const requiredRole = view === 'verification' ? 'verificator' : 'creator';
  if (!roles.some((item) => item.role === requiredRole)) {
    throw new AppError('Akses Berita Acara ditolak', 403);
  }
  if (view === 'mine') return repository.findBaRecordsByCreator(userId);

  const approvals = await repository.findBaVerificationsByUser(userId);
  return approvals
    .filter(
      (approval) =>
        (approval.status !== 'pending' || approval.record.status === 'pending') &&
        approval.record.mapping.steps.some(
          (step) =>
            String(step.ba_approval_flow_step_id) ===
            String(approval.ba_approval_flow_step_id)
        )
    )
    .map((approval) => ({
      id: approval.id,
      status: approval.status,
      decided_at: approval.decided_at,
      step: approval.flowStep,
      record: {
        id: approval.record.id,
        ba_number: approval.record.ba_number,
        status: approval.record.status,
        created_at: approval.record.created_at,
        type: approval.record.type,
        creator: approval.record.creator,
      },
    }));
};
