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

const { Shipment, User, Location, Box, DriverTrip, ShipmentItem, DeliveryProof, Complaint } = db;

const userSafeAttributes = ['id', 'employee_id', 'name', 'email', 'role', 'phone', 'position'];
const locationAttributes = ['id', 'name', 'code', 'type', 'address'];

const buildShipmentWhere = ({
  q,
  status,
  created_by_id,
  sender_id,
  recipient_id,
  origin_location_id,
  destination_location_id,
  current_location_id,
  current_box_id,
  current_driver_trip_id,
  is_round_trip,
} = {}) => {
  const where = {
    ...buildSearchWhere(q, ['code', 'sender_name', 'sender_phone', 'recipient_name', 'recipient_phone', 'notes']),
  };

  if (status) where.status = status;
  if (created_by_id) where.created_by_id = created_by_id;
  if (sender_id) where.sender_id = sender_id;
  if (recipient_id) where.recipient_id = recipient_id;
  if (origin_location_id) where.origin_location_id = origin_location_id;
  if (destination_location_id) where.destination_location_id = destination_location_id;
  if (current_location_id) where.current_location_id = current_location_id;
  if (current_box_id) where.current_box_id = current_box_id;
  if (current_driver_trip_id) where.current_driver_trip_id = current_driver_trip_id;
  if (typeof is_round_trip === 'boolean') where.is_round_trip = is_round_trip;

  return where;
};

const shipmentListInclude = [
  { model: User, as: 'createdBy', attributes: userSafeAttributes, required: false },
  { model: User, as: 'sender', attributes: userSafeAttributes, required: false },
  { model: User, as: 'recipient', attributes: userSafeAttributes, required: false },
  { model: Location, as: 'originLocation', attributes: locationAttributes },
  { model: Location, as: 'destinationLocation', attributes: locationAttributes },
  { model: Location, as: 'currentLocation', attributes: locationAttributes, required: false },
  { model: Box, as: 'currentBox', attributes: ['id', 'code', 'box_date', 'status'], required: false },
  { model: DriverTrip, as: 'currentDriverTrip', attributes: ['id', 'code', 'status'], required: false },
];

const shipmentDetailInclude = [
  ...shipmentListInclude,
  { model: Shipment, as: 'parentShipment', attributes: ['id', 'code', 'status'], required: false },
  { model: ShipmentItem, as: 'items', required: false },
  { model: DeliveryProof, as: 'deliveryProofs', required: false },
  { model: Complaint, as: 'complaints', required: false },
];

export const searchShipmentsService = async (query) => {
  return Shipment.findAll({
    where: buildShipmentWhere(query),
    include: shipmentListInclude,
    distinct: true,
    order: [['created_at', 'DESC']],
    limit: 10,
  });
};

export const getAllShipmentsService = async (query) => {
  const { page, limit } = query;
  const offset = (page - 1) * limit;

  const { rows, count } = await Shipment.findAndCountAll({
    where: buildShipmentWhere(query),
    include: shipmentListInclude,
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

export const getShipmentByIdService = async (id) => {
  const shipment = await Shipment.findByPk(id, {
    include: shipmentDetailInclude,
    distinct: true,
  });

  if (!shipment) {
    throw new AppError('Shipment tidak ditemukan', 404);
  }

  return shipment;
};

export const updateShipmentByIdService = async (id, payload) => {
  const shipment = await Shipment.findByPk(id);

  if (!shipment) {
    throw new AppError('Shipment tidak ditemukan', 404);
  }

  await shipment.update(cleanPayload(payload));

  return getShipmentByIdService(id);
};

export const deleteShipmentByIdService = async (id) => {
  const shipment = await Shipment.findByPk(id);

  if (!shipment) {
    throw new AppError('Shipment tidak ditemukan', 404);
  }

  return safeDestroy(shipment, 'Shipment tidak dapat dihapus karena masih digunakan oleh data lain');
};
