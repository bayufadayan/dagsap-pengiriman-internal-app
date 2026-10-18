import { Op, fn, col } from 'sequelize';

import db from '#database/models/index';

const { Shipment, Box, DriverTrip, PickupCancellationRequest, ShipmentTracking, AdminActionLog, Location, User } = db;

// Semua rentang periode memakai waktu operasional WIB [awal, akhir).
export const countOverview = async ({ start, end, locationId }) => {
  const shipmentLocation = locationId ? { origin_location_id: locationId } : {};
  const boxLocation = locationId ? { location_id: locationId } : {};
  const tripLocation = locationId ? { from_location_id: locationId } : {};
  const cancellationLocation = locationId ? { origin_location_id: locationId } : {};
  const period = { [Op.gte]: start, [Op.lt]: end };
  const [created, delivered, cancelled, boxesCreated, tripsCreated, requestsCreated, activeShipments, activeBoxes, activeTrips, pendingCancellations] = await Promise.all([
    Shipment.count({ where: { ...shipmentLocation, created_at: period } }),
    Shipment.count({ where: { ...shipmentLocation, status: 'delivered', completed_at: period } }),
    Shipment.count({ where: { ...shipmentLocation, status: 'cancelled', cancelled_at: period } }),
    Box.count({ where: { ...boxLocation, created_at: period } }),
    DriverTrip.count({ where: { ...tripLocation, created_at: period } }),
    PickupCancellationRequest.count({ where: { ...cancellationLocation, requested_at: period } }),
    Shipment.count({ where: { ...shipmentLocation, status: { [Op.notIn]: ['delivered', 'cancelled'] } } }),
    Box.count({ where: { ...boxLocation, status: { [Op.notIn]: ['completed', 'cancelled'] } } }),
    DriverTrip.count({ where: { ...tripLocation, status: { [Op.in]: ['assigned', 'departed'] } } }),
    PickupCancellationRequest.count({ where: { ...cancellationLocation, status: 'pending' } }),
  ]);
  return {
    period: { shipments_created: created, shipments_delivered: delivered, shipments_cancelled: cancelled,
      boxes_created: boxesCreated, trips_created: tripsCreated, cancellation_requests: requestsCreated },
    current: { active_shipments: activeShipments, active_boxes: activeBoxes,
      active_trips: activeTrips, pending_cancellations: pendingCancellations },
  };
};

export const getShipmentTrend = async ({ start, end, locationId }) => {
  const location = locationId ? { origin_location_id: locationId } : {};
  const periodCreated = { ...location, created_at: { [Op.gte]: start, [Op.lt]: end } };
  const periodCompleted = { ...location, status: 'delivered', completed_at: { [Op.gte]: start, [Op.lt]: end } };
  const dateCreated = fn('DATE', col('created_at'));
  const dateCompleted = fn('DATE', col('completed_at'));
  const [created, delivered, statuses, categories] = await Promise.all([
    Shipment.findAll({ attributes: [[dateCreated, 'day'], [fn('COUNT', col('id')), 'total']], where: periodCreated,
      group: [dateCreated], order: [[dateCreated, 'ASC']], raw: true }),
    Shipment.findAll({ attributes: [[dateCompleted, 'day'], [fn('COUNT', col('id')), 'total']], where: periodCompleted,
      group: [dateCompleted], order: [[dateCompleted, 'ASC']], raw: true }),
    Shipment.findAll({ attributes: ['status', [fn('COUNT', col('id')), 'total']], where: periodCreated,
      group: ['status'], raw: true }),
    Shipment.findAll({ attributes: ['shipment_category', [fn('COUNT', col('id')), 'total']], where: periodCreated,
      group: ['shipment_category'], raw: true }),
  ]);
  return { created, delivered, statuses, categories };
};

export const getRankings = async ({ start, end, locationId }) => {
  const period = { [Op.gte]: start, [Op.lt]: end };
  const shipmentLocation = locationId ? { origin_location_id: locationId } : {};
  const tripLocation = locationId ? { from_location_id: locationId } : {};
  const [origins, destinations, completedTrips, creators] = await Promise.all([
    Shipment.findAll({ attributes: ['origin_location_id', [fn('COUNT', col('id')), 'total']],
      where: { created_at: period, ...shipmentLocation }, group: ['origin_location_id'], raw: true }),
    Shipment.findAll({ attributes: ['destination_location_id', [fn('COUNT', col('id')), 'total']],
      where: { created_at: period, ...shipmentLocation }, group: ['destination_location_id'], raw: true }),
    DriverTrip.findAll({ attributes: ['driver_id', [fn('COUNT', col('id')), 'total']],
      where: { ...tripLocation, status: 'completed', completed_at: period }, group: ['driver_id'],
      order: [[fn('COUNT', col('id')), 'DESC']], limit: 8, raw: true }),
    Shipment.findAll({ attributes: ['created_by_id', [fn('COUNT', col('id')), 'total']],
      where: { ...shipmentLocation, created_at: period, created_by_id: { [Op.ne]: null } },
      group: ['created_by_id'], order: [[fn('COUNT', col('id')), 'DESC']], limit: 8, raw: true }),
  ]);
  const locationIds = [...new Set([...origins.map((row) => row.origin_location_id), ...destinations.map((row) => row.destination_location_id)])];
  const userIds = [...new Set([...completedTrips.map((row) => row.driver_id), ...creators.map((row) => row.created_by_id)].filter(Boolean))];
  const [locations, users] = await Promise.all([
    locationIds.length ? Location.findAll({ where: { id: { [Op.in]: locationIds } }, attributes: ['id', 'code', 'name'], raw: true }) : [],
    userIds.length ? User.findAll({ where: { id: { [Op.in]: userIds } }, attributes: ['id', 'name'], raw: true }) : [],
  ]);
  return { origins, destinations, completedTrips, creators, locations, users };
};

