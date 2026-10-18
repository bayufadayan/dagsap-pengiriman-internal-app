import * as boxShipmentRepository from '#modules/box-shipment/box-shipment.repository';
import * as deliveryProofRepository from '#modules/delivery-proof/delivery-proof.repository';
import * as locationRepository from '#modules/location/location.repository';
import { findById as findLocationById } from '#modules/location/location.repository';
import { mapShipmentCard } from '#modules/shipment/shipment.helper';
import * as shipmentRepository from '#modules/shipment/shipment.repository';
import * as shipmentTrackingRepository from '#modules/shipment-tracking/shipment-tracking.repository';
import { getNextStep } from '#modules/shipment-tracking/shipment-tracking.utils';
import * as userRepository from '#modules/user/user.repository';
import { SHIPMENT_STATUS, SHIPMENT_TRACKING_EVENT } from '#shared/constants/enum.constants';
import { AppError } from '#shared/errors/app.error';

export const getMyShipmentsService = async (userId, { page, limit, ...filters }) => {
  const offset = (page - 1) * limit;

  const { rows, count } = await shipmentRepository.findAndCountOutgoingByUserId(userId, {
    ...filters,
    limit,
    offset,
  });

  const shipmentIds = rows.map((shipment) => shipment.id);
  const eventsByShipmentId =
    await shipmentTrackingRepository.findLatestTwoByShipmentIds(shipmentIds);

  const mappedRows = rows.map((shipment) => {
    const events = eventsByShipmentId[shipment.id] ?? [];

    return mapShipmentCard(shipment, events);
  });

  return {
    rows: mappedRows,
    pagination: {
      page,
      limit,
      totalData: count,
      totalPage: Math.ceil(count / limit),
    },
  };
};

export const getIncomingShipmentsService = async (userId, { page, limit, ...filters }) => {
  const offset = (page - 1) * limit;

  const { rows, count } = await shipmentRepository.findAndCountIncomingByUserId(userId, {
    ...filters,
    limit,
    offset,
  });

  const shipmentIds = rows.map((shipment) => shipment.id);
  const eventsByShipmentId =
    await shipmentTrackingRepository.findLatestTwoByShipmentIds(shipmentIds);

  const mappedRows = rows.map((shipment) => {
    const events = eventsByShipmentId[shipment.id] ?? [];

    return mapShipmentCard(shipment, events);
  });

  return {
    rows: mappedRows,
    pagination: {
      page,
      limit,
      totalData: count,
      totalPage: Math.ceil(count / limit),
    },
  };
};

export const getShipmentOperationModeService = async (originLocationId) => {
  const location = await findLocationById(originLocationId);

  if (!location) {
    throw new AppError('Lokasi asal tidak ditemukan', 404);
  }

  return location.operation_mode;
};

export const getShipmentDetailByIdService = async (shipmentId) => {
  const shipment = await shipmentRepository.findShipmentDetailById(shipmentId);

  if (!shipment) {
    throw new AppError('Pengiriman tidak ditemukan', 404);
  }

  return shipment;
};

