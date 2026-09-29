import {
  countActiveOutgoingByUserId,
  countCompletedByUserId,
  countCreatedByUserId,
  countUnfinishedIncomingByUserId,
  findActiveOutgoingByUserId,
  findRecentOutgoingByUserId,
  findUnfinishedIncomingByUserId,
} from '#modules/shipment/shipment.repository';
import { findLatestTwoByShipmentIds } from '#modules/shipment-tracking/shipment-tracking.repository';
import { getNextStep } from '#modules/shipment-tracking/shipment-tracking.utils';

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
    countActiveOutgoingByUserId(userId),
    countUnfinishedIncomingByUserId(userId),
    countCompletedByUserId(userId),
    countCreatedByUserId(userId),
    findUnfinishedIncomingByUserId(userId),
    findRecentOutgoingByUserId(userId),
    findActiveOutgoingByUserId(userId),
  ]);

  const allShipments = incomingRows.concat(
    recentOutgoingRows,
    activeOutgoingRows
  );

  const shipmentIds = [];

  for (const shipment of allShipments) {
    if (!shipmentIds.includes(shipment.id)) {
      shipmentIds.push(shipment.id);
    }
  }
  const eventsByShipmentId = await findLatestTwoByShipmentIds(shipmentIds);

  const mapShipmentCard = (shipment) => {
    const events = eventsByShipmentId[shipment.id] ?? [];
    const latestEvent = events.length > 0 ? events[events.length - 1] : null;

    return {
      id: shipment.id,
      code: shipment.code,
      sender: {
        id: shipment.sender_id,
        name: shipment.sender_name,
      },
      recipient: {
        id: shipment.recipient_id,
        name: shipment.recipient_name,
      },
      origin_location: shipment.originLocation,
      destination_location: shipment.destinationLocation,
      current_location: shipment.currentLocation,
      category: shipment.shipment_category,
      notes: shipment.notes,
      status: shipment.status,
      item_count: shipment.items.length,
      total_quantity: shipment.items.reduce(
        (total, item) => total + item.quantity,
        0
      ),
      items: shipment.items.map((item) => ({
        id: item.id,
        name: item.item_name,
        quantity: item.quantity,
        image_url: item.img_item_url,
        description: item.description,
        position: item.position,
      })),
      tracking_preview: {
        events,
        next_step: getNextStep(shipment, latestEvent),
      },
      created_at: shipment.created_at,
    };
  };

  return {
    counts: {
      active_outgoing: activeOutgoing,
      incoming_unfinished: incomingUnfinished,
      completed_total: completedTotal,
      total_created: totalCreated,
    },
    incoming_shipments: incomingRows.map(mapShipmentCard),
    my_shipments: recentOutgoingRows.map(mapShipmentCard),
    tracking_panel: {
      outgoing: {
        total: activeOutgoing,
        has_more: activeOutgoing > activeOutgoingRows.length,
        shipments: activeOutgoingRows.map(mapShipmentCard),
      },
      incoming: {
        total: incomingUnfinished,
        has_more: incomingUnfinished > incomingRows.length,
        shipments: incomingRows.map(mapShipmentCard),
      },
    },
  };
};
