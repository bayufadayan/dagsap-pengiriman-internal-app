import sequelize from '#config/db.config';
import { AppError } from '#shared/errors/app.error';

import * as repository from './bar-role.repository.js';

const systemCodes = ['auditor', 'pic_auditor'];

export const getRoleSettings = async (id) => {
  const role = await repository.findBarRoleById(id);
  if (!role) throw new AppError('Role BAR tidak ditemukan', 404);
  return { role, ...(await repository.findRoleSettings(id)) };
};

export const saveRoleSettings = (id, data) =>
  sequelize.transaction(async (transaction) => {
    let role = id ? await repository.findBarRoleById(id, transaction) : null;
    if (id && !role) throw new AppError('Role BAR tidak ditemukan', 404);
    if (role && systemCodes.includes(role.code) && data.code !== role.code)
      throw new AppError('Kode role sistem tidak dapat diubah', 409);
    if (await repository.findBarRoleByCode(data.code, id, transaction))
      throw new AppError('Code role BAR sudah digunakan', 409);
    if (id && data.visible_role_ids.includes(id))
      throw new AppError('Role tidak dapat memantau dirinya sendiri', 400);
    const [visibleRoles, sections] = await Promise.all([
      repository.findRolesByIds(data.visible_role_ids, transaction),
      repository.lockRoleSections(id, data.section_ids, transaction),
    ]);
    if (visibleRoles.length !== data.visible_role_ids.length)
      throw new AppError('Role pantauan tidak ditemukan', 400);
    const selected = sections.filter((item) => data.section_ids.includes(item.id));
    if (selected.length !== data.section_ids.length)
      throw new AppError('Konfigurasi section berubah. Muat ulang pengaturan.', 409);
    if (selected.some((item) => item.response_role_id && item.response_role_id !== id))
      throw new AppError('Section sudah ditangani role lain. Lepaskan dari role tersebut dahulu.', 409);
    const current = id ? await repository.findRoleSettings(id, transaction) : { members: [] };
    const existingUsers = new Set(current.members.map((item) => item.user_id));
    const newUsers = data.members.filter((item) => !existingUsers.has(item.user_id)).map((item) => item.user_id);
    if (newUsers.length && (await repository.findActiveUsersByIds(newUsers, transaction)).length !== newUsers.length)
      throw new AppError('User baru harus terdaftar dan aktif', 400);
    role = role
      ? await repository.updateBarRole(role, { code: data.code, name: data.name }, transaction)
      : await repository.createBarRole({ code: data.code, name: data.name }, transaction);
    for (const section of sections) {
      const nextRole = data.section_ids.includes(section.id) ? role.id : null;
      if (section.response_role_id !== nextRole) await section.update({ response_role_id: nextRole }, { transaction });
    }
    await repository.replaceRoleViews(role.id, data.visible_role_ids, transaction);
    await repository.saveRoleMembers(role.id, data.members, transaction);
    return { role, ...(await repository.findRoleSettings(role.id, transaction)) };
  });

export const listBarRoles = async () => {
  const items = await repository.findAllBarRoles();
  return items.map((item) => ({
    id: item.id,
    code: item.code,
    name: item.name,
    user_count: item.userRoles.length,
  }));
};

export const getBarRoleUsers = async (id) => {
  const role = await repository.findBarRoleById(id);
  if (!role) throw new AppError('Role BAR tidak ditemukan', 404);
  const links = await repository.findBarRoleUsers(id);
  return {
    role: { id: role.id, code: role.code, name: role.name },
    users: links.map((link) => link.user),
  };
};

export const getBarRole = async (id) => {
  const role = await repository.findBarRoleById(id);
  if (!role) throw new AppError('Role BAR tidak ditemukan', 404);
  return role;
};

export const createBarRole = async (data) => {
  if (await repository.findBarRoleByCode(data.code)) {
    throw new AppError('Code role BAR sudah digunakan', 409);
  }
  return repository.createBarRole(data);
};

export const patchBarRole = async (id, data) => {
  const role = await repository.findBarRoleById(id);
  if (!role) throw new AppError('Role BAR tidak ditemukan', 404);
  if (systemCodes.includes(role.code) && data.code && data.code !== role.code)
    throw new AppError('Kode role sistem tidak dapat diubah', 409);
  if (data.code && (await repository.findBarRoleByCode(data.code, id))) {
    throw new AppError('Code role BAR sudah digunakan', 409);
  }
  return repository.updateBarRole(role, data);
};

export const deleteBarRole = (id) =>
  sequelize.transaction(async (transaction) => {
    const role = await repository.findBarRoleById(id, transaction);
    if (!role) throw new AppError('Role BAR tidak ditemukan', 404);
    const [users, typeSections] = await Promise.all([
      repository.findBarRoleUsers(id, transaction),
      role.getTypeSections({ transaction }),
    ]);
    if (systemCodes.includes(role.code) || users.length || typeSections.length ||
      await repository.findRoleViewReferences(id, transaction) ||
      await repository.countRecordRoleReferences(id, transaction)) {
      throw new AppError('Role BAR masih digunakan', 409);
    }
    await repository.deleteBarRole(role, transaction);
  });

export const replaceBarRoleUsers = (id, userIds) =>
  sequelize.transaction(async (transaction) => {
    const role = await repository.findBarRoleById(id, transaction);
    if (!role) throw new AppError('Role BAR tidak ditemukan', 404);
    const users = await repository.findActiveUsersByIds(userIds, transaction);
    if (users.length !== userIds.length) {
      throw new AppError('Satu atau lebih user tidak ditemukan atau tidak aktif', 400);
    }

    const current = await repository.findBarRoleUserLinks(id, transaction);
    const currentIds = current.map((item) => item.user_id);
    const removeIds = currentIds.filter((userId) => !userIds.includes(userId));
    const addIds = userIds.filter((userId) => !currentIds.includes(userId));
    if (removeIds.length) await repository.deleteBarRoleUsers(id, removeIds, transaction);
    await repository.createBarRoleUsers(id, addIds, transaction);

    return {
      role: { id: role.id, code: role.code, name: role.name },
      users: (await repository.findBarRoleUsers(id, transaction)).map((item) => item.user),
    };
  });
