/**
 * Function List
 * - findAndCountOutgoingByUserId
 * - findAndCountIncomingByUserId
 * - countActiveOutgoingByUserId
 * - countUnfinishedIncomingByUserId
 * - countCompletedByUserId
 * - countCreatedByUserId
 * - findUnfinishedIncomingByUserId
 * - findRecentOutgoingByUserId
 * - findActiveOutgoingByUserId
 * - findShipmentDetailById
 * - findShipmentById
 * - findShipmentByCode
 * - findShipmentByIdForUpdate
 * - findByCurrentDriverTripIdForUpdate
 * - findShipmentByCodeForUpdate
 * - findCourierManualTakeOptions
 * - findBoxQueueByLocationId
 * - findBoxedShipmentsByBoxIdForUpdate
 * - findReadyForPickupShipmentsByBoxIdForUpdate
 * - findShipmentsByIdsForUpdate
 * - findShipmentsByIds
 * - findAssignableShipmentsByBoxIdForUpdate
 */

import { Op } from 'sequelize';

import db from '#database/models/index';
import { findAndCountForUser } from '#modules/shipment/shipment.helper';
import { SHIPMENT_STATUS } from '#shared/constants/enum.constants';

const { Shipment } = db;

export const findAndCountOutgoingByUserId = (userId, filters) => {
  return findAndCountForUser({
    ...filters,
    userField: 'sender_id',
    userId,
  });
};

export const findAndCountIncomingByUserId = (userId, filters) => {
  return findAndCountForUser({
    ...filters,
    userField: 'recipient_id',
    userId,
  });
};

export const countActiveOutgoingByUserId = (userId) =>
  Shipment.count({
    where: {
      sender_id: userId,
      status: {
        [Op.notIn]: [SHIPMENT_STATUS.DELIVERED, SHIPMENT_STATUS.CANCELLED],
      },
    },
  });

export const countUnfinishedIncomingByUserId = (userId) =>
  Shipment.count({
    where: {
      recipient_id: userId,
      status: {
        [Op.notIn]: [SHIPMENT_STATUS.DELIVERED, SHIPMENT_STATUS.CANCELLED],
      },
    },
  });

export const countCompletedByUserId = (userId) =>
  Shipment.count({
    where: {
      status: SHIPMENT_STATUS.DELIVERED,
      [Op.or]: [{ sender_id: userId }, { recipient_id: userId }],
    },
  });

export const countCreatedByUserId = (userId) =>
  Shipment.count({
    where: { created_by_id: userId },
  });

export const findUnfinishedIncomingByUserId = (userId) =>
  Shipment.findAll({
    where: {
      recipient_id: userId,
      status: {
        [Op.notIn]: [SHIPMENT_STATUS.DELIVERED, SHIPMENT_STATUS.CANCELLED],
      },
    },
    attributes: [
      'id',
      'code',
      'sender_id',
      'sender_name',
      'recipient_id',
      'recipient_name',
      'shipment_category',
      'destination_location_id',
      'current_location_id',
      'current_box_id',
      'current_driver_trip_id',
      'notes',
      'status',
      'created_at',
      'confirmed_at',
    ],
    include: [
      {
        association: 'originLocation',
        attributes: ['id', 'code', 'name'],
      },
      {
        association: 'destinationLocation',
        attributes: ['id', 'code', 'name'],
      },
      {
        association: 'currentLocation',
        attributes: ['id', 'code', 'name'],
      },
      {
        association: 'items',
        attributes: [
          'id',
          'position',
          'item_name',
          'quantity',
          'description',
          'img_item_url',
        ],
      },
    ],
    order: [
      ['created_at', 'DESC'],
      ['id', 'DESC'],
    ],
    limit: 20,
  });

export const findRecentOutgoingByUserId = (userId) =>
  Shipment.findAll({
    where: { sender_id: userId },
    attributes: [
      'id',
      'code',
      'sender_id',
      'sender_name',
      'recipient_id',
      'recipient_name',
      'shipment_category',
      'destination_location_id',
      'current_location_id',
      'current_box_id',
      'current_driver_trip_id',
      'notes',
      'status',
      'created_at',
      'confirmed_at',
    ],
    include: [
      {
        association: 'originLocation',
        attributes: ['id', 'code', 'name'],
      },
      {
        association: 'destinationLocation',
        attributes: ['id', 'code', 'name'],
      },
      {
        association: 'currentLocation',
        attributes: ['id', 'code', 'name'],
      },
      {
        association: 'items',
        attributes: [
          'id',
          'position',
          'item_name',
          'quantity',
          'description',
          'img_item_url',
        ],
      },
    ],
    order: [
      ['created_at', 'DESC'],
      ['id', 'DESC'],
    ],
    limit: 10,
  });

export const findActiveOutgoingByUserId = (userId) =>
  Shipment.findAll({
    where: {
      sender_id: userId,
      status: {
        [Op.notIn]: [SHIPMENT_STATUS.DELIVERED, SHIPMENT_STATUS.CANCELLED],
      },
    },
    attributes: [
      'id',
      'code',
      'sender_id',
      'sender_name',
      'recipient_id',
      'recipient_name',
      'shipment_category',
      'notes',
      'status',
      'created_at',
    ],
    include: [
      {
        association: 'originLocation',
        attributes: ['id', 'code', 'name'],
      },
      {
        association: 'destinationLocation',
        attributes: ['id', 'code', 'name'],
      },
      {
        association: 'currentLocation',
        attributes: ['id', 'code', 'name'],
      },
      {
        association: 'items',
        attributes: [
          'id',
          'position',
          'item_name',
          'quantity',
          'description',
          'img_item_url',
        ],
      },
    ],
    order: [
      ['created_at', 'DESC'],
      ['id', 'DESC'],
    ],
    limit: 10,
  });

