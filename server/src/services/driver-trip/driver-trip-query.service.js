import db from '#database/models/index';

import { AppError } from '#errors/app.error';

import { buildDriverTripWhere } from './driver-trip.helpers.js';
import {
  driverTripListInclude,
  driverTripNewestOrder,
  driverTripShipmentCollectionInclude,
  driverTripShipmentHeaderInclude,
  driverTripShipmentOrder,
} from './driver-trip.includes.js';

const { DriverTrip, BoxShipment, ShipmentTracking } = db;

/**
 * Functions:
 * - searchDriverTripsService
 * - getDriverTripShipmentsService
 */

export const searchDriverTripsService = async (query) => {
  return DriverTrip.findAll({
    where: buildDriverTripWhere(query),
    include: driverTripListInclude,
    order: driverTripNewestOrder,
    limit: 10,
  });
};

export const getDriverTripShipmentsService = async (id) => {
  const driverTrip = await DriverTrip.findByPk(id, {
    include: driverTripShipmentHeaderInclude,
  });

  if (!driverTrip) {
    throw new AppError('Trip driver tidak ditemukan', 404);
  }

  let shipmentIds = [];

  if (driverTrip.departed_at) {
    const trackingLogs = await ShipmentTracking.findAll({
      where: {
        driver_trip_id: driverTrip.id,
      },
      attributes: ['shipment_id'],
      raw: true,
    });

    shipmentIds = [...new Set(trackingLogs.map((log) => log.shipment_id))];
  }

  const boxShipmentWhere = {
    box_id: driverTrip.box_id,
  };

  if (driverTrip.departed_at && shipmentIds.length > 0) {
    boxShipmentWhere.shipment_id = shipmentIds;
  }

  if (!driverTrip.departed_at) {
    boxShipmentWhere.removed_at = null;
  }

  const boxShipments = await BoxShipment.findAll({
    where: boxShipmentWhere,
    include: driverTripShipmentCollectionInclude,
    order: driverTripShipmentOrder,
  });

  return {
    driver_trip: {
      id: driverTrip.id,
      code: driverTrip.code,
      status: driverTrip.status,
      departed_at: driverTrip.departed_at,
      arrived_at: driverTrip.arrived_at,
      completed_at: driverTrip.completed_at,
      driver: driverTrip.driver,
      fromLocation: driverTrip.fromLocation,
      toLocation: driverTrip.toLocation,
    },
    box: driverTrip.box,
    summary: {
      total_shipments: boxShipments.length,
      active_in_box: boxShipments.filter((item) => item.removed_at === null)
        .length,
      removed_from_box: boxShipments.filter((item) => item.removed_at !== null)
        .length,
    },
    shipments: boxShipments,
  };
};
