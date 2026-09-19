import { Op } from 'sequelize';

import db from '#database/models/index';
import { AppError } from '#errors/app.error';

const cleanPayload = (payload = {}) => {
  return Object.fromEntries(Object.entries(payload).filter(([, value]) => value !== undefined));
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

const { DeliveryProof, Shipment, User } = db;

const userSafeAttributes = ['id', 'employee_id', 'name', 'email', 'role'];

const buildDeliveryProofWhere = ({ q, shipment_id, uploaded_by_id } = {}) => {
  const where = {
    ...buildSearchWhere(q, ['file_url', 'notes']),
  };

  if (shipment_id) where.shipment_id = shipment_id;
  if (uploaded_by_id) where.uploaded_by_id = uploaded_by_id;

  return where;
};

const deliveryProofInclude = [
  {
    model: Shipment,
    as: 'shipment',
    attributes: ['id', 'code', 'sender_name', 'recipient_name', 'status'],
  },
  { model: User, as: 'uploadedBy', attributes: userSafeAttributes, required: false },
];

export const searchDeliveryProofsService = async (query) => {
  return DeliveryProof.findAll({
    where: buildDeliveryProofWhere(query),
    include: deliveryProofInclude,
    order: [['created_at', 'DESC']],
    limit: 10,
  });
};

export const getAllDeliveryProofsService = async (query) => {
  const { page, limit } = query;
  const offset = (page - 1) * limit;

  const { rows, count } = await DeliveryProof.findAndCountAll({
    where: buildDeliveryProofWhere(query),
    include: deliveryProofInclude,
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

export const getDeliveryProofByIdService = async (id) => {
  const deliveryProof = await DeliveryProof.findByPk(id, {
    include: deliveryProofInclude,
  });

  if (!deliveryProof) {
    throw new AppError('Bukti pengiriman tidak ditemukan', 404);
  }

  return deliveryProof;
};

export const updateDeliveryProofByIdService = async (id, payload) => {
  const deliveryProof = await DeliveryProof.findByPk(id);

  if (!deliveryProof) {
    throw new AppError('Bukti pengiriman tidak ditemukan', 404);
  }

  await deliveryProof.update(cleanPayload(payload));

  return getDeliveryProofByIdService(id);
};

export const deleteDeliveryProofByIdService = async (id) => {
  const deliveryProof = await DeliveryProof.findByPk(id);

  if (!deliveryProof) {
    throw new AppError('Bukti pengiriman tidak ditemukan', 404);
  }

  return safeDestroy(
    deliveryProof,
    'Bukti pengiriman tidak dapat dihapus karena masih digunakan oleh data lain'
  );
};

export const createDeliveryProofService = async (payload) => {
  const newDeliveryProof = await DeliveryProof.create(cleanPayload(payload));
  return getDeliveryProofByIdService(newDeliveryProof.id);
};
