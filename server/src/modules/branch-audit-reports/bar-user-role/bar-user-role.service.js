import sequelize from '#config/db.config';
import { AppError } from '#shared/errors/app.error';

import * as repository from './bar-user-role.repository.js';

export const listBarUserRoles = async () => {
  const items = await repository.findAllBarUserRoles();
  const users = new Map();
  for (const item of items) {
    const user = users.get(item.user_id) || {
      id: item.user.id,
      employee_id: item.user.employee_id,
      name: item.user.name,
      is_active: item.user.is_active,
      roles: [],
    };
    user.roles.push(item.role);
    users.set(item.user_id, user);
  }
  return [...users.values()];
};

export const replaceBarUserRoles = (userId, roleIds) =>
  sequelize.transaction(async (transaction) => {
    const user = await repository.findUserById(userId, transaction);
    if (!user) throw new AppError('User tidak ditemukan', 404);
    const roles = await repository.findBarRolesByIds(roleIds, transaction);
    if (roles.length !== roleIds.length) {
      throw new AppError('Satu atau lebih role BAR tidak ditemukan', 400);
    }
    const current = await repository.findBarUserRolesByUserId(userId, transaction);
    const currentIds = current.map((item) => item.bar_role_id);
    const removeIds = currentIds.filter((roleId) => !roleIds.includes(roleId));
    const addIds = roleIds.filter((roleId) => !currentIds.includes(roleId));
    if (addIds.length && !user.is_active) throw new AppError('User tidak aktif', 400);
    if (removeIds.length) {
      await repository.deleteBarUserRoles(userId, removeIds, transaction);
    }
    await repository.createBarUserRoles(userId, addIds, transaction);
    return { user_id: userId, bar_role_ids: roleIds };
  });
