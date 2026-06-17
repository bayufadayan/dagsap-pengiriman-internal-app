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

const { Complaint, Shipment, User } = db;

const userSafeAttributes = ['id', 'employee_id', 'name', 'email', 'role', 'phone', 'position'];

const buildComplaintWhere = ({ q, shipment_id, reported_by_id, assigned_to_id, status } = {}) => {
  const where = {
    ...buildSearchWhere(q, ['description', 'resolution_note']),
  };

  if (shipment_id) where.shipment_id = shipment_id;
  if (reported_by_id) where.reported_by_id = reported_by_id;
  if (assigned_to_id) where.assigned_to_id = assigned_to_id;
  if (status) where.status = status;

  return where;
};

const complaintInclude = [
  { model: Shipment, as: 'shipment', attributes: ['id', 'code', 'sender_name', 'recipient_name', 'status'] },
  { model: User, as: 'reportedBy', attributes: userSafeAttributes },
  { model: User, as: 'assignedTo', attributes: userSafeAttributes, required: false },
];

export const searchComplaintsService = async (query) => {
  return Complaint.findAll({
    where: buildComplaintWhere(query),
    include: complaintInclude,
    order: [['created_at', 'DESC']],
    limit: 10,
  });
};

export const getAllComplaintsService = async (query) => {
  const { page, limit } = query;
  const offset = (page - 1) * limit;

  const { rows, count } = await Complaint.findAndCountAll({
    where: buildComplaintWhere(query),
    include: complaintInclude,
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

export const getComplaintByIdService = async (id) => {
  const complaint = await Complaint.findByPk(id, {
    include: complaintInclude,
  });

  if (!complaint) {
    throw new AppError('Komplain tidak ditemukan', 404);
  }

  return complaint;
};

export const updateComplaintByIdService = async (id, payload) => {
  const complaint = await Complaint.findByPk(id);

  if (!complaint) {
    throw new AppError('Komplain tidak ditemukan', 404);
  }

  await complaint.update(cleanPayload(payload));

  return getComplaintByIdService(id);
};

export const deleteComplaintByIdService = async (id) => {
  const complaint = await Complaint.findByPk(id);

  if (!complaint) {
    throw new AppError('Komplain tidak ditemukan', 404);
  }

  return safeDestroy(complaint, 'Komplain tidak dapat dihapus karena masih digunakan oleh data lain');
};
