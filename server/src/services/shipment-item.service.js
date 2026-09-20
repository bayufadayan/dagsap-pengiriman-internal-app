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

const { ShipmentItem, Shipment } = db;

const buildShipmentItemWhere = ({ q, shipment_id } = {}) => {
  const where = {
    ...buildSearchWhere(q, ['item_code', 'item_name', 'description']),
  };

  if (shipment_id) where.shipment_id = shipment_id;

  return where;
};

const shipmentItemInclude = [
  {
    model: Shipment,
    as: 'shipment',
    attributes: ['id', 'code', 'sender_name', 'recipient_name', 'status'],
  },
];

export const searchShipmentItemsService = async (query) => {
  return ShipmentItem.findAll({
    where: buildShipmentItemWhere(query),
    include: shipmentItemInclude,
    order: [['created_at', 'DESC']],
    limit: 10,
  });
};

export const getAllShipmentItemsService = async (query) => {
  const { page, limit } = query;
  const offset = (page - 1) * limit;

  const { rows, count } = await ShipmentItem.findAndCountAll({
    where: buildShipmentItemWhere(query),
    include: shipmentItemInclude,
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

export const getShipmentItemByIdService = async (id) => {
  const shipmentItem = await ShipmentItem.findByPk(id, {
    include: shipmentItemInclude,
  });

  if (!shipmentItem) {
    throw new AppError('Item shipment tidak ditemukan', 404);
  }

  return shipmentItem;
};

export const updateShipmentItemByIdService = async (id, payload) => {
  const shipmentItem = await ShipmentItem.findByPk(id);

  if (!shipmentItem) {
    throw new AppError('Item shipment tidak ditemukan', 404);
  }

  await shipmentItem.update(cleanPayload(payload));

  return getShipmentItemByIdService(id);
};

export const deleteShipmentItemByIdService = async (id) => {
  const shipmentItem = await ShipmentItem.findByPk(id);

  if (!shipmentItem) {
    throw new AppError('Item shipment tidak ditemukan', 404);
  }

  return safeDestroy(shipmentItem, 'Item shipment tidak dapat dihapus karena masih digunakan oleh data lain');
};
