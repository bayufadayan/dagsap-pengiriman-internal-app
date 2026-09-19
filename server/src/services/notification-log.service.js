import { Op } from 'sequelize';

import db from '#database/models/index';
import { AppError } from '#errors/app.error';

const cleanPayload = (payload = {}) => {
  return Object.fromEntries(
    Object.entries(payload).filter(([, value]) => value !== undefined)
  );
};

const buildSearchWhere = (q = '', fields = []) => {
  const keyword = typeof q === 'string' ? q.trim() : '';

  if (!keyword) return {};

  return {
    [Op.or]: fields.map((field) => ({
      [field]: { [Op.like]: `%${keyword}%` },
    })),
  };
};

const safeDestroy = async (record, message) => {
  try {
    await record.destroy();
    return true;
  } catch (error) {
    if (error.name === 'SequelizeForeignKeyConstraintError') {
      throw new AppError(message, 409);
    }
    throw error;
  }
};

const { NotificationLog, User, Shipment, Complaint } = db;

const userSafeAttributes = ['id', 'employee_id', 'name', 'email', 'role'];

const buildNotificationLogWhere = ({ q, receiver_id, sender_id, shipment_id, complaint_id, type, is_read } = {}) => {
  const where = {
    ...buildSearchWhere(q, ['title', 'message']),
  };

  if (receiver_id) where.receiver_id = receiver_id;
  if (sender_id) where.sender_id = sender_id;
  if (shipment_id) where.shipment_id = shipment_id;
  if (complaint_id) where.complaint_id = complaint_id;
  if (type) where.type = type;
  if (typeof is_read === 'boolean') where.is_read = is_read;

  return where;
};

const notificationLogInclude = [
  { model: User, as: 'receiver', attributes: userSafeAttributes },
  { model: User, as: 'sender', attributes: userSafeAttributes, required: false },
  { model: Shipment, as: 'shipment', attributes: ['id', 'code', 'sender_name', 'recipient_name', 'status'], required: false },
  { model: Complaint, as: 'complaint', attributes: ['id', 'shipment_id', 'status'], required: false },
];

export const searchNotificationLogsService = async (query) => {
  return NotificationLog.findAll({
    where: buildNotificationLogWhere(query),
    include: notificationLogInclude,
    order: [['created_at', 'DESC']],
    limit: 10,
  });
};

export const getAllNotificationLogsService = async (query) => {
  const { page, limit } = query;
  const offset = (page - 1) * limit;

  const { rows, count } = await NotificationLog.findAndCountAll({
    where: buildNotificationLogWhere(query),
    include: notificationLogInclude,
    distinct: true,
    order: [['created_at', 'DESC']],
    limit,
    offset,
  });

  return {
    rows,
    pagination: {
      page,
      limit,
      totalData: count,
      totalPage: Math.ceil(count / limit),
    },
  };
};

export const getNotificationLogByIdService = async (id) => {
  const notificationLog = await NotificationLog.findByPk(id, {
    include: notificationLogInclude,
  });

  if (!notificationLog) {
    throw new AppError('Log notifikasi tidak ditemukan', 404);
  }

  return notificationLog;
};

export const updateNotificationLogByIdService = async (id, payload) => {
  const notificationLog = await NotificationLog.findByPk(id);

  if (!notificationLog) {
    throw new AppError('Log notifikasi tidak ditemukan', 404);
  }

  await notificationLog.update(cleanPayload(payload));

  return getNotificationLogByIdService(id);
};

export const deleteNotificationLogByIdService = async (id) => {
  const notificationLog = await NotificationLog.findByPk(id);

  if (!notificationLog) {
    throw new AppError('Log notifikasi tidak ditemukan', 404);
  }

  return safeDestroy(notificationLog, 'Log notifikasi tidak dapat dihapus karena masih digunakan oleh data lain');
};
