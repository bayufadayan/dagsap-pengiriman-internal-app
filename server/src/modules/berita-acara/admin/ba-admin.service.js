import sequelize from '#config/db.config';
import { recordAdminAction } from '#modules/admin/admin-audit.service';
import { AppError } from '#shared/errors/app.error';

import * as repository from './ba-admin.repository.js';

const sameId = (left, right) => String(left) === String(right);
const plain = (item) => typeof item.toJSON === 'function' ? item.toJSON() : item;

function requireItem(item, label) {
  if (!item) throw new AppError(`${label} tidak ditemukan`, 404);
  return item;
}

async function audit(actor, action, entityType, item, beforeData, transaction, afterData) {
  await recordAdminAction({
    actorUserId: actor.id,
    action: `berita_acara.${action}`,
    entityType,
    entityId: item.id,
    beforeData,
    afterData: action.endsWith('.delete') ? null : (afterData ?? plain(item)),
    transaction,
  });
}

async function flowDetail(item, transaction) {
  const steps = await repository.flow.steps(item.id, transaction);
  return { ...plain(item), steps: steps.map(plain) };
}

async function mappingDetail(item, transaction) {
  const steps = await repository.mapping.steps(item.id, transaction);
  return { ...plain(item), steps: steps.map(plain) };
}

async function validateMappingSteps(flowId, items, transaction) {
  const flowSteps = await repository.flow.steps(flowId, transaction);
  if (flowSteps.length === 0 || flowSteps.length !== items.length) {
    throw new AppError('Semua step flow harus memiliki satu PIC', 400);
  }

  const assigned = new Set();
  for (const item of items) {
    const step = flowSteps.find((entry) => sameId(entry.id, item.ba_approval_flow_step_id));
    if (!step || assigned.has(String(step.id))) {
      throw new AppError('Step mapping tidak sesuai dengan flow', 400);
    }
    assigned.add(String(step.id));
    const user = await repository.user.find(item.user_id, transaction);
    if (!user || !user.is_active) throw new AppError('PIC tidak ditemukan atau tidak aktif', 400);
    if (!await repository.userRole.findForUser(item.user_id, step.role, transaction)) {
      throw new AppError('Role PIC tidak sesuai dengan step flow', 400);
    }
  }
}

export const listUserRoles = () => repository.userRole.list();

export const createUserRole = (actor, data) => sequelize.transaction(async (transaction) => {
  const user = await repository.user.find(data.user_id, transaction);
  if (!user || !user.is_active) throw new AppError('User tidak ditemukan atau tidak aktif', 400);
  if (await repository.userRole.findForUser(data.user_id, data.role, transaction)) {
    throw new AppError('Role BA sudah dimiliki user', 409);
  }
  const item = await repository.userRole.create(data, transaction);
  await audit(actor, 'user_role.create', 'ba_user_role', item, null, transaction);
  return item;
});

export const deleteUserRole = (actor, id) => sequelize.transaction(async (transaction) => {
  const existing = requireItem(await repository.userRole.find(id), 'Role BA');
  await repository.user.find(existing.user_id, transaction);
  const item = requireItem(await repository.userRole.find(id, transaction), 'Role BA');
  if (await repository.userRole.hasAssignments(item.user_id, item.role, transaction)) {
    throw new AppError('Role masih digunakan dalam mapping PIC', 409);
  }
  const before = plain(item);
  await repository.userRole.remove(item, transaction);
  await audit(actor, 'user_role.delete', 'ba_user_role', item, before, transaction);
});

export const replaceUserRoles = (actor, userId, roles, expectedRoles) => sequelize.transaction(async (transaction) => {
  const user = requireItem(await repository.user.find(userId, transaction), 'User');
  const current = await repository.userRole.listForUser(userId, transaction);
  if (current.length !== expectedRoles.length || current.some((item) => !expectedRoles.includes(item.role))) {
    throw new AppError('Role pengguna telah berubah. Muat ulang dan coba lagi', 409);
  }
  const removed = current.filter((item) => !roles.includes(item.role));
  const added = roles.filter((role) => !current.some((item) => item.role === role));

  if (added.length > 0 && !user.is_active) throw new AppError('User tidak aktif', 400);
  for (const item of removed) {
    if (await repository.userRole.hasAssignments(userId, item.role, transaction)) {
      throw new AppError('Role masih digunakan dalam mapping PIC', 409);
    }
  }

  for (const item of removed) {
    const before = plain(item);
    await repository.userRole.remove(item, transaction);
    await audit(actor, 'user_role.delete', 'ba_user_role', item, before, transaction);
  }
  for (const role of added) {
    const item = await repository.userRole.create({ user_id: userId, role }, transaction);
    await audit(actor, 'user_role.create', 'ba_user_role', item, null, transaction);
  }

  return repository.userRole.listForUser(userId, transaction);
});

export const listTypes = () => repository.type.list();
export const getType = async (id) => requireItem(await repository.type.find(id), 'Type BA');

export const createType = (actor, data) => sequelize.transaction(async (transaction) => {
  const item = await repository.type.create(data, transaction);
  await audit(actor, 'type.create', 'ba_type', item, null, transaction);
  return item;
});

export const patchType = (actor, id, data) => sequelize.transaction(async (transaction) => {
  const item = requireItem(await repository.type.find(id, transaction), 'Type BA');
  const before = plain(item);
  await repository.type.update(item, data, transaction);
  await audit(actor, 'type.update', 'ba_type', item, before, transaction);
  return item;
});

export const listFlows = (typeId) => repository.flow.list(typeId);
export const getFlow = async (id) => flowDetail(requireItem(await repository.flow.find(id), 'Flow BA'));

