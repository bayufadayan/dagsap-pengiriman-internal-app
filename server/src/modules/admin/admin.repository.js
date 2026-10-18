import { Op } from 'sequelize';

import db from '#database/models/index';

const { AdminActionLog, User } = db;

const relatedUsers = [
  { model: User, as: 'actor', attributes: ['id', 'name', 'employee_id'] },
  { model: User, as: 'representedUser', attributes: ['id', 'name', 'employee_id'] },
];

export const findAuditLogs = async ({ page, limit, ...filters }) => {
  const where = {};

  if (filters.q) {
    where[Op.or] = [
      { action: { [Op.like]: `%${filters.q}%` } },
      { entity_type: { [Op.like]: `%${filters.q}%` } },
      { entity_id: { [Op.like]: `%${filters.q}%` } },
    ];
  }

  if (filters.action) where.action = filters.action;
  if (filters.entity_type) where.entity_type = filters.entity_type;
  if (filters.actor_user_id) where.actor_user_id = filters.actor_user_id;
  if (filters.on_behalf_of_user_id) {
    where.on_behalf_of_user_id = filters.on_behalf_of_user_id;
  }

  if (filters.from || filters.to) {
    const startDate = filters.from ? new Date(`${filters.from}T00:00:00+07:00`) : null;
    const endDate = filters.to ? new Date(`${filters.to}T00:00:00+07:00`) : null;
    if (endDate) endDate.setTime(endDate.getTime() + 24 * 60 * 60 * 1000);

    if (startDate) where.created_at = { [Op.gte]: startDate };
    if (endDate) where.created_at = { ...where.created_at, [Op.lt]: endDate };
  }

  return AdminActionLog.findAndCountAll({
    where,
    include: relatedUsers,
    order: [['created_at', 'DESC'], ['id', 'DESC']],
    limit,
    offset: (page - 1) * limit,
  });
};

export const findAuditLogById = (id) => {
  return AdminActionLog.findByPk(id, { include: relatedUsers });
};

export const createAuditLog = (values, transaction) => {
  return AdminActionLog.create(values, { transaction });
};
