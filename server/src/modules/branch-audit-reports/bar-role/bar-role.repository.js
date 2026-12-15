import { Op } from 'sequelize';

import db from '#database/models/index';

export const findAllBarRoles = async () => {
  return db.BarRole.findAll({
    include: [{ association: 'userRoles', attributes: ['user_id'], required: false }],
    order: [
      ['name', 'ASC'],
      ['id', 'ASC'],
    ],
  });
};

export const findBarRoleById = async (id, transaction) => {
  return db.BarRole.findByPk(id, {
    ...(transaction ? { transaction, lock: transaction.LOCK.UPDATE } : {}),
  });
};

export const findBarRoleByCode = async (code, excludeId, transaction) => {
  return db.BarRole.findOne({
    where: { code, ...(excludeId ? { id: { [Op.ne]: excludeId } } : {}) },
    transaction,
  });
};

export const createBarRole = async (data, transaction) => {
  return db.BarRole.create(data, { transaction });
};

export const updateBarRole = async (item, data, transaction) => {
  return item.update(data, { transaction });
};

export const deleteBarRole = async (item, transaction) => {
  return item.destroy({ transaction });
};

export const findBarRoleUsers = async (roleId, transaction) => {
  return db.BarUserRole.findAll({
    where: { bar_role_id: roleId },
    include: [
      { association: 'user', attributes: ['id', 'employee_id', 'name', 'is_active'] },
    ],
    order: [[{ model: db.User, as: 'user' }, 'name', 'ASC']],
    transaction,
  });
};

export const findBarRoleUserLinks = async (roleId, transaction) => {
  return db.BarUserRole.findAll({
    where: { bar_role_id: roleId },
    transaction,
    lock: transaction.LOCK.UPDATE,
  });
};

export const findActiveUsersByIds = async (ids, transaction) => {
  return db.User.findAll({
    attributes: ['id'],
    where: { id: { [Op.in]: ids }, is_active: true },
    transaction,
  });
};

export const deleteBarRoleUsers = async (roleId, userIds, transaction) => {
  return db.BarUserRole.destroy({
    where: { bar_role_id: roleId, user_id: { [Op.in]: userIds } },
    transaction,
  });
};

export const createBarRoleUsers = async (roleId, userIds, transaction) => {
  if (userIds.length === 0) return [];
  return db.BarUserRole.bulkCreate(
    userIds.map((user_id) => ({ user_id, bar_role_id: roleId })),
    { transaction }
  );
};
