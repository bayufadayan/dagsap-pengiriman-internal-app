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

export const findRoleSettings = async (roleId, transaction) => {
  const [sections, views, members] = await Promise.all([
    db.BarTypeSection.findAll({ where: { response_role_id: roleId }, attributes: ['id'], transaction }),
    db.BarRoleViewRole.findAll({ where: { role_id: roleId }, attributes: ['visible_role_id'], transaction }),
    findBarRoleUsers(roleId, transaction),
  ]);
  return {
    section_ids: sections.map((item) => item.id),
    visible_role_ids: views.map((item) => item.visible_role_id),
    members: members.map((item) => ({ user_id: item.user_id, area: item.area, user: item.user })),
  };
};

export const lockRoleSections = (roleId, sectionIds, transaction) =>
  db.BarTypeSection.findAll({
    where: { [Op.or]: [
      ...(roleId ? [{ response_role_id: roleId }] : []),
      { id: { [Op.in]: sectionIds } },
    ] },
    order: [['id', 'ASC']], transaction, lock: transaction.LOCK.UPDATE,
  });

export const replaceRoleViews = async (roleId, visibleRoleIds, transaction) => {
  await db.BarRoleViewRole.destroy({ where: { role_id: roleId }, transaction });
  if (visibleRoleIds.length) await db.BarRoleViewRole.bulkCreate(
    visibleRoleIds.map((id) => ({ role_id: roleId, visible_role_id: id })), { transaction }
  );
};

export const saveRoleMembers = async (roleId, members, transaction) => {
  const current = await findBarRoleUserLinks(roleId, transaction);
  const byUser = new Map(current.map((item) => [item.user_id, item]));
  const wanted = new Set(members.map((item) => item.user_id));
  const removed = current.filter((item) => !wanted.has(item.user_id)).map((item) => item.user_id);
  if (removed.length) await deleteBarRoleUsers(roleId, removed, transaction);
  for (const member of members) {
    const existing = byUser.get(member.user_id);
    if (existing) await existing.update({ area: member.area }, { transaction });
    else await db.BarUserRole.create({ ...member, bar_role_id: roleId }, { transaction });
  }
};

export const findRoleViewReferences = (roleId, transaction) =>
  db.BarRoleViewRole.count({ where: { [Op.or]: [{ role_id: roleId }, { visible_role_id: roleId }] }, transaction });

export const countRecordRoleReferences = (roleId, transaction) =>
  db.BarRecordSection.count({ where: { response_role_id: roleId }, transaction });

export const findRolesByIds = (ids, transaction) =>
  db.BarRole.findAll({ where: { id: { [Op.in]: ids } }, attributes: ['id'], transaction });
