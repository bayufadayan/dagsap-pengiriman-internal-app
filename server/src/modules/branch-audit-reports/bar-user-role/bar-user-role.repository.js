import { Op } from 'sequelize';

import db from '#database/models/index';

export const findByUserId = async (userId) => {
  return db.BarUserRole.findAll({
    attributes: ['bar_role_id'],
    where: { user_id: userId },
    include: [{ association: 'role', attributes: ['code'], required: true }],
  });
};

export const findAllBarUserRoles = async () => {
  return db.BarUserRole.findAll({
    include: [
      { association: 'user', attributes: ['id', 'employee_id', 'name', 'is_active'] },
      { association: 'role', attributes: ['id', 'code', 'name'] },
    ],
    order: [
      [{ model: db.User, as: 'user' }, 'name', 'ASC'],
      ['bar_role_id', 'ASC'],
    ],
  });
};

export const findBarUserRolesByUserId = async (userId, transaction) => {
  return db.BarUserRole.findAll({
    where: { user_id: userId },
    transaction,
    lock: transaction?.LOCK.UPDATE,
  });
};

export const findUserById = async (userId, transaction) => {
  return db.User.findByPk(userId, {
    ...(transaction ? { transaction, lock: transaction.LOCK.UPDATE } : {}),
  });
};

export const findBarRolesByIds = async (ids, transaction) => {
  return db.BarRole.findAll({
    attributes: ['id'],
    where: { id: { [Op.in]: ids } },
    transaction,
  });
};

export const deleteBarUserRoles = async (userId, roleIds, transaction) => {
  return db.BarUserRole.destroy({
    where: { user_id: userId, bar_role_id: { [Op.in]: roleIds } },
    transaction,
  });
};

export const createBarUserRoles = async (userId, roleIds, transaction) => {
  if (roleIds.length === 0) return [];
  return db.BarUserRole.bulkCreate(
    roleIds.map((bar_role_id) => ({ user_id: userId, bar_role_id })),
    { transaction }
  );
};
