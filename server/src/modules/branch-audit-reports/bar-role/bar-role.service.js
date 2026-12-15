import sequelize from '#config/db.config';
import { AppError } from '#shared/errors/app.error';

import * as repository from './bar-role.repository.js';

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
    if (users.length || typeSections.length) {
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
