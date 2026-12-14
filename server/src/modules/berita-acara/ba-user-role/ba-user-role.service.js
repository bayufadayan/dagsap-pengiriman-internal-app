import sequelize from '#config/db.config';
import { AppError } from '#shared/errors/app.error';

import { auditBaAdminAction, requireItem, toPlain } from '../ba-admin.helper.js';
import * as repository from './ba-user-role.repository.js';

export const listBaUserRoles = () => repository.findAllBaUserRoles();

export const createBaUserRole = (actor, data) =>
  sequelize.transaction(async (transaction) => {
    const user = await repository.findUserById(data.user_id, transaction);
    if (!user || !user.is_active)
      throw new AppError('User tidak ditemukan atau tidak aktif', 400);
    if (
      await repository.findBaUserRoleByUserIdAndRole(data.user_id, data.role, transaction)
    ) {
      throw new AppError('Role BA sudah dimiliki user', 409);
    }
    const item = await repository.createBaUserRole(data, transaction);
    await auditBaAdminAction(
      actor,
      'user_role.create',
      'ba_user_role',
      item,
      null,
      transaction
    );
    return item;
  });

export const deleteBaUserRole = (actor, id) =>
  sequelize.transaction(async (transaction) => {
    const existing = requireItem(await repository.findBaUserRoleById(id), 'Role BA');
    await repository.findUserById(existing.user_id, transaction);
    const item = requireItem(
      await repository.findBaUserRoleById(id, transaction),
      'Role BA'
    );
    if (
      await repository.findBaPicAssignmentByUserIdAndRole(
        item.user_id,
        item.role,
        transaction
      )
    ) {
      throw new AppError('Role masih digunakan dalam mapping PIC', 409);
    }
    const before = toPlain(item);
    await repository.deleteBaUserRole(item, transaction);
    await auditBaAdminAction(
      actor,
      'user_role.delete',
      'ba_user_role',
      item,
      before,
      transaction
    );
  });

export const replaceBaUserRoles = (actor, userId, roles, expectedRoles) =>
  sequelize.transaction(async (transaction) => {
    const user = requireItem(await repository.findUserById(userId, transaction), 'User');
    const current = await repository.findBaUserRolesByUserId(userId, transaction);
    if (
      current.length !== expectedRoles.length ||
      current.some((item) => !expectedRoles.includes(item.role))
    ) {
      throw new AppError('Role pengguna telah berubah. Muat ulang dan coba lagi', 409);
    }
    const removed = current.filter((item) => !roles.includes(item.role));
    const added = roles.filter((role) => !current.some((item) => item.role === role));

    if (added.length > 0 && !user.is_active) throw new AppError('User tidak aktif', 400);
    for (const item of removed) {
      if (
        await repository.findBaPicAssignmentByUserIdAndRole(userId, item.role, transaction)
      ) {
        throw new AppError('Role masih digunakan dalam mapping PIC', 409);
      }
    }

    for (const item of removed) {
      const before = toPlain(item);
      await repository.deleteBaUserRole(item, transaction);
      await auditBaAdminAction(
        actor,
        'user_role.delete',
        'ba_user_role',
        item,
        before,
        transaction
      );
    }
    for (const role of added) {
      const item = await repository.createBaUserRole(
        { user_id: userId, role },
        transaction
      );
      await auditBaAdminAction(
        actor,
        'user_role.create',
        'ba_user_role',
        item,
        null,
        transaction
      );
    }

    return repository.findBaUserRolesByUserId(userId, transaction);
  });
