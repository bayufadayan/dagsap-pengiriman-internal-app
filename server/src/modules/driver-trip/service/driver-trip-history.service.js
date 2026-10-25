import * as boxShipmentRepository from '#modules/box-shipment/box-shipment.repository';
import { getHistoryProofs } from '#modules/delivery-proof/delivery-proof.helper';
import { getHistoryPagination } from '#shared/utils/history-query';

import * as driverTripRepository from '../driver-trip.repository.js';

export const getDriverTripHistoryService = async (userId, query) => {
  const { rows, count } = await driverTripRepository.findDriverTripHistory({
    ...query,
    userId,
  });
  const boxIds = rows.map((trip) => trip.box.id);
  const [countRows, relations] = await Promise.all([
    boxShipmentRepository.countShipmentsByBoxIds(boxIds, false),
    boxShipmentRepository.findByBoxIds(boxIds),
  ]);
  const counts = new Map(countRows.map((row) => [row.box_id, Number(row.shipment_count)]));
  const shipmentIdsByBox = new Map();
  for (const relation of relations) {
    const ids = shipmentIdsByBox.get(relation.box_id) ?? [];
    ids.push(relation.shipment_id);
    shipmentIdsByBox.set(relation.box_id, ids);
  }
  const proofs = await getHistoryProofs(
    rows.map((trip) => ({
      id: trip.id,
      tripId: trip.id,
      shipmentIds: shipmentIdsByBox.get(trip.box.id) ?? [],
      actorIds: [trip.driver_id, trip.kenek_id].filter(Boolean),
      occurredAt: trip.arrived_at,
    }))
  );
  const mapLocation = (location) =>
    location ? { id: location.id, code: location.code, name: location.name } : null;
  return {
    rows: rows.map((trip) => {
      const proof = proofs.get(trip.id);
      return {
        trip: {
          id: trip.id,
          code: trip.code,
          trip_type: trip.trip_type,
          status: trip.status,
          my_role: trip.driver_id === userId ? 'driver' : 'kenek',
          departed_at: trip.departed_at,
          arrived_at: trip.arrived_at,
          completed_at: trip.completed_at,
        },
        driver: trip.driver ? { id: trip.driver.id, name: trip.driver.name } : null,
        kenek: trip.kenek ? { id: trip.kenek.id, name: trip.kenek.name } : null,
        box: {
          id: trip.box.id,
          code: trip.box.code,
          name: trip.box.name,
          status: trip.box.status,
          box_date: trip.box.box_date,
          shipment_count: counts.get(trip.box.id) ?? 0,
          location: mapLocation(trip.box.location),
          destination_location: mapLocation(trip.box.destinationLocation),
        },
        delivery_proof: proof
          ? { id: proof.id, file_url: proof.file_url, created_at: proof.created_at }
          : null,
      };
    }),
    pagination: getHistoryPagination(query.page, query.limit, count),
  };
};
