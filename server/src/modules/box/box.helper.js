// --------- INTERNAL MAPPERS ---------
const mapDriverTrip = (trip) => {
  if (!trip) {
    return null;
  }

  return {
    id: trip.id,
    code: trip.code,
    status: trip.status,
    driver: trip.driver
      ? {
          id: trip.driver.id,
          name: trip.driver.name,
          phone: trip.driver.phone,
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

// --------- SERVICE HELPER ---------

export const mapBox = (box, shipmentCount) => {
  return {
    id: box.id,
    code: box.code,
    name: box.name,
    box_date: box.box_date,
    status: box.status,
    shipment_count: shipmentCount,
    location: mapLocation(box.location),
    destination_location: mapLocation(box.destinationLocation),
    driver_trip: mapDriverTrip(box.driverTrip),
    locked_at: box.locked_at,
    picked_up_at: box.picked_up_at,
    completed_at: box.completed_at,
    created_at: box.created_at,
    updated_at: box.updated_at,
  };
};

export const mapIncoming = (trip, shipmentCount, arrivalStatus) => {
  return {
    box: {
      id: trip.box.id,
      code: trip.box.code,
      name: trip.box.name,
      status: trip.box.status,
      box_date: trip.box.box_date,
      shipment_count: shipmentCount,
    },
    trip: mapDriverTrip(trip),
    arrival_status: arrivalStatus,
  };
};