export const getShipmentDetailForViewByIdService = async (shipmentId) => {
  const shipment = await shipmentRepository.findShipmentDetailById(shipmentId);
  if (!shipment) {
    throw new AppError('Pengiriman tidak ditemukan', 404);
  }

  const trackingLogs = await shipmentTrackingRepository.findAllByShipmentId(shipmentId);
  const latestTracking =
    trackingLogs.length > 0 ? trackingLogs[trackingLogs.length - 1] : null;

  const originLocationId = shipment.origin_location_id;
  const destinationLocationId = shipment.destination_location_id;
  const routeLocationIds = [originLocationId];
  for (const tracking of trackingLogs) {
    if (!tracking.to_location_id) continue;
    if (tracking.to_location_id === destinationLocationId) continue;
    const lastLocationId = routeLocationIds[routeLocationIds.length - 1];

    if (tracking.to_location_id !== lastLocationId) {
      routeLocationIds.push(tracking.to_location_id);
    }
  }
  routeLocationIds.push(destinationLocationId);
  const currentLocationIndex = routeLocationIds.findIndex(
    (locationId) => locationId === shipment.current_location_id
  );
  const isDelivered = shipment.status === SHIPMENT_STATUS.DELIVERED;
  const locations = await locationRepository.findAllByIds(routeLocationIds);
  const route = routeLocationIds.map((locationId, index) => {
    const location = locations.find((item) => item.id === locationId);
    const isFirst = index === 0;
    const isLast = index === routeLocationIds.length - 1;

    let label;

    if (isFirst) {
      label = 'Asal';
    } else if (isLast) {
      label = 'Tujuan Akhir';
    } else if (index === currentLocationIndex + 1) {
      label = 'Transit Selanjutnya';
    } else {
      label = `Transit ${index}`;
    }

    let status;

    if (isDelivered || index < currentLocationIndex) {
      status = 'passed';
    } else if (index === currentLocationIndex) {
      status = 'current';
    } else if (index === currentLocationIndex + 1) {
      status = 'next';
    } else {
      status = 'upcoming';
    }

    let line = null;

    if (!isLast) {
      if (isDelivered || index < currentLocationIndex) {
        line = 'solid';
      } else if (
        index === currentLocationIndex &&
        latestTracking?.to_location_id === routeLocationIds[index + 1]
      ) {
        line = 'moving';
      } else {
        line = 'suggested';
      }
    }

    return {
      id: index,
      location_id: locationId,
      label: label,
      place: location.name,
      status: status,
      line: line,
    };
  });

  const actorIds = [];
  for (const tracking of trackingLogs) {
    if (tracking.actor_id && !actorIds.includes(tracking.actor_id)) {
      actorIds.push(tracking.actor_id);
    }
  }
  const actors = await userRepository.findAllByIds(actorIds);

  const tracking = trackingLogs.map((tracking, index) => {
    const actor = actors.find((user) => user.id === tracking.actor_id);

    return {
      id: tracking.id,
      title: tracking.title,
      description: tracking.description,
      actor: actor?.name ?? null,
      event_type: tracking.event_type,
      status: index === trackingLogs.length - 1 ? 'latest' : 'passed',
      created_at: tracking.created_at,
    };
  });

  const nextStep = getNextStep(shipment, latestTracking);
  if (nextStep) {
    tracking.push({
      id: 'suggestion',
      title: nextStep.title,
      description: nextStep.description,
      actor: nextStep.actor,
      event_type: null,
      status: 'suggestion',
      created_at: null,
    });
  }

  const items = shipment.items.map((item) => {
    return {
      id: item.id,
      position: item.position,
      name: item.item_name,
      quantity: item.quantity,
      description: item.description,
      image_url: item.img_item_url,
    };
  });

  const deliveryProofRows = await deliveryProofRepository.findAllByShipmentId(shipmentId);
  const deliveryProofs = deliveryProofRows.map((proof) => {
    return {
      id: proof.id,
      uploaded_by: proof.uploadedBy?.name ?? null,
      file_url: proof.file_url,
      notes: proof.notes,
    };
  });

  const canConfirmReceipt =
    shipment.status === SHIPMENT_STATUS.AT_DESTINATION &&
    shipment.current_location_id === shipment.destination_location_id &&
    shipment.current_box_id === null &&
    shipment.current_driver_trip_id === null &&
    !shipment.confirmed_at &&
    latestTracking.event_type !== SHIPMENT_TRACKING_EVENT.INTERNAL_COURIER_ASSIGNED;

  return {
    shipment: {
      id: shipment.id,
      code: shipment.code,
      sender: {
        id: shipment.sender_id,
        name: shipment.sender_name,
        phone: shipment.sender_phone,
      },
      recipient: {
        id: shipment.recipient_id,
        name: shipment.recipient_name,
        phone: shipment.recipient_phone,
        alias: shipment.recipient_alias,
      },
      shipment_category: shipment.shipment_category,
      item_count: shipment.items.length,
      status: shipment.status,
      is_round_trip: shipment.is_round_trip,
      notes: shipment.notes,
      origin_location: shipment.originLocation
        ? {
            id: shipment.originLocation.id,
            code: shipment.originLocation.code,
            name: shipment.originLocation.name,
          }
        : null,
      destination_location: shipment.destinationLocation
        ? {
            id: shipment.destinationLocation.id,
            code: shipment.destinationLocation.code,
            name: shipment.destinationLocation.name,
          }
        : null,
      current_location: shipment.currentLocation
        ? {
            id: shipment.currentLocation.id,
            code: shipment.currentLocation.code,
            name: shipment.currentLocation.name,
          }
        : null,
      current_box: shipment.currentBox
        ? {
            id: shipment.currentBox.id,
            code: shipment.currentBox.code,
            name: shipment.currentBox.name,
          }
        : null,
      current_driver_trip: shipment.currentDriverTrip
        ? {
            id: shipment.currentDriverTrip.id,
            code: shipment.currentDriverTrip.code,
            driver: shipment.currentDriverTrip.driver
              ? {
                  id: shipment.currentDriverTrip.driver.id,
                  name: shipment.currentDriverTrip.driver.name,
                  location: shipment.currentDriverTrip.driver.defaultLocation
                    ? {
                        id: shipment.currentDriverTrip.driver.defaultLocation.id,
                        code: shipment.currentDriverTrip.driver.defaultLocation.code,
                        name: shipment.currentDriverTrip.driver.defaultLocation.name,
                      }
                    : null,
                }
              : null,
          }
        : null,
      latest_tracking: latestTracking
        ? {
            id: latestTracking.id,
            event_type: latestTracking.event_type,
            title: latestTracking.title,
            description: latestTracking.description,
          }
        : null,
      created_at: shipment.created_at,
      updated_at: shipment.updated_at,
      confirmed_at: shipment.confirmed_at,
      completed_at: shipment.completed_at,
      can_confirm_receipt: canConfirmReceipt,
    },
    route: route,
    tracking: tracking,
    items: {
      total: shipment.items.length,
      category: shipment.shipment_category,
      data: items,
    },
    delivery_proof: deliveryProofs,
  };
};

