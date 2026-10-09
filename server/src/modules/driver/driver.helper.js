import { TRIP_STATUS } from '#shared/constants/enum.constants';

export const mapLocation = (location) => {
  if (!location) {
    return null;
  }

  return {
    id: location.id,
    code: location.code,
    name: location.name,
  };
};

export const getTripState = (trip) => {
  if (trip.status === TRIP_STATUS.ASSIGNED) {
    return 'assigned';
  }

  if (trip.status === TRIP_STATUS.DEPARTED && trip.arrived_at) {
    return 'arrived';
  }

  return 'on_the_way';
};

export const mapBoxShipment = (row) => {
  const shipment = row.shipment;

  return {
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
  };
};

export const mapMonitoringTrip = (trip, shipmentsByBoxId) => {
  const tripState = getTripState(trip);

  return {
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
};

export const mapPickupCancellationRequest = (request) => {
  const destinationLocation =
    request.driverTrip?.toLocation ?? request.box?.destinationLocation ?? null;

  return {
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
  };
};
