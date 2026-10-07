import * as boxShipmentRepository from '#modules/box-shipment/box-shipment.repository';
import * as driverTripRepository from '#modules/driver-trip/driver-trip.repository';
import * as locationRepository from '#modules/location/location.repository';
import * as pickupCancellationRequestRepository from '#modules/pickup-cancellation-request/pickup-cancellation-request.repository';
import * as userRepository from '#modules/user/user.repository';
import { TRIP_STATUS } from '#shared/constants/enum.constants';
import { AppError } from '#shared/errors/app.error';

const mapLocation = (location) => {
  if (!location) {
    return null;
  }

  return {
    id: location.id,
    code: location.code,
    name: location.name,
  };
};

const getTripState = (trip) => {
  if (trip.status === TRIP_STATUS.ASSIGNED) {
    return 'assigned';
  }

  if (trip.status === TRIP_STATUS.DEPARTED && trip.arrived_at) {
    return 'arrived';
  }

  return 'on_the_way';
};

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

    const shipment = row.shipment;

    shipmentsByBoxId[row.box_id].push({
      id: shipment.id,
      code: shipment.code,
      category: shipment.shipment_category,
      status: shipment.status,

      sender: {
        id: shipment.sender_id,
        name: shipment.sender_name,
      },

      recipient: {
        id: shipment.recipient_id,
        name: shipment.recipient_name,
        alias: shipment.recipient_alias,
      },

      origin_location: mapLocation(shipment.originLocation),

      destination_location: mapLocation(shipment.destinationLocation),

      item_count: shipment.items.length,

      items: shipment.items.map((item) => ({
        id: item.id,
        name: item.item_name,
        quantity: item.quantity,
        image_url: item.img_item_url,
      })),

      notes: shipment.notes,
      added_at: row.added_at,
      removed_at: row.removed_at,
    });
  }

  const activeTripsByDriverId = {};

  for (const driver of driverRows) {
    activeTripsByDriverId[driver.id] = [];
  }

  let assignedTripCount = 0;
  let onTheWayTripCount = 0;
  let arrivedTripCount = 0;

  for (const trip of activeTripRows) {
    const tripState = getTripState(trip);

    if (tripState === 'assigned') {
      assignedTripCount++;
    }

    if (tripState === 'on_the_way') {
      onTheWayTripCount++;
    }

    if (tripState === 'arrived') {
      arrivedTripCount++;
    }

    const mappedTrip = {
      id: trip.id,
      code: trip.code,
      status: trip.status,
      trip_state: tripState,

      box: trip.box
        ? {
            id: trip.box.id,
            code: trip.box.code,
            name: trip.box.name,
            status: trip.box.status,
            box_date: trip.box.box_date,
            shipment_count: shipmentsByBoxId[trip.box.id]?.length ?? 0,
            shipments: shipmentsByBoxId[trip.box.id] ?? [],
          }
        : null,

      from_location: mapLocation(trip.fromLocation),

      to_location: mapLocation(trip.toLocation),

      departed_at: trip.departed_at,
      arrived_at: trip.arrived_at,
      completed_at: trip.completed_at,
      created_at: trip.created_at,
    };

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
    const destinationLocation =
      request.driverTrip?.toLocation ?? request.box?.destinationLocation ?? null;

    pickupCancellationRequests.push({
      id: request.id,
      status: request.status,
      reason: request.reason,
      requested_at: request.requested_at,

      driver: request.driver
        ? {
            id: request.driver.id,
            name: request.driver.name,
          }
        : null,

      trip: {
        id: request.driverTrip?.id ?? null,
        code: request.driverTrip?.code ?? request.trip_code,
        status: request.driverTrip?.status ?? null,
      },

      box: request.box
        ? {
            id: request.box.id,
            code: request.box.code,
            name: request.box.name,
          }
        : null,

      destination_location: mapLocation(destinationLocation),
    });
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
