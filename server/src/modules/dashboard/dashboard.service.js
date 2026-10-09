import * as boxShipmentRepository from '#modules/box-shipment/box-shipment.repository';
import * as courierBagRepository from '#modules/courier-bag/courier-bag.repository';
import * as deliveryProofRepository from '#modules/delivery-proof/delivery-proof.repository';
import * as driverTripRepository from '#modules/driver-trip/driver-trip.repository';
import * as locationRepository from '#modules/location/location.repository';
import { mapShipmentCard } from '#modules/shipment/shipment.helper';
import * as shipmentRepository from '#modules/shipment/shipment.repository';
import * as shipmentTrackingRepository from '#modules/shipment-tracking/shipment-tracking.repository';
import * as userRepository from '#modules/user/user.repository';
import { COURIER_BAG_STATUS } from '#shared/constants/enum.constants';
import { AppError } from '#shared/errors/app.error';
import { getOperationalDate } from '#shared/utils/operational-date';

export const getUserDashboardService = async (userId) => {
  const [
    activeOutgoing,
    incomingUnfinished,
    completedTotal,
    totalCreated,
    incomingRows,
    recentOutgoingRows,
    activeOutgoingRows,
  ] = await Promise.all([
    shipmentRepository.countActiveOutgoingByUserId(userId),
    shipmentRepository.countUnfinishedIncomingByUserId(userId),
    shipmentRepository.countCompletedByUserId(userId),
    shipmentRepository.countCreatedByUserId(userId),
    shipmentRepository.findUnfinishedIncomingByUserId(userId),
    shipmentRepository.findRecentOutgoingByUserId(userId),
    shipmentRepository.findActiveOutgoingByUserId(userId),
  ]);

  console.log('incomingRows:', incomingRows.length);
  console.log('recentOutgoingRows:', recentOutgoingRows.length);
  console.log('activeOutgoingRows:', activeOutgoingRows.length);
  const allShipments = incomingRows.concat(recentOutgoingRows, activeOutgoingRows);

  const shipmentIds = [];

  for (const shipment of allShipments) {
    if (!shipmentIds.includes(shipment.id)) {
      shipmentIds.push(shipment.id);
    }
  }
  const eventsByShipmentId =
    await shipmentTrackingRepository.findLatestTwoByShipmentIds(shipmentIds);
  const mapWithEvents = (shipment) =>
    mapShipmentCard(shipment, eventsByShipmentId[shipment.id] ?? []);

  return {
    counts: {
      active_outgoing: activeOutgoing,
      incoming_unfinished: incomingUnfinished,
      completed_total: completedTotal,
      total_created: totalCreated,
    },
    incoming_shipments: incomingRows.map(mapWithEvents),
    my_shipments: recentOutgoingRows.map(mapWithEvents),
    tracking_panel: {
      outgoing: {
        total: activeOutgoing,
        has_more: activeOutgoing > activeOutgoingRows.length,
        shipments: activeOutgoingRows.map(mapWithEvents),
      },
      incoming: {
        total: incomingUnfinished,
        has_more: incomingUnfinished > incomingRows.length,
        shipments: incomingRows.map(mapWithEvents),
      },
    },
  };
};

export const getDriverDashboardService = async (userId) => {
  const [assignedRows, carryingRows, completedRows, completedTotal] = await Promise.all([
    driverTripRepository.findAssignedByDriverUserId(userId),
    driverTripRepository.findCarryingByDriverUserId(userId),
    driverTripRepository.findRecentCompletedByDriverUserId(userId, 6),
    driverTripRepository.countCompletedByDriverUserId(userId),
  ]);
  const activeBoxIds = [];

  for (const trip of assignedRows) {
    activeBoxIds.push(trip.box.id);
  }

  for (const trip of carryingRows) {
    if (!activeBoxIds.includes(trip.box.id)) {
      activeBoxIds.push(trip.box.id);
    }
  }

  const completedBoxIds = completedRows.map((trip) => trip.box.id);
  const [activeCountRows, completedCountRows, completedBoxShipmentRows] = await Promise.all(
    [
      boxShipmentRepository.countShipmentsByBoxIds(activeBoxIds, true),

      boxShipmentRepository.countShipmentsByBoxIds(completedBoxIds, false),

      boxShipmentRepository.findByBoxIds(completedBoxIds),
    ]
  );

  const shipmentCountByBoxId = {};

  for (const row of activeCountRows) {
    shipmentCountByBoxId[row.box_id] = Number(row.shipment_count);
  }

  for (const row of completedCountRows) {
    shipmentCountByBoxId[row.box_id] = Number(row.shipment_count);
  }
  const firstShipmentByBoxId = {};

  for (const row of completedBoxShipmentRows) {
    if (!firstShipmentByBoxId[row.box_id]) {
      firstShipmentByBoxId[row.box_id] = row.shipment_id;
    }
  }

  const firstShipmentIds = Object.values(firstShipmentByBoxId);
  const proofRows = await deliveryProofRepository.findByShipmentIds(firstShipmentIds);
  const proofUrlByShipmentId = {};

  for (const proof of proofRows) {
    if (!proofUrlByShipmentId[proof.shipment_id]) {
      proofUrlByShipmentId[proof.shipment_id] = proof.file_url;
    }
  }

  const mapDriverBox = (trip, includeDeliveryProof = false) => {
    const box = {
      id: trip.box.id,
      code: trip.box.code,
      name: trip.box.name,
      status: trip.box.status,
      box_date: trip.box.box_date,
      shipment_count: shipmentCountByBoxId[trip.box.id] ?? 0,
      location: trip.fromLocation
        ? {
            id: trip.fromLocation.id,
            code: trip.fromLocation.code,
            name: trip.fromLocation.name,
          }
        : null,

      destination_location: trip.toLocation
        ? {
            id: trip.toLocation.id,
            code: trip.toLocation.code,
            name: trip.toLocation.name,
          }
        : null,
    };

    if (includeDeliveryProof) {
      const shipmentId = firstShipmentByBoxId[trip.box.id];
      box.delivery_proof_url = proofUrlByShipmentId[shipmentId] ?? null;
    }

    return {
      trip: {
        id: trip.id,
        code: trip.code,
        status: trip.status,
        departed_at: trip.departed_at,
        arrived_at: trip.arrived_at,
        completed_at: trip.completed_at,
      },

      box,

      driver: trip.driver
        ? {
            id: trip.driver.id,
            name: trip.driver.name,
          }
        : null,

      kenek: trip.kenek
        ? {
            id: trip.kenek.id,
            name: trip.kenek.name,
          }
        : null,
    };
  };

  return {
    counts: {
      assigned: assignedRows.length,
      carrying: carryingRows.length,
      completed_total: completedTotal,
    },
    assigned_boxes: assignedRows.map((trip) => mapDriverBox(trip)),
    carrying_boxes: carryingRows.map((trip) => mapDriverBox(trip)),
    recent_completed_boxes: completedRows.map((trip) => mapDriverBox(trip, true)),
  };
};

