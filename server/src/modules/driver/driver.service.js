import * as boxShipmentRepository from '#modules/box-shipment/box-shipment.repository';
import * as driverTripRepository from '#modules/driver-trip/driver-trip.repository';
import * as locationRepository from '#modules/location/location.repository';
import * as pickupCancellationRequestRepository from '#modules/pickup-cancellation-request/pickup-cancellation-request.repository';
import * as userRepository from '#modules/user/user.repository';
import { AppError } from '#shared/errors/app.error';

import {
  mapBoxShipment,
  mapMonitoringTrip,
  mapPickupCancellationRequest,
} from './driver.helper.js';

export const getDriverMonitoringService = async (userId) => {
  const user = await userRepository.findById(userId);
  if (!user) {
    throw new AppError('User tidak ditemukan', 404);
  }

  if (!user.default_location_id) {
    throw new AppError('Lokasi akun PIC belum tersedia', 400);
  }

  const location = await locationRepository.findById(user.default_location_id, {
    attributes: ['id', 'code', 'name'],
  });

  if (!location) {
    throw new AppError('Lokasi akun PIC tidak ditemukan', 404);
  }

  const [driverRows, cancellationRequestRows] = await Promise.all([
    userRepository.findActiveDriversByLocationId(location.id),

    pickupCancellationRequestRepository.findPendingByOriginLocationId(location.id),
  ]);

  const driverIds = driverRows.map((driver) => driver.id);
  const activeTripRows = await driverTripRepository.findActiveTripsByDriverIds(driverIds);
  const boxIds = [];

  for (const trip of activeTripRows) {
    if (trip.box?.id && !boxIds.includes(trip.box.id)) {
      boxIds.push(trip.box.id);
    }
  }

  const boxShipmentRows = await boxShipmentRepository.findActiveShipmentsByBoxIds(boxIds);

  const shipmentsByBoxId = {};

  for (const row of boxShipmentRows) {
    if (!shipmentsByBoxId[row.box_id]) {
      shipmentsByBoxId[row.box_id] = [];
    }

    shipmentsByBoxId[row.box_id].push(mapBoxShipment(row));
  }

  const activeTripsByDriverId = {};

  for (const driver of driverRows) {
    activeTripsByDriverId[driver.id] = [];
  }

  let assignedTripCount = 0;
  let onTheWayTripCount = 0;
  let arrivedTripCount = 0;

  for (const trip of activeTripRows) {
    const mappedTrip = mapMonitoringTrip(trip, shipmentsByBoxId);
    const tripState = mappedTrip.trip_state;

    if (tripState === 'assigned') {
      assignedTripCount++;
    }

    if (tripState === 'on_the_way') {
      onTheWayTripCount++;
    }

    if (tripState === 'arrived') {
      arrivedTripCount++;
    }

    if (!activeTripsByDriverId[trip.driver_id]) {
      activeTripsByDriverId[trip.driver_id] = [];
    }

    activeTripsByDriverId[trip.driver_id].push(mappedTrip);
  }

  const drivers = [];

  let availableDriverCount = 0;
  let busyDriverCount = 0;

  for (const driver of driverRows) {
    const activeTrips = activeTripsByDriverId[driver.id] ?? [];

    const isBusy = activeTrips.length > 0;

    if (isBusy) {
      busyDriverCount++;
    } else {
      availableDriverCount++;
    }

    drivers.push({
      id: driver.id,
      name: driver.name,
      phone: driver.phone,
      position: driver.position,

      status: isBusy ? 'busy' : 'available',

      active_trip_count: activeTrips.length,
      active_trips: activeTrips,
    });
  }

  const pickupCancellationRequests = [];

  for (const request of cancellationRequestRows) {
    pickupCancellationRequests.push(mapPickupCancellationRequest(request));
  }

  return {
    location: {
      id: location.id,
      code: location.code,
      name: location.name,
    },

    summary: {
      drivers: {
        total: drivers.length,
        available: availableDriverCount,
        busy: busyDriverCount,
      },

      active_trips: {
        total: activeTripRows.length,
        assigned: assignedTripCount,
        on_the_way: onTheWayTripCount,
        arrived: arrivedTripCount,
      },
    },

    drivers,

    pickup_cancellation_requests: pickupCancellationRequests,
  };
};
