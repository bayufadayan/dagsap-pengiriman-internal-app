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

const { BoxShipment, Box, Shipment, User } = db;

const userSafeAttributes = ['id', 'employee_id', 'name', 'email', 'role'];

const buildBoxShipmentWhere = ({ q, box_id, shipment_id, added_by_id, source } = {}) => {
  const where = {
    ...buildSearchWhere(q, ['source']),
  };

  if (box_id) where.box_id = box_id;
  if (shipment_id) where.shipment_id = shipment_id;
  if (added_by_id) where.added_by_id = added_by_id;
  if (source) where.source = source;

  return where;
};

const boxShipmentInclude = [
  { model: Box, as: 'box', attributes: ['id', 'code', 'box_date', 'status', 'location_id'] },
  { model: Shipment, as: 'shipment', attributes: ['id', 'code', 'sender_name', 'recipient_name', 'status'] },
  { model: User, as: 'addedBy', attributes: userSafeAttributes, required: false },
];

export const searchBoxShipmentsService = async (query) => {
  return BoxShipment.findAll({
    where: buildBoxShipmentWhere(query),
    include: boxShipmentInclude,
    order: [['added_at', 'DESC']],
    limit: 10,
  });
};

export const getAllBoxShipmentsService = async (query) => {
  const { page, limit } = query;
  const offset = (page - 1) * limit;

  const { rows, count } = await BoxShipment.findAndCountAll({
    where: buildBoxShipmentWhere(query),
    include: boxShipmentInclude,
    distinct: true,
    order: [['added_at', 'DESC']],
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

export const getBoxShipmentByIdService = async (id) => {
  const boxShipment = await BoxShipment.findByPk(id, {
    include: boxShipmentInclude,
  });

  if (!boxShipment) {
    throw new AppError('Box shipment tidak ditemukan', 404);
  }

  return boxShipment;
};

export const updateBoxShipmentByIdService = async (id, payload) => {
  const boxShipment = await BoxShipment.findByPk(id);

  if (!boxShipment) {
    throw new AppError('Box shipment tidak ditemukan', 404);
  }

  await boxShipment.update(cleanPayload(payload));

  return getBoxShipmentByIdService(id);
};

export const deleteBoxShipmentByIdService = async (id) => {
  const boxShipment = await BoxShipment.findByPk(id);

  if (!boxShipment) {
    throw new AppError('Box shipment tidak ditemukan', 404);
  }

  return safeDestroy(boxShipment, 'Box shipment tidak dapat dihapus karena masih digunakan oleh data lain');
};
