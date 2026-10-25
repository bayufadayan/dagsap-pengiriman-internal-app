import * as shipmentTrackingRepository from '#modules/shipment-tracking/shipment-tracking.repository';
import { SHIPMENT_TRACKING_EVENT } from '#shared/constants/enum.constants';

import * as deliveryProofRepository from './delivery-proof.repository.js';

export const getHistoryProofs = async (activities) => {
  const contexts = activities
    .filter((activity) => activity.occurredAt && activity.shipmentIds.length > 0)
    .map((activity) => {
      const time = new Date(activity.occurredAt).getTime();
      const start = new Date(Math.floor(time / 1000) * 1000);
      return { ...activity, start, end: new Date(start.getTime() + 1000) };
    });
  if (contexts.length === 0) return new Map();
  const [proofs, events] = await Promise.all([
    deliveryProofRepository.findHistoryProofCandidates(contexts),
    shipmentTrackingRepository.findHistoryProofEvents(contexts),
  ]);
  return selectHistoryProofs(contexts, proofs, events);
};

export const selectHistoryProofs = (contexts, proofs, events) => {
  const proofsByShipment = new Map();
  const eventsByShipment = new Map();
  for (const proof of proofs) {
    const rows = proofsByShipment.get(proof.shipment_id) ?? [];
    rows.push(proof);
    proofsByShipment.set(proof.shipment_id, rows);
  }
  for (const event of events) {
    const rows = eventsByShipment.get(event.shipment_id) ?? [];
    rows.push(event);
    eventsByShipment.set(event.shipment_id, rows);
  }
  const result = new Map();
  for (const context of contexts) {
    const candidates = [];
    const relatedProofs = [...new Set(context.shipmentIds)].flatMap(
      (id) => proofsByShipment.get(id) ?? []
    );
    for (const proof of relatedProofs) {
      const proofTime = new Date(proof.created_at).getTime();
      if (
        !context.actorIds.includes(proof.uploaded_by_id) ||
        proofTime < context.start.getTime() ||
        proofTime >= context.end.getTime()
      )
        continue;

      const matchingEvents = (eventsByShipment.get(proof.shipment_id) ?? []).filter(
        (event) => {
          const time = new Date(event.created_at).getTime();
          return (
            event.shipment_id === proof.shipment_id &&
            time >= context.start.getTime() &&
            time < context.end.getTime()
          );
        }
      );
      if (matchingEvents.length !== 1) continue;
      const event = matchingEvents[0];
      if (event.actor_id !== proof.uploaded_by_id) continue;
      if (context.tripId) {
        if (
          event.driver_trip_id !== context.tripId ||
          ![
            SHIPMENT_TRACKING_EVENT.AT_DESTINATION,
            SHIPMENT_TRACKING_EVENT.AT_TRANSIT,
          ].includes(event.event_type)
        )
          continue;
      } else {
        const metadata = event.metadata;
        if (
          event.event_type !== SHIPMENT_TRACKING_EVENT.HANDED_TO_RECIPIENT ||
          String(metadata?.courier_bag_id) !== String(context.id)
        )
          continue;
      }
      candidates.push(proof);
    }
    const urls = new Set(candidates.map((proof) => proof.file_url));
    const shipmentIds = candidates.map((proof) => proof.shipment_id);
    if (urls.size === 1 && new Set(shipmentIds).size === shipmentIds.length) {
      result.set(context.id, candidates[0]);
    }
  }
  return result;
};
