function asArray(value) {
  return Array.isArray(value) ? value : [];
}

function mapIncomingBox(incoming) {
  const trip = incoming?.trip ?? {};

  return {
    ...incoming,
    id: trip.id ?? incoming?.box?.id,
    code: trip.code ?? incoming?.box?.code,
    trip_state: incoming?.arrival_status ?? trip.trip_state ?? trip.status ?? "on_the_way",
    driver: trip.driver ?? null,
    from_location: trip.from_location ?? null,
    to_location: trip.to_location ?? null,
    departed_at: trip.departed_at ?? null,
    arrived_at: trip.arrived_at ?? null,
    completed_at: trip.completed_at ?? null,
  };
}

export function mapPicManageData(data) {
  return {
    location: data?.location ?? null,
    boxes: {
      active: asArray(data?.boxes?.active),
      picked_up: asArray(data?.boxes?.picked_up),
      arrived: asArray(data?.boxes?.arrived),
      completed: asArray(data?.boxes?.completed),
    },
    incoming: {
      active: asArray(data?.incoming?.active).map(mapIncomingBox),
      completed: asArray(data?.incoming?.completed).map(mapIncomingBox),
    },
  };
}

export function mapPicDriverMonitoringData(data) {
  const drivers = asArray(data?.drivers);
  const activeTrips = drivers.flatMap((driver) => asArray(driver?.active_trips));

  return {
    location: data?.location ?? null,
    summary: {
      drivers: {
        total: data?.summary?.drivers?.total ?? drivers.length,
        available:
          data?.summary?.drivers?.available ??
          drivers.filter((driver) => driver.status === "available").length,
        busy:
          data?.summary?.drivers?.busy ??
          drivers.filter((driver) => driver.status === "busy").length,
      },
      active_trips: {
        total: data?.summary?.active_trips?.total ?? activeTrips.length,
        assigned:
          data?.summary?.active_trips?.assigned ??
          activeTrips.filter((trip) => trip.trip_state === "assigned").length,
        on_the_way:
          data?.summary?.active_trips?.on_the_way ??
          activeTrips.filter((trip) => trip.trip_state === "on_the_way").length,
        arrived:
          data?.summary?.active_trips?.arrived ??
          activeTrips.filter((trip) => trip.trip_state === "arrived").length,
      },
    },
    drivers,
    pickup_cancellation_requests: asArray(data?.pickup_cancellation_requests),
  };
}

export function mapPicShipmentQueueData(data) {
  const readyForBox = asArray(data?.ready_for_box);
  const readyToReceive = asArray(data?.ready_to_receive);

  return {
    location: data?.location ?? null,
    summary: {
      total: data?.summary?.total ?? readyForBox.length + readyToReceive.length,
      ready_for_box: data?.summary?.ready_for_box ?? readyForBox.length,
      ready_to_receive: data?.summary?.ready_to_receive ?? readyToReceive.length,
    },
    ready_for_box: readyForBox,
    ready_to_receive: readyToReceive,
  };
}

export function mapPicBoxShipmentsData(data) {
  return {
    box: data?.box ?? null,
    shipments: asArray(data?.shipments),
  };
}
