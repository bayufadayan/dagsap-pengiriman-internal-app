import { Op } from 'sequelize';

import db from '#database/models/index';

const { Shipment, ShipmentTracking, AdminActionLog, ShipmentItem } = db;

function applyDateRange(where, from, to) {
  if (from || to) {
    const dateRange = {};
    if (from) dateRange[Op.gte] = new Date(`${from}T00:00:00+07:00`);
    if (to) {
      const end = new Date(`${to}T00:00:00+07:00`);
      end.setTime(end.getTime() + 24 * 60 * 60 * 1000);
      dateRange[Op.lt] = end;
    }
    where.created_at = dateRange;
  }
}

export const listShipments = async ({ page, limit, sort_by, sort_order, q, from, to, ...filters }) => {
  const where = { ...filters };
  if (q) {
    where[Op.or] = [
      { code: { [Op.like]: `%${q}%` } },
      { sender_name: { [Op.like]: `%${q}%` } },
      { recipient_name: { [Op.like]: `%${q}%` } },
    ];
  }
  applyDateRange(where, from, to);
  const { rows, count } = await Shipment.findAndCountAll({
    where,
    attributes: { exclude: ['share_token'] },
    include: [
      { association: 'originLocation', attributes: ['id', 'code', 'name'] },
      { association: 'destinationLocation', attributes: ['id', 'code', 'name'] },
    ],
    order: [[sort_by, sort_order], ['id', 'DESC']],
    limit, offset: (page - 1) * limit,
  });
  return { rows, pagination: { page, limit, totalData: count, totalPage: Math.ceil(count / limit) } };
};

export const findShipmentDetail = (id) => Shipment.findByPk(id, {
  attributes: { exclude: ['share_token'] },
  include: [
    { association: 'createdBy', attributes: ['id', 'name'] },
    { association: 'sender', attributes: ['id', 'name'] },
    { association: 'recipient', attributes: ['id', 'name'] },
    { association: 'originLocation', attributes: ['id', 'code', 'name'] },
    { association: 'destinationLocation', attributes: ['id', 'code', 'name'] },
    { association: 'currentLocation', attributes: ['id', 'code', 'name'] },
    { association: 'currentBox', attributes: ['id', 'code', 'name', 'status'] },
    { association: 'currentDriverTrip', attributes: ['id', 'code', 'status'] },
    { association: 'parentShipment', attributes: ['id', 'code', 'status'] },
    { association: 'returnShipments', attributes: ['id', 'code', 'status'] },
    { association: 'items', separate: true, order: [['position', 'ASC'], ['id', 'ASC']] },
    { association: 'boxShipments', separate: true, include: [{ association: 'box', attributes: ['id', 'code', 'name', 'status'] }], order: [['created_at', 'DESC']] },
    { association: 'trackingLogs', separate: true, include: [{ association: 'actor', attributes: ['id', 'name'] }], order: [['created_at', 'ASC'], ['id', 'ASC']] },
    { association: 'deliveryProofs', separate: true, include: [{ association: 'uploadedBy', attributes: ['id', 'name'] }], order: [['created_at', 'DESC']] },
  ],
});

export const findShipmentForUpdate = (id, transaction) => Shipment.findByPk(id, {
  transaction, lock: transaction.LOCK.UPDATE,
});

export const listTracking = async ({ page, limit, sort_by, sort_order, q, from, to, ...filters }) => {
  const where = { ...filters };
  if (q) {
    where[Op.or] = [
      { title: { [Op.like]: `%${q}%` } },
      { description: { [Op.like]: `%${q}%` } },
      { '$shipment.code$': { [Op.like]: `%${q}%` } },
    ];
  }
  applyDateRange(where, from, to);
  const { rows, count } = await ShipmentTracking.findAndCountAll({
    where,
    subQuery: false,
    distinct: true,
    include: [
      { association: 'shipment', attributes: ['id', 'code', 'status'] },
      { association: 'actor', attributes: ['id', 'name'] },
      { association: 'location', attributes: ['id', 'name'] },
      { association: 'box', attributes: ['id', 'code'] },
      { association: 'driverTrip', attributes: ['id', 'code'] },
    ],
    order: [[sort_by, sort_order], ['id', 'DESC']],
    limit, offset: (page - 1) * limit,
  });
  return { rows, pagination: { page, limit, totalData: count, totalPage: Math.ceil(count / limit) } };
};

export const findTrackingById = (id) => ShipmentTracking.findByPk(id, {
  include: [
    { association: 'shipment', attributes: ['id', 'code', 'status'] },
    { association: 'actor', attributes: ['id', 'name'] },
    { association: 'location', attributes: ['id', 'name'] },
    { association: 'fromLocation', attributes: ['id', 'name'] },
    { association: 'toLocation', attributes: ['id', 'name'] },
    { association: 'box', attributes: ['id', 'code'] },
    { association: 'driverTrip', attributes: ['id', 'code'] },
  ],
});

export const listTrackingAnnotations = (id) => AdminActionLog.findAll({
  where: { entity_type: 'shipment_tracking', entity_id: String(id), action: 'tracking.annotate' },
  include: [{ association: 'actor', attributes: ['id', 'name'] }],
  order: [['created_at', 'DESC'], ['id', 'DESC']],
});

export const listItems = (shipmentId, transaction) => ShipmentItem.findAll({
  where: { shipment_id: shipmentId }, transaction, order: [['position', 'ASC'], ['id', 'ASC']],
});
