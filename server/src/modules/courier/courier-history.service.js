import * as courierBagRepository from '#modules/courier-bag/courier-bag.repository';
import { getHistoryProofs } from '#modules/delivery-proof/delivery-proof.helper';
import { getHistoryPagination } from '#shared/utils/history-query';

export const getCourierHistoryService = async (courierId, query) => {
  const { rows, count } = await courierBagRepository.findCourierHistory({
    ...query,
    courierId,
  });
  const proofs = await getHistoryProofs(
    rows.map((row) => ({
      id: row.id,
      shipmentIds: [row.shipment_id],
      actorIds: [courierId],
      occurredAt: row.delivered_at,
    }))
  );
  return {
    rows: rows.map((row) => {
      const shipment = row.shipment;
      const proof = proofs.get(row.id);
      return {
        id: shipment.id,
        code: shipment.code,
        category: shipment.shipment_category,
        courier_bag_id: row.id,
        bag_status: row.status,
        shipment_status: shipment.status,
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
        notes: shipment.notes,
        added_at: row.added_at,
        accepted_at: row.accepted_at,
        delivering_at: row.delivering_at,
        delivered_at: row.delivered_at,
        delivery_proof: proof
          ? {
              id: proof.id,
              file_url: proof.file_url,
              notes: proof.notes,
              created_at: proof.created_at,
            }
          : null,
      };
    }),
    pagination: getHistoryPagination(query.page, query.limit, count),
  };
};
