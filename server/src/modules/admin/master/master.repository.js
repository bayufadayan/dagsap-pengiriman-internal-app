import { Op } from 'sequelize';

import db from '#database/models/index';

const { Location, User, UserRole, Shipment, Box, DriverTrip, ShipmentTracking, DeliveryProof } = db;

export const getLocationSummary = async () => {
  const locations = await Location.findAll({ attributes: ['type', 'access_type', 'is_active'], raw: true });
  const summary = { total: locations.length, active: 0, by_type: {}, by_access_type: {} };
  for (const location of locations) {
    if (location.is_active) summary.active += 1;
    summary.by_type[location.type] = (summary.by_type[location.type] ?? 0) + 1;
    summary.by_access_type[location.access_type] = (summary.by_access_type[location.access_type] ?? 0) + 1;
  }
  return summary;
};

export const getRoleSummary = async () => {
  const users = await User.findAll({
    attributes: ['id', 'role', 'is_active'],
    include: [{ association: 'userRoles', attributes: ['role'] }],
  });
  const summary = {};
  for (const user of users) {
    const roles = new Set([user.role, ...user.userRoles.map((item) => item.role)]);
    for (const role of roles) {
      if (!summary[role]) summary[role] = { total: 0, active: 0 };
      summary[role].total += 1;
      if (user.is_active) summary[role].active += 1;
    }
  }
  return summary;
};

// Menahan hard-delete bila entitas masih muncul di catatan bisnis/histori.
const userReferences = [
  ['Shipment', 'created_by_id'], ['Shipment', 'sender_id'], ['Shipment', 'recipient_id'],
  ['DriverTrip', 'driver_id'], ['DriverTrip', 'kenek_id'],
  ['BoxShipment', 'added_by_id'], ['ShipmentTracking', 'actor_id'],
  ['DeliveryProof', 'uploaded_by_id'], ['ImageManagement', 'uploaded_by_id'],
  ['CourierBag', 'courier_id'], ['PickupCancellationRequest', 'driver_id'],
  ['PickupCancellationRequest', 'requested_by_id'], ['PickupCancellationRequest', 'reviewed_by_id'],
  ['AdminActionLog', 'actor_user_id'], ['AdminActionLog', 'on_behalf_of_user_id'],
  ['AdminDeliveryProofReview', 'reviewed_by_id'],
];
const locationReferences = [
  ['User', 'default_location_id'], ['Box', 'location_id'], ['Box', 'destination_location_id'],
  ['Shipment', 'origin_location_id'], ['Shipment', 'destination_location_id'],
  ['Shipment', 'current_location_id'], ['DriverTrip', 'from_location_id'],
  ['DriverTrip', 'to_location_id'], ['ShipmentTracking', 'location_id'],
  ['ShipmentTracking', 'from_location_id'], ['ShipmentTracking', 'to_location_id'],
  ['PickupCancellationRequest', 'origin_location_id'], ['CodeSequence', 'location_id'],
];
export const findHistoryReferences = async (entity, id, transaction) => {
  const checks = entity === 'user' ? userReferences : locationReferences;
  const references = [];
  for (const [modelName, field] of checks) {
    const model = db[modelName];
    if (!model?.getAttributes()[field]) continue;
    if (await model.count({ where: { [field]: id }, transaction }) > 0) {
      references.push(`${model.tableName}.${field}`);
    }
  }
  return references;
};

const relationMap = {
  location: {
    users: [User, 'default_location_id'],
    boxes: [Box, 'location_id'],
    origin_shipments: [Shipment, 'origin_location_id'],
    destination_shipments: [Shipment, 'destination_location_id'],
    current_shipments: [Shipment, 'current_location_id'],
    outgoing_trips: [DriverTrip, 'from_location_id'],
    incoming_trips: [DriverTrip, 'to_location_id'],
  },
  user: {
    created_shipments: [Shipment, 'created_by_id'],
    sent_shipments: [Shipment, 'sender_id'],
    received_shipments: [Shipment, 'recipient_id'],
    driver_trips: [DriverTrip, 'driver_id'],
    helper_trips: [DriverTrip, 'kenek_id'],
    box_actions: [db.BoxShipment, 'added_by_id'],
    tracking: [ShipmentTracking, 'actor_id'],
    delivery_proofs: [DeliveryProof, 'uploaded_by_id'],
  },
};
export const findRelatedData = async (kind, id, { relation, page, limit }) => {
  const config = relationMap[kind]?.[relation];
  if (!config) return null;
  const [model, foreignKey] = config;
  const { rows, count } = await model.findAndCountAll({
    where: { [foreignKey]: id },
    order: [['created_at', 'DESC']],
    limit,
    offset: (page - 1) * limit,
    ...(kind === 'location' && relation === 'users' ? {
      attributes: { exclude: ['password', 'reset_password_token', 'reset_password_expires'] },
    } : {}),
  });
  return { rows, pagination: { page, limit, totalData: count, totalPage: Math.ceil(count / limit) } };
};

export const findUserForUpdate = (id, transaction) => User.findByPk(id, {
  transaction,
  lock: transaction.LOCK.UPDATE,
  include: [{ association: 'userRoles', attributes: ['role'] }],
});
export const findLocationForUpdate = (id, transaction) => Location.findByPk(id, {
  transaction,
  lock: transaction.LOCK.UPDATE,
});
export const findAllAdminsForUpdate = (transaction) => User.findAll({
  attributes: ['id', 'role', 'is_active'],
  include: [{ association: 'userRoles', attributes: ['role'] }],
  transaction,
  // Penguncian seluruh user menjaga pemeriksaan admin terakhir dari perubahan bersamaan.
  lock: transaction.LOCK.UPDATE,
});

export const findUserByIdentity = (employeeId, email, transaction, excludeId = null) => {
  const conditions = [{ employee_id: employeeId }];
  if (email) conditions.push({ email });
  return User.findOne({
    where: { [Op.or]: conditions, ...(excludeId ? { id: { [Op.ne]: excludeId } } : {}) },
    transaction,
  });
};

export const getUserRoles = (userId, transaction) => UserRole.findAll({ where: { user_id: userId }, transaction });
