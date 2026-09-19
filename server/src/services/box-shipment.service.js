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

const { BoxShipment, Box, Shipment, User, Location } = db;

const userSafeAttributes = ['id', 'employee_id', 'name', 'email', 'role'];
const boxAttributes = ['id', 'code', 'name', 'location_id', 'box_date', 'status', 'locked_at', 'picked_up_at', 'completed_at', 'notes',];
const locationAttributes = ['id', 'name', 'code', 'type', 'address', 'phone', 'is_active'];
const shipmentAttributes = ['id', 'code', 'shipment_category', 'sender_id', 'sender_name', 'sender_phone', 'recipient_id', 'recipient_name', 'recipient_phone', 'origin_location_id', 'destination_location_id', 'current_location_id', 'current_box_id', 'current_driver_trip_id', 'status', 'is_round_trip', 'parent_shipment_id', 'confirmed_at', 'completed_at', 'cancelled_at', 'notes',];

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
  { model: Box, as: 'box', attributes: ['id', 'code', 'name', 'box_date', 'status', 'location_id'] },
  {
    model: Shipment,
    as: 'shipment',
    attributes: ['id', 'code', 'shipment_category', 'sender_name', 'recipient_name', 'destination_location_id', 'status'],
    include: [{ model: Location, as: 'destinationLocation', attributes: locationAttributes, required: false }],
  },
  { model: User, as: 'addedBy', attributes: userSafeAttributes, required: false },
];
const boxShipmentByBoxInclude = [
  {
    model: Box,
    as: 'box',
    attributes: boxAttributes,
    include: [
      { model: Location, as: 'location', attributes: locationAttributes, required: false },
    ],
  },
  {
    model: Shipment,
    as: 'shipment',
    attributes: shipmentAttributes,
    required: true,
    include: [
      { model: User, as: 'sender', attributes: userSafeAttributes, required: false },
      { model: User, as: 'recipient', attributes: userSafeAttributes, required: false },
      { model: Location, as: 'originLocation', attributes: locationAttributes, required: false },
      { model: Location, as: 'destinationLocation', attributes: locationAttributes, required: false },
      { model: Location, as: 'currentLocation', attributes: locationAttributes, required: false },
    ],
  },
  { model: User, as: 'addedBy', attributes: userSafeAttributes, required: false },
];
const boxShipmentByShipmentInclude = [
  {
    model: Box,
    as: 'box',
    attributes: boxAttributes,
    required: true,
    include: [
      { model: Location, as: 'location', attributes: locationAttributes, required: false },
    ],
  },
  { model: User, as: 'addedBy', attributes: userSafeAttributes, required: false },
];

const buildPagination = (count, page, limit) => ({
  page,
  limit,
  totalData: count,
  totalPage: Math.ceil(count / limit),
});

const getBoxShipmentSummary = async (where) => {
  const [totalHistory, totalActive, totalRemoved] = await Promise.all([
    BoxShipment.count({ where }),
    BoxShipment.count({ where: { ...where, removed_at: null } }),
    BoxShipment.count({ where: { ...where, removed_at: { [Op.ne]: null } } }),
  ]);

  return {
    total_history: totalHistory,
    total_active: totalActive,
    total_removed: totalRemoved,
  };
};

const getDurationInBoxSeconds = (addedAt, removedAt) => {
  if (!addedAt || !removedAt) return null;

  const durationMs = new Date(removedAt).getTime() - new Date(addedAt).getTime();

  if (Number.isNaN(durationMs) || durationMs < 0) return null;

  return Math.floor(durationMs / 1000);
};

// SERVICE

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

export const getBoxShipmentsByBoxService = async (boxId, query) => {
  const box = await Box.findByPk(boxId, {
    attributes: boxAttributes,
    include: [
      { model: Location, as: 'location', attributes: locationAttributes, required: false },
    ],
  });

  if (!box) {
    throw new AppError('Box tidak ditemukan', 404);
  }

  const { active_only, page, limit, sort, order } = query;
  const offset = (page - 1) * limit;

  const baseWhere = { box_id: boxId };
  const dataWhere = active_only ? { ...baseWhere, removed_at: null } : baseWhere;

  const [{ rows, count }, summary] = await Promise.all([
    BoxShipment.findAndCountAll({
      where: dataWhere,
      include: boxShipmentByBoxInclude,
      distinct: true,
      order: [[sort, order]],
      limit,
      offset,
    }),
    getBoxShipmentSummary(baseWhere),
  ]);

  return {
    box,
    summary,
    rows,
    pagination: buildPagination(count, page, limit),
  };
};

export const getBoxShipmentsByShipmentService = async (shipmentId, query) => {
  const shipment = await Shipment.findByPk(shipmentId, {
    attributes: shipmentAttributes,
    include: [
      { model: User, as: 'sender', attributes: userSafeAttributes, required: false },
      { model: User, as: 'recipient', attributes: userSafeAttributes, required: false },
      { model: Location, as: 'originLocation', attributes: locationAttributes, required: false },
      { model: Location, as: 'destinationLocation', attributes: locationAttributes, required: false },
      { model: Location, as: 'currentLocation', attributes: locationAttributes, required: false },
      { model: Box, as: 'currentBox', attributes: boxAttributes, required: false },
    ],
  });

  if (!shipment) {
    throw new AppError('Shipment tidak ditemukan', 404);
  }

  const { active_only, page, limit, sort, order } = query;
  const offset = (page - 1) * limit;

  const baseWhere = { shipment_id: shipmentId };
  const dataWhere = active_only ? { ...baseWhere, removed_at: null } : baseWhere;

  const [{ rows, count }, summary] = await Promise.all([
    BoxShipment.findAndCountAll({
      where: dataWhere,
      include: boxShipmentByShipmentInclude,
      distinct: true,
      order: [[sort, order]],
      limit,
      offset,
    }),
    getBoxShipmentSummary(baseWhere),
  ]);

  const mappedRows = rows.map((row) => {
    const plainRow = row.toJSON();
    const isActive = plainRow.removed_at === null;

    return {
      ...plainRow,
      is_active: isActive,
      is_current_box: plainRow.box?.id === shipment.current_box_id,
      duration_in_box_seconds: getDurationInBoxSeconds(plainRow.added_at, plainRow.removed_at),
    };
  });

  return {
    shipment,
    summary,
    rows: mappedRows,
    pagination: buildPagination(count, page, limit),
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