export const getOperationalAlerts = async ({ locationId, now }) => {
  const shipmentLocation = locationId ? { origin_location_id: locationId } : {};
  const boxLocation = locationId ? { location_id: locationId } : {};
  const tripLocation = locationId ? { from_location_id: locationId } : {};
  const cancellationLocation = locationId ? { origin_location_id: locationId } : {};
  const olderThan48h = new Date(now.getTime() - 48 * 3600000);
  const olderThan24h = new Date(now.getTime() - 24 * 3600000);
  const pendingShipment = { ...shipmentLocation, status: { [Op.notIn]: ['delivered', 'cancelled'] }, updated_at: { [Op.lt]: olderThan48h } };
  const waitingBox = { ...boxLocation, status: { [Op.in]: ['open', 'locked', 'assigned', 'picked_up', 'arrived'] }, updated_at: { [Op.lt]: olderThan24h } };
  const waitingTrip = { ...tripLocation, [Op.or]: [
    { status: 'assigned', created_at: { [Op.lt]: olderThan24h } },
    { status: 'departed', departed_at: { [Op.lt]: olderThan24h } },
  ] };
  const pendingCancellation = { ...cancellationLocation, status: 'pending' };
  const [shipments, boxes, trips, cancellations, shipmentCount, boxCount, tripCount, cancellationCount] = await Promise.all([
    Shipment.findAll({ where: pendingShipment, attributes: ['id', 'code', 'status', 'updated_at'], order: [['updated_at', 'ASC']], limit: 6, raw: true }),
    Box.findAll({ where: waitingBox, attributes: ['id', 'code', 'status', 'updated_at'], order: [['updated_at', 'ASC']], limit: 6, raw: true }),
    DriverTrip.findAll({ where: waitingTrip, attributes: ['id', 'code', 'status', 'departed_at', 'created_at'], order: [['created_at', 'ASC']], limit: 6, raw: true }),
    PickupCancellationRequest.findAll({ where: pendingCancellation, attributes: ['id', 'trip_code', 'requested_at'], order: [['requested_at', 'ASC']], limit: 6, raw: true }),
    Shipment.count({ where: pendingShipment }), Box.count({ where: waitingBox }),
    DriverTrip.count({ where: waitingTrip }), PickupCancellationRequest.count({ where: pendingCancellation }),
  ]);
  return { shipments, boxes, trips, cancellations, counts: { shipments: shipmentCount, boxes: boxCount, trips: tripCount, cancellations: cancellationCount } };
};

export const getRecentActivities = async ({ start, end, locationId }) => {
  const period = { [Op.gte]: start, [Op.lt]: end };
  const shipmentLocation = locationId ? { origin_location_id: locationId } : {};
  const tripLocation = locationId ? { from_location_id: locationId } : {};
  const trackingInclude = { association: 'shipment', attributes: ['id', 'code', 'origin_location_id'], ...(locationId ? { where: { origin_location_id: locationId }, required: true } : {}) };
  const [shipments, trips, tracking, audit] = await Promise.all([
    Shipment.findAll({ where: { ...shipmentLocation, created_at: period }, attributes: ['id', 'code', 'status', 'created_at'], order: [['created_at', 'DESC']], limit: 6, raw: true }),
    DriverTrip.findAll({ where: { ...tripLocation, created_at: period }, attributes: ['id', 'code', 'status', 'created_at'], order: [['created_at', 'DESC']], limit: 6, raw: true }),
    ShipmentTracking.findAll({ where: { created_at: period }, attributes: ['id', 'shipment_id', 'event_type', 'created_at'],
      include: [trackingInclude], order: [['created_at', 'DESC']], limit: 6 }),
    // Audit tidak mempunyai kolom lokasi: saat filter lokasi aktif, audit global disembunyikan.
    ...(locationId ? [Promise.resolve([])] : [AdminActionLog.findAll({ where: { created_at: period }, attributes: ['id', 'action', 'entity_type', 'entity_id', 'created_at'],
      order: [['created_at', 'DESC']], limit: 6, raw: true })]),
  ]);
  return { shipments, trips, tracking: tracking.map((row) => row.toJSON()), audit };
};
