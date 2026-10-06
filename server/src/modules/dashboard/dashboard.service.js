import { mapShipmentCard } from '#modules/shipment/shipment.helper';
import * as shipmentRepository from '#modules/shipment/shipment.repository';
import * as shipmentTrackingRepository from '#modules/shipment-tracking/shipment-tracking.repository';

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
