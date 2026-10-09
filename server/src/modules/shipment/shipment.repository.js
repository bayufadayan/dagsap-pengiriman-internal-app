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

export const createShipment = (data, transaction) => {
  return Shipment.create(
    {
      code: data.code,
      created_by_id: data.created_by_id,
      shipment_category: data.shipment_category,
      sender_id: data.sender_id,
      sender_name: data.sender_name,
      sender_phone: data.sender_phone,
      recipient_id: data.recipient_id,
      recipient_name: data.recipient_name,
      recipient_alias: data.recipient_alias,
      recipient_phone: data.recipient_phone,
      origin_location_id: data.origin_location_id,
      destination_location_id: data.destination_location_id,
      current_location_id: data.current_location_id,
      status: data.status,
      is_round_trip: data.is_round_trip,
      parent_shipment_id: data.parent_shipment_id,
      notes: data.notes,
    },
    { transaction: transaction }
  );
};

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

export const assignShipmentToBox = (shipmentId, boxId, transaction) => {
  return Shipment.update(
    {
      current_box_id: boxId,
      status: SHIPMENT_STATUS.BOXED,
    },
    {
      where: {
        id: shipmentId,
        current_box_id: null,
        status: SHIPMENT_STATUS.PENDING,
      },
      transaction,
    }
  );
};

export const confirmShipmentById = (id, confirmedAt, transaction) => {
  return Shipment.update(
    {
      status: SHIPMENT_STATUS.DELIVERED,
      confirmed_at: confirmedAt,
      completed_at: confirmedAt,
    },
    {
      where: {
        id,
      },
      transaction,
    }
  );
};

