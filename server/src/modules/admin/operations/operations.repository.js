import { Op } from 'sequelize';

import db from '#database/models/index';

const { Box, BoxShipment, DriverTrip, PickupCancellationRequest, DeliveryProof } = db;

export const listBoxes = async ({ page, limit, q, status, location_id, sort_by, sort_order }) => {
  const where = {};
  if (q) where[Op.or] = [{ code: { [Op.like]: `%${q}%` } }, { name: { [Op.like]: `%${q}%` } }];
  if (status) where.status = status;
  if (location_id) where.location_id = location_id;

  const { rows, count } = await Box.findAndCountAll({
    where,
    include: [
      { association: 'location', attributes: ['id', 'name', 'code', 'operation_mode', 'pickup_method'] },
      { association: 'destinationLocation', attributes: ['id', 'name', 'code'] },
      { association: 'driverTrip', attributes: ['id', 'code', 'status', 'driver_id', 'kenek_id'] },
    ],
    distinct: true,
    order: [[sort_by, sort_order], ['id', 'DESC']],
    limit, offset: (page - 1) * limit,
  });
  return { rows, pagination: { page, limit, totalData: count, totalPage: Math.ceil(count / limit) } };
};

export const getBox = async (id) => {
  const box = await Box.findByPk(id, {
    include: [
      { association: 'location', attributes: ['id', 'name', 'code', 'operation_mode', 'pickup_method'] },
      { association: 'destinationLocation', attributes: ['id', 'name', 'code'] },
      { association: 'driverTrip', include: [
        { association: 'driver', attributes: ['id', 'name'] },
        { association: 'kenek', attributes: ['id', 'name'] },
      ] },
      { association: 'boxShipments', separate: true, order: [['added_at', 'DESC']], include: [{ association: 'shipment', attributes: ['id', 'code', 'status', 'sender_name', 'recipient_name', 'current_box_id'] }] },
      { association: 'trackingLogs', separate: true, order: [['created_at', 'DESC']], limit: 100 },
    ],
  });
  if (!box) return null;
  const cancellationRequests = await PickupCancellationRequest.findAll({
    where: { box_id: id }, order: [['requested_at', 'DESC']], limit: 50,
  });
  return { ...box.toJSON(), cancellationRequests };
};

export const listTrips = async ({ page, limit, q, status, from_location_id, driver_id, sort_by, sort_order }) => {
  const where = {};
  if (q) where.code = { [Op.like]: `%${q}%` };
  if (status) where.status = status;
  if (from_location_id) where.from_location_id = from_location_id;
  if (driver_id) where.driver_id = driver_id;
  const { rows, count } = await DriverTrip.findAndCountAll({
    where, distinct: true,
    include: [
      { association: 'box', attributes: ['id', 'code', 'status'] },
      { association: 'driver', attributes: ['id', 'name'] },
      { association: 'kenek', attributes: ['id', 'name'] },
      { association: 'fromLocation', attributes: ['id', 'code', 'name'] },
      { association: 'toLocation', attributes: ['id', 'code', 'name'] },
    ],
    order: [[sort_by, sort_order], ['id', 'DESC']], limit, offset: (page - 1) * limit,
  });
  return { rows, pagination: { page, limit, totalData: count, totalPage: Math.ceil(count / limit) } };
};

export const getTrip = async (id) => {
  const trip = await DriverTrip.findByPk(id, {
    include: [
      { association: 'driver', attributes: ['id', 'name', 'phone'] },
      { association: 'kenek', attributes: ['id', 'name', 'phone'] },
      { association: 'fromLocation', attributes: ['id', 'code', 'name'] },
      { association: 'toLocation', attributes: ['id', 'code', 'name'] },
      { association: 'box', attributes: ['id', 'code', 'status', 'location_id'] },
      { association: 'trackingLogs', separate: true, order: [['created_at', 'DESC']], limit: 100 },
      { association: 'cancellationRequests', separate: true, order: [['requested_at', 'DESC']] },
    ],
  });
  if (!trip) return null;
  const shipments = trip.box_id ? await BoxShipment.findAll({
    where: { box_id: trip.box_id },
    include: [{ association: 'shipment', attributes: ['id', 'code', 'status', 'current_driver_trip_id'] }],
    order: [['added_at', 'DESC']],
  }) : [];
  const shipmentIds = [...new Set(shipments.map((row) => row.shipment_id))];
  const deliveryProofs = shipmentIds.length ? await DeliveryProof.findAll({
    where: { shipment_id: { [Op.in]: shipmentIds } },
    include: [{ association: 'uploadedBy', attributes: ['id', 'name'] }],
    order: [['created_at', 'DESC']], limit: 100,
  }) : [];
  return { ...trip.toJSON(), boxShipments: shipments, deliveryProofs };
};

export const listCancellations = async ({ page, limit, q, status, origin_location_id, sort_by, sort_order }) => {
  const where = {};
  if (q) where.trip_code = { [Op.like]: `%${q}%` };
  if (status) where.status = status;
  if (origin_location_id) where.origin_location_id = origin_location_id;
  const { rows, count } = await PickupCancellationRequest.findAndCountAll({
    where, distinct: true,
    include: [
      { association: 'driver', attributes: ['id', 'name'] },
      { association: 'requestedBy', attributes: ['id', 'name'] },
      { association: 'reviewedBy', attributes: ['id', 'name'] },
      { association: 'driverTrip', attributes: ['id', 'code', 'status'] },
      { association: 'box', attributes: ['id', 'code', 'status'] },
      { association: 'originLocation', attributes: ['id', 'code', 'name'] },
    ],
    order: [[sort_by, sort_order], ['id', 'DESC']], limit, offset: (page - 1) * limit,
  });
  return { rows, pagination: { page, limit, totalData: count, totalPage: Math.ceil(count / limit) } };
};

export const getCancellation = (id) => PickupCancellationRequest.findByPk(id, {
  include: [
    { association: 'driver', attributes: ['id', 'name'] },
    { association: 'requestedBy', attributes: ['id', 'name'] },
    { association: 'reviewedBy', attributes: ['id', 'name'] },
    { association: 'driverTrip', attributes: ['id', 'code', 'status'] },
    { association: 'box', attributes: ['id', 'code', 'status'] },
    { association: 'originLocation', attributes: ['id', 'code', 'name'] },
  ],
});