export const findShipmentDetailById = (id) => {
  return Shipment.findByPk(id, {
    include: [
      {
        association: 'originLocation',
        attributes: ['id', 'code', 'name'],
      },
      {
        association: 'destinationLocation',
        attributes: ['id', 'code', 'name'],
      },
      {
        association: 'currentLocation',
        attributes: ['id', 'code', 'name'],
      },
      {
        association: 'currentBox',
        attributes: ['id', 'code', 'name'],
      },
      {
        association: 'currentDriverTrip',
        attributes: ['id', 'code'],
        include: [
          {
            association: 'driver',
            attributes: ['id', 'name'],
            include: [
              {
                association: 'defaultLocation',
                attributes: ['id', 'code', 'name'],
              },
            ],
          },
        ],
      },
      {
        association: 'items',
        separate: true,
        order: [['position', 'ASC']],
      },
      {
        association: 'trackingLogs',
        separate: true,
        order: [
          ['created_at', 'ASC'],
          ['id', 'ASC'],
        ],
      },
    ],
  });
};

export const findShipmentById = (id, transaction) => {
  return Shipment.findByPk(id, {
    transaction,
  });
};

export const findShipmentByCode = (code) => {
  return Shipment.findOne({
    where: {
      code,
    },
    attributes: ['id'],
  });
};

export const findShipmentByIdForUpdate = (id, transaction) => {
  return Shipment.findByPk(id, {
    transaction,
    lock: transaction.LOCK.UPDATE,
  });
};

export const findByCurrentDriverTripIdForUpdate = (driverTripId, transaction) => {
  return Shipment.findAll({
    where: {
      current_driver_trip_id: driverTripId,
    },
    transaction,
    lock: transaction.LOCK.UPDATE,
  });
};

export const findShipmentByCodeForUpdate = (code, transaction) => {
  return Shipment.findOne({
    where: { code },
    transaction,
    lock: transaction.LOCK.UPDATE,
  });
};

export const findCourierManualTakeOptions = (locationId) => {
  return Shipment.findAll({
    where: {
      status: SHIPMENT_STATUS.AT_DESTINATION,
      current_location_id: locationId,
      destination_location_id: locationId,
      current_box_id: null,
      current_driver_trip_id: null,
      confirmed_at: null,
      completed_at: null,
    },
    attributes: [
      'id',
      'code',
      'shipment_category',
      'sender_id',
      'sender_name',
      'recipient_id',
      'recipient_name',
      'recipient_alias',
      'current_location_id',
      'destination_location_id',
      'status',
      'created_at',
    ],
    include: [
      {
        association: 'items',
        attributes: ['id', 'position', 'item_name', 'quantity'],
        separate: true,
        order: [['position', 'ASC']],
      },
    ],
    order: [['created_at', 'ASC']],
  });
};

export const findBoxQueueByLocationId = (locationId) => {
  return Shipment.findAll({
    where: {
      current_location_id: locationId,
      current_box_id: null,
      current_driver_trip_id: null,

      status: {
        [Op.in]: [
          SHIPMENT_STATUS.PENDING,
          SHIPMENT_STATUS.AT_TRANSIT,
          SHIPMENT_STATUS.AT_DESTINATION,
        ],
      },
    },

    attributes: [
      'id',
      'code',
      'sender_id',
      'sender_name',
      'recipient_id',
      'recipient_name',
      'recipient_alias',
      'shipment_category',
      'status',
      'notes',
      'destination_location_id',
      'created_at',
      'updated_at',
    ],

    include: [
      {
        association: 'originLocation',
        attributes: ['id', 'code', 'name'],
      },
      {
        association: 'destinationLocation',
        attributes: ['id', 'code', 'name'],
      },
      {
        association: 'currentLocation',
        attributes: ['id', 'code', 'name'],
      },
      {
        association: 'items',
        attributes: ['id', 'position', 'item_name', 'quantity', 'img_item_url'],
        separate: true,
        order: [['position', 'ASC']],
      },
    ],

    order: [
      ['created_at', 'ASC'],
      ['id', 'ASC'],
    ],
  });
};

export const findBoxedShipmentsByBoxIdForUpdate = (boxId, transaction) => {
  return Shipment.findAll({
    where: {
      current_box_id: boxId,
      status: SHIPMENT_STATUS.BOXED,
    },
    attributes: ['id', 'code', 'current_location_id', 'destination_location_id'],
    transaction,
    lock: transaction.LOCK.UPDATE,
  });
};

export const findReadyForPickupShipmentsByBoxIdForUpdate = (boxId, transaction) => {
  return Shipment.findAll({
    where: {
      current_box_id: boxId,
      status: SHIPMENT_STATUS.READY_FOR_PICKUP,
    },
    attributes: ['id', 'code'],
    transaction,
    lock: transaction.LOCK.UPDATE,
  });
};

export const findShipmentsByIdsForUpdate = (shipmentIds, transaction) => {
  return Shipment.findAll({
    where: {
      id: {
        [Op.in]: shipmentIds,
      },
    },
    transaction,
    lock: transaction.LOCK.UPDATE,
  });
};

export const findShipmentsByIds = (shipmentIds) => {
  return Shipment.findAll({
    where: {
      id: {
        [Op.in]: shipmentIds,
      },
    },
  });
};

export const findAssignableShipmentsByBoxIdForUpdate = (boxId, transaction) => {
  return Shipment.findAll({
    where: {
      current_box_id: boxId,
      current_driver_trip_id: null,
      status: SHIPMENT_STATUS.READY_FOR_PICKUP,
    },

    attributes: ['id', 'code'],

    transaction,
    lock: transaction.LOCK.UPDATE,
  });
};