export const cancelShipmentById = (id, cancelledAt, transaction) => {
  return Shipment.update(
    {
      status: SHIPMENT_STATUS.CANCELLED,
      current_box_id: null,
      current_driver_trip_id: null,
      cancelled_at: cancelledAt,
    },
    {
      where: {
        id,
      },
      transaction,
    }
  );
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

export const takeOverShipmentByExecutive = (
  {
    id,
    destinationLocationId,
    pickupLocationId,
    executiveTripId,
    previousBoxId,
    previousDriverTripId,
  },
  transaction
) => {
  return Shipment.update(
    {
      destination_location_id: destinationLocationId,
      current_location_id: pickupLocationId,
      current_box_id: null,
      current_driver_trip_id: executiveTripId,
      status: SHIPMENT_STATUS.ON_THE_WAY,
    },
    {
      where: {
        id,
        current_location_id: pickupLocationId,
        current_box_id: previousBoxId,
        current_driver_trip_id: previousDriverTripId,
        status: {
          [Op.notIn]: [SHIPMENT_STATUS.DELIVERED, SHIPMENT_STATUS.CANCELLED],
        },
        confirmed_at: null,
        completed_at: null,
      },
      transaction,
    }
  );
};

export const markNewExecutiveShipmentOnTheWay = (
  { id, originLocationId, destinationLocationId, executiveTripId },
  transaction
) => {
  return Shipment.update(
    {
      status: SHIPMENT_STATUS.ON_THE_WAY,
      current_location_id: originLocationId,
      current_box_id: null,
      current_driver_trip_id: executiveTripId,
      destination_location_id: destinationLocationId,
    },
    {
      where: {
        id,
        status: SHIPMENT_STATUS.PENDING,
        current_location_id: originLocationId,
        current_box_id: null,
        current_driver_trip_id: null,
        destination_location_id: destinationLocationId,
      },
      transaction,
    }
  );
};

export const forceConfirmShipmentById = (
  id,
  destinationLocationId,
  confirmedAt,
  transaction
) => {
  return Shipment.update(
    {
      current_location_id: destinationLocationId,
      current_box_id: null,
      current_driver_trip_id: null,
      status: SHIPMENT_STATUS.DELIVERED,
      confirmed_at: confirmedAt,
      completed_at: confirmedAt,
    },
    {
      where: {
        id,
      },
      transaction,
    }
  );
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
        [Op.in]: [SHIPMENT_STATUS.PENDING, SHIPMENT_STATUS.UNBOXED],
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

export const markShipmentsReadyForPickup = (shipmentIds, boxId, transaction) => {
  return Shipment.update(
    {
      status: SHIPMENT_STATUS.READY_FOR_PICKUP,
    },
    {
      where: {
        id: {
          [Op.in]: shipmentIds,
        },
        current_box_id: boxId,
        status: SHIPMENT_STATUS.BOXED,
      },
      transaction,
    }
  );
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

export const markShipmentsBoxed = (shipmentIds, boxId, transaction) => {
  return Shipment.update(
    {
      status: SHIPMENT_STATUS.BOXED,
    },
    {
      where: {
        id: {
          [Op.in]: shipmentIds,
        },
        current_box_id: boxId,
        status: SHIPMENT_STATUS.READY_FOR_PICKUP,
      },
      transaction,
    }
  );
};

export const releaseShipmentFromBox = (shipmentId, boxId, status, transaction) => {
  return Shipment.update(
    {
      current_box_id: null,
      status,
    },
    {
      where: {
        id: shipmentId,
        current_box_id: boxId,
        status: SHIPMENT_STATUS.BOXED,
      },
      transaction,
    }
  );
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

export const markShipmentsArrived = (
  shipmentIds,
  boxId,
  driverTripId,
  fromLocationId,
  toLocationId,
  status,
  transaction
) => {
  return Shipment.update(
    {
      current_location_id: toLocationId,
      status,
    },
    {
      where: {
        id: {
          [Op.in]: shipmentIds,
        },
        current_box_id: boxId,
        current_driver_trip_id: driverTripId,
        current_location_id: fromLocationId,
        status: SHIPMENT_STATUS.ON_THE_WAY,
      },
      transaction,
    }
  );
};

export const markShipmentsOnTheWay = (
  shipmentIds,
  boxId,
  driverTripId,
  locationId,
  transaction
) => {
  return Shipment.update(
    {
      status: SHIPMENT_STATUS.ON_THE_WAY,
      current_box_id: boxId,
      current_driver_trip_id: driverTripId,
      current_location_id: locationId,
    },
    {
      where: {
        id: {
          [Op.in]: shipmentIds,
        },
        current_box_id: boxId,
        current_driver_trip_id: null,
        current_location_id: locationId,
        status: SHIPMENT_STATUS.READY_FOR_PICKUP,
      },
      transaction,
    }
  );
};

export const releaseShipmentsAtOrigin = (shipmentIds, boxId, locationId, transaction) => {
  return Shipment.update(
    {
      status: SHIPMENT_STATUS.PENDING,
      current_box_id: null,
      current_driver_trip_id: null,
      current_location_id: locationId,
    },
    {
      where: {
        id: {
          [Op.in]: shipmentIds,
        },
        current_box_id: boxId,
        current_driver_trip_id: null,
        current_location_id: locationId,
        status: SHIPMENT_STATUS.READY_FOR_PICKUP,
      },
      transaction,
    }
  );
};

export const moveShipmentsToReplacementBox = (
  shipmentIds,
  sourceBoxId,
  replacementBoxId,
  locationId,
  transaction
) => {
  return Shipment.update(
    {
      status: SHIPMENT_STATUS.BOXED,
      current_box_id: replacementBoxId,
      current_driver_trip_id: null,
      current_location_id: locationId,
    },
    {
      where: {
        id: {
          [Op.in]: shipmentIds,
        },
        current_box_id: sourceBoxId,
        current_driver_trip_id: null,
        current_location_id: locationId,
        status: SHIPMENT_STATUS.READY_FOR_PICKUP,
      },
      transaction,
    }
  );
};

export const assignShipmentsToBox = (shipmentIds, boxId, transaction) => {
  return Shipment.update(
    {
      current_box_id: boxId,
      status: SHIPMENT_STATUS.BOXED,
    },
    {
      where: {
        id: {
          [Op.in]: shipmentIds,
        },
        current_box_id: null,
        current_driver_trip_id: null,
        status: {
          [Op.in]: [SHIPMENT_STATUS.PENDING, SHIPMENT_STATUS.UNBOXED],
        },
      },
      transaction,
    }
  );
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

export const unloadShipmentFromBox = (
  shipmentId,
  boxId,
  driverTripId,
  locationId,
  status,
  transaction
) => {
  return Shipment.update(
    {
      current_box_id: null,
      current_driver_trip_id: null,
      current_location_id: locationId,
      status,
    },
    {
      where: {
        id: shipmentId,
        current_box_id: boxId,
        current_driver_trip_id: driverTripId,
      },
      transaction,
    }
  );
};

export const forwardShipmentToBox = (
  shipmentId,
  sourceBoxId,
  sourceDriverTripId,
  targetBoxId,
  locationId,
  transaction
) => {
  return Shipment.update(
    {
      current_box_id: targetBoxId,
      current_driver_trip_id: null,
      current_location_id: locationId,
      status: SHIPMENT_STATUS.BOXED,
    },
    {
      where: {
        id: shipmentId,
        current_box_id: sourceBoxId,
        current_driver_trip_id: sourceDriverTripId,
        status: SHIPMENT_STATUS.AT_TRANSIT,
      },
      transaction,
    }
  );
};

export const entrustShipmentToCourier = (
  shipmentId,
  boxId,
  driverTripId,
  locationId,
  transaction
) => {
  return Shipment.update(
    {
      current_box_id: null,
      current_driver_trip_id: null,
      current_location_id: locationId,
      status: SHIPMENT_STATUS.AT_DESTINATION,
    },
    {
      where: {
        id: shipmentId,
        current_box_id: boxId,
        current_driver_trip_id: driverTripId,
        current_location_id: locationId,
        status: SHIPMENT_STATUS.AT_DESTINATION,
      },
      transaction,
    }
  );
};