export const createFlow = (actor, data) => sequelize.transaction(async (transaction) => {
  requireItem(await repository.type.find(data.ba_type_id, transaction), 'Type BA');
  const item = await repository.flow.create({ ba_type_id: data.ba_type_id, name: data.name }, transaction);
  await repository.flow.createSteps(item.id, data.steps, transaction);
  const detail = await flowDetail(item, transaction);
  await audit(actor, 'flow.create', 'ba_approval_flow', item, null, transaction, detail);
  return detail;
});

export const patchFlow = (actor, id, data) => sequelize.transaction(async (transaction) => {
  const existing = requireItem(await repository.flow.find(id), 'Flow BA');
  requireItem(await repository.type.find(existing.ba_type_id, transaction), 'Type BA');
  const item = requireItem(await repository.flow.find(id, transaction), 'Flow BA');
  if (item.is_default && data.status && data.status !== 'active') {
    throw new AppError('Flow default tidak dapat dinonaktifkan', 409);
  }
  if (data.steps && (await repository.flow.countMappings(item.id, transaction) || await repository.flow.countRecords(item.id, transaction))) {
    throw new AppError('Step flow sudah digunakan; buat flow baru', 409);
  }
  const before = await flowDetail(item, transaction);
  const { steps, ...updates } = data;
  await repository.flow.update(item, updates, transaction);
  if (steps) {
    await repository.flow.removeSteps(item.id, transaction);
    await repository.flow.createSteps(item.id, steps, transaction);
  }
  const detail = await flowDetail(item, transaction);
  await audit(actor, 'flow.update', 'ba_approval_flow', item, before, transaction, detail);
  return detail;
});

export const setDefaultFlow = (actor, id) => sequelize.transaction(async (transaction) => {
  const existing = requireItem(await repository.flow.find(id), 'Flow BA');
  requireItem(await repository.type.find(existing.ba_type_id, transaction), 'Type BA');
  const item = requireItem(await repository.flow.find(id, transaction), 'Flow BA');
  const defaultMapping = await repository.mapping.findDefault(item.id, transaction);
  if (!defaultMapping || defaultMapping.status !== 'active') {
    throw new AppError('Flow harus memiliki mapping default yang aktif', 400);
  }
  await validateMappingSteps(item.id, await repository.mapping.steps(defaultMapping.id, transaction), transaction);
  const before = plain(item);
  await repository.flow.clearDefault(item.ba_type_id, item.id, transaction);
  await repository.flow.update(item, { is_default: true, status: 'active' }, transaction);
  await audit(actor, 'flow.set_default', 'ba_approval_flow', item, before, transaction);
  return flowDetail(item, transaction);
});

export const listMappings = (flowId) => repository.mapping.list(flowId);
export const getMapping = async (id) => mappingDetail(requireItem(await repository.mapping.find(id), 'Mapping PIC'));

export const createMapping = (actor, data) => sequelize.transaction(async (transaction) => {
  const flow = requireItem(await repository.flow.find(data.ba_approval_flow_id, transaction), 'Flow BA');
  await validateMappingSteps(flow.id, data.steps, transaction);
  const latest = await repository.mapping.latest(flow.id, transaction);
  const version = latest ? Number(latest.version) + 1 : 1;
  if (version > 2147483647) throw new AppError('Nomor versi mapping sudah mencapai batas', 409);
  const item = await repository.mapping.create({ ba_approval_flow_id: flow.id, name: data.name, version }, transaction);
  await repository.mapping.createSteps(item.id, data.steps, transaction);
  const detail = await mappingDetail(item, transaction);
  await audit(actor, 'mapping.create', 'ba_pic_mapping', item, null, transaction, detail);
  return detail;
});

export const patchMapping = (actor, id, data) => sequelize.transaction(async (transaction) => {
  const existing = requireItem(await repository.mapping.find(id), 'Mapping PIC');
  requireItem(await repository.flow.find(existing.ba_approval_flow_id, transaction), 'Flow BA');
  const item = requireItem(await repository.mapping.find(id, transaction), 'Mapping PIC');
  if (item.is_default && data.status && data.status !== 'active') {
    throw new AppError('Mapping default tidak dapat dinonaktifkan', 409);
  }
  if (data.steps && await repository.mapping.countRecords(item.id, transaction)) {
    throw new AppError('Mapping sudah digunakan; buat mapping baru', 409);
  }
  if (data.steps) await validateMappingSteps(item.ba_approval_flow_id, data.steps, transaction);
  const before = await mappingDetail(item, transaction);
  const { steps, ...updates } = data;
  await repository.mapping.update(item, updates, transaction);
  if (steps) {
    await repository.mapping.removeSteps(item.id, transaction);
    await repository.mapping.createSteps(item.id, steps, transaction);
  }
  const detail = await mappingDetail(item, transaction);
  await audit(actor, 'mapping.update', 'ba_pic_mapping', item, before, transaction, detail);
  return detail;
});

export const setDefaultMapping = (actor, id) => sequelize.transaction(async (transaction) => {
  const existing = requireItem(await repository.mapping.find(id), 'Mapping PIC');
  const flow = requireItem(await repository.flow.find(existing.ba_approval_flow_id, transaction), 'Flow BA');
  const item = requireItem(await repository.mapping.find(id, transaction), 'Mapping PIC');
  await validateMappingSteps(flow.id, await repository.mapping.steps(item.id, transaction), transaction);
  const before = plain(item);
  await repository.mapping.clearDefault(flow.id, item.id, transaction);
  await repository.mapping.update(item, { is_default: true, status: 'active' }, transaction);
  await audit(actor, 'mapping.set_default', 'ba_pic_mapping', item, before, transaction);
  return mappingDetail(item, transaction);
});
