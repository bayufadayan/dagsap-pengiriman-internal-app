/**
 * Function List
 * - createShipment
 * - confirmShipmentById
 * - cancelShipmentById
 * - takeOverShipmentByExecutive
 * - markNewExecutiveShipmentOnTheWay
 * - forceConfirmShipmentById
 */

import { Op } from 'sequelize';

import db from '#database/models/index';
import { SHIPMENT_STATUS } from '#shared/constants/enum.constants';

const { Shipment } = db;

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