export const getShipmentTrackingByCodeService = async (shipmentCode) => {
  const shipmentRow = await shipmentRepository.findShipmentByCode(shipmentCode);
  if (!shipmentRow) {
    throw new AppError('Pengiriman tidak ditemukan', 404);
  }

  const detail = await getShipmentDetailForViewByIdService(shipmentRow.id);
  const boxHistoryRows = await boxShipmentRepository.findHistoryByShipmentId(
    shipmentRow.id
  );

  const boxes = boxHistoryRows
    .filter((row) => row.box)
    .map((row) => {
      return {
        code: row.box.code,
        name: row.box.name,
        status: row.box.status,
      };
    });

  const tripRows = boxHistoryRows
    .map((row) => row.box?.driverTrip)
    .filter(Boolean)
    .sort((a, b) => {
      return new Date(a.created_at) - new Date(b.created_at);
    });

  const trips = tripRows.map((trip) => {
    const from = trip.fromLocation?.name ?? null;
    const to = trip.toLocation?.name ?? null;

    return {
      code: trip.code,
      name: from && to ? `Trip ${from} - ${to}` : trip.code,
      status: trip.status,
      from,
      to,
      departed_at: trip.departed_at,
      arrived_at: trip.arrived_at,
      completed_at: trip.completed_at,
      driver: trip.driver
        ? {
            name: trip.driver.name,
            location: trip.driver.defaultLocation?.name ?? null,
          }
        : null,
    };
  });

  const proofs = detail.delivery_proof;

  return {
    shipment: {
      id: detail.shipment.id,
      code: detail.shipment.code,
      status: detail.shipment.status,
      shipment_category: detail.shipment.shipment_category,
      item_count: detail.shipment.item_count,
      notes: detail.shipment.notes,
      sender_name: detail.shipment.sender.name,
      recipient_name: detail.shipment.recipient.name,
      recipient_alias: detail.shipment.recipient.alias,
      origin_location: detail.shipment.origin_location?.name ?? null,
      destination_location: detail.shipment.destination_location?.name ?? null,
    },
    route: detail.route,
    tracking: detail.tracking,
    box_history: {
      total: boxes.length,
      boxes,
    },
    trip_history: {
      total: trips.length,
      trips,
    },
    delivery_proofs: {
      total: proofs.length,
      proofs,
    },
  };
};

export const getShipmentBoxQueueService = async (userId) => {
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

  const shipmentRows = await shipmentRepository.findBoxQueueByLocationId(location.id);

  const readyForBox = [];
  const readyToReceive = [];

  for (const shipment of shipmentRows) {
    const mappedShipment = {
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

      origin_location: shipment.originLocation
        ? {
            id: shipment.originLocation.id,
            code: shipment.originLocation.code,
            name: shipment.originLocation.name,
          }
        : null,

      destination_location: shipment.destinationLocation
        ? {
            id: shipment.destinationLocation.id,
            code: shipment.destinationLocation.code,
            name: shipment.destinationLocation.name,
          }
        : null,

      current_location: shipment.currentLocation
        ? {
            id: shipment.currentLocation.id,
            code: shipment.currentLocation.code,
            name: shipment.currentLocation.name,
          }
        : null,

      item_count: shipment.items.length,

      items: shipment.items.map((item) => ({
        id: item.id,
        name: item.item_name,
        quantity: item.quantity,
        image_url: item.img_item_url,
      })),

      notes: shipment.notes,
      created_at: shipment.created_at,
    };

    const isAtDestination = shipment.destination_location_id === location.id;

    if (isAtDestination && shipment.status === SHIPMENT_STATUS.AT_DESTINATION) {
      readyToReceive.push(mappedShipment);
      continue;
    }

    if (
      !isAtDestination &&
      [SHIPMENT_STATUS.PENDING, SHIPMENT_STATUS.AT_TRANSIT].includes(shipment.status)
    ) {
      readyForBox.push(mappedShipment);
    }
  }

  return {
    location: {
      id: location.id,
      code: location.code,
      name: location.name,
    },

    summary: {
      total: readyForBox.length + readyToReceive.length,
      ready_for_box: readyForBox.length,
      ready_to_receive: readyToReceive.length,
    },

    ready_for_box: readyForBox,
    ready_to_receive: readyToReceive,
  };
};

// KODE SUDAH BANYAK (USAHAKAN BUAT FILE BARU, MAX = 700)