export const getCourierDashboardService = async (courierId) => {
  const courier = await userRepository.findById(courierId);

  if (!courier) {
    throw new AppError('Kurir tidak ditemukan', 404);
  }

  if (!courier.default_location_id) {
    throw new AppError('Lokasi akun kurir belum tersedia', 400);
  }

  const location = await locationRepository.findById(courier.default_location_id, {
    attributes: ['id', 'code', 'name'],
  });

  if (!location) {
    throw new AppError('Lokasi akun kurir tidak ditemukan', 404);
  }

  const operationalDate = getOperationalDate();
  const startOfDay = new Date(`${operationalDate}T00:00:00+07:00`);
  const endOfDay = new Date(startOfDay.getTime() + 24 * 60 * 60 * 1000);
  const rows = await courierBagRepository.findCourierDashboardRows({
    courierId,
    startOfDay,
    endOfDay,
  });
  const shipmentIds = rows.map((row) => row.shipment_id);
  const proofRows = await deliveryProofRepository.findByShipmentIds(shipmentIds);
  const proofByShipmentId = {};

  for (const proof of proofRows) {
    if (!proofByShipmentId[proof.shipment_id]) {
      proofByShipmentId[proof.shipment_id] = proof;
    }
  }

  let assigned = 0;
  let accepted = 0;
  let delivering = 0;
  let deliveredToday = 0;
  const shipments = [];

  for (const row of rows) {
    if (row.status === COURIER_BAG_STATUS.ASSIGNED) {
      assigned++;
    }

    if (row.status === COURIER_BAG_STATUS.ACCEPTED) {
      accepted++;
    }

    if (row.status === COURIER_BAG_STATUS.DELIVERING) {
      delivering++;
    }

    if (row.status === COURIER_BAG_STATUS.DELIVERED) {
      deliveredToday++;
    }

    const shipment = row.shipment;
    const proof = proofByShipmentId[shipment.id] ?? null;

    shipments.push({
      id: shipment.id,
      code: shipment.code,
      category: shipment.shipment_category,
      bag_status: row.status,
      courier_bag_id: row.id,
      sender: {
        id: shipment.sender_id,
        name: shipment.sender_name,
        phone: shipment.sender_phone,
      },
      recipient: {
        id: shipment.recipient_id,
        name: shipment.recipient_name,
        alias: shipment.recipient_alias,
        phone: shipment.recipient_phone,
      },
      destination_location: shipment.destinationLocation
        ? {
            id: shipment.destinationLocation.id,
            code: shipment.destinationLocation.code,
            name: shipment.destinationLocation.name,
          }
        : null,
      item_count: shipment.items?.length ?? 0,
      items: (shipment.items ?? []).map((item) => ({
        id: item.id,
        position: item.position,
        name: item.item_name,
        quantity: item.quantity,
        description: item.description,
        image_url: item.img_item_url,
      })),
      shipment_status: shipment.status,
      notes: shipment.notes,
      added_at: row.added_at,
      accepted_at: row.accepted_at,
      delivering_at: row.delivering_at,
      delivered_at: row.delivered_at,
      delivery_proof: proof
        ? {
            id: proof.id,
            file_url: proof.file_url,
            created_at: proof.created_at,
          }
        : null,
    });
  }

  return {
    location: {
      id: location.id,
      code: location.code,
      name: location.name,
    },
    counts: {
      assigned,
      accepted,
      delivering,
      delivered_today: deliveredToday,
    },
    shipments,
  };
};
