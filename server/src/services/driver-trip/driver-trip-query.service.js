import { Op } from 'sequelize';

import { ROLE } from '#constants/enums.constants';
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

const { DriverTrip, BoxShipment, ShipmentTracking, DeliveryProof, User } = db;

/**
 * Functions:
 * - searchDriverTripsService
 * - getDriverTripShipmentsService
 * - getDriverTripArrivalProofService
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

const assertCanViewDriverTripProof = (driverTrip, actor) => {
  if (!actor) {
    throw new AppError('User login tidak valid', 401);
  }

  if (actor.role === ROLE.SUPER_ADMIN) return;

  if (actor.role === ROLE.DRIVER && actor.id === driverTrip.driver_id) return;

  const actorLocationId = actor.location?.id || actor.default_location_id;
  if (
    actor.role === ROLE.PIC &&
    actorLocationId &&
    [driverTrip.from_location_id, driverTrip.to_location_id].includes(actorLocationId)
  ) {
    return;
  }

  throw new AppError('Anda tidak berhak melihat bukti trip driver ini', 403);
};

const isProofFileUrl = (value) => {
  const normalizedValue = String(value || '').trim();

  return (
    /^https?:\/\//i.test(normalizedValue) ||
    normalizedValue.startsWith('/uploads/') ||
    normalizedValue.startsWith('uploads/')
  );
};

export const getDriverTripArrivalProofService = async (id, actor) => {
  const driverTrip = await DriverTrip.findByPk(id, {
    attributes: [
      'id',
      'driver_id',
      'from_location_id',
      'to_location_id',
      'created_at',
      'departed_at',
      'arrived_at',
      'completed_at',
    ],
  });

  if (!driverTrip) {
    throw new AppError('Trip driver tidak ditemukan', 404);
  }

  assertCanViewDriverTripProof(driverTrip, actor);

  const trackingRows = await ShipmentTracking.findAll({
    where: { driver_trip_id: driverTrip.id },
    attributes: ['shipment_id'],
    raw: true,
  });
  const shipmentIds = [...new Set(trackingRows.map((row) => row.shipment_id).filter(Boolean))];

  if (!shipmentIds.length) return null;

  const startedAt = driverTrip.departed_at || driverTrip.created_at;
  const endedAt = driverTrip.completed_at || new Date();
  const proofWhere = {
    shipment_id: { [Op.in]: shipmentIds },
  };

  if (startedAt) {
    proofWhere.created_at = { [Op.between]: [startedAt, endedAt] };
  }

  const proofRows = await DeliveryProof.findAll({
    where: proofWhere,
    attributes: ['id', 'shipment_id', 'file_url', 'created_at'],
    include: [
      {
        model: User,
        as: 'uploadedBy',
        attributes: ['id', 'employee_id', 'name'],
        required: false,
      },
    ],
    order: [['created_at', 'DESC']],
  });

  const arrivalTime = driverTrip.arrived_at
    ? new Date(driverTrip.arrived_at).getTime()
    : null;
  const proof = proofRows
    .filter((row) => isProofFileUrl(row.file_url))
    .sort((left, right) => {
      if (!arrivalTime) {
        return new Date(right.created_at).getTime() - new Date(left.created_at).getTime();
      }

      const leftDistance = Math.abs(new Date(left.created_at).getTime() - arrivalTime);
      const rightDistance = Math.abs(new Date(right.created_at).getTime() - arrivalTime);
      return leftDistance - rightDistance;
    })[0];

  if (!proof) return null;

  return {
    id: proof.id,
    file_url: proof.file_url,
    uploaded_at: proof.created_at,
    uploaded_by: proof.uploadedBy || null,
  };
};
