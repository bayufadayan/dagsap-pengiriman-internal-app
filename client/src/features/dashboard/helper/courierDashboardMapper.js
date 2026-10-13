export function mapCourierDashboardData(data) {
  const rows = Array.isArray(data?.shipments) ? data.shipments : [];

  return {
    location: data?.location ?? null,
    counts: {
      assigned: Number(data?.counts?.assigned ?? 0),
      accepted: Number(data?.counts?.accepted ?? 0),
      delivering: Number(data?.counts?.delivering ?? 0),
      delivered_today: Number(data?.counts?.delivered_today ?? 0),
    },
    shipments: rows.map((shipment) => ({
      id: shipment.id,
      code: shipment.code,
      category: shipment.category,
      bagStatus: shipment.bag_status,
      courierBagId: shipment.courier_bag_id,
      shipmentStatus: shipment.shipment_status,
      assignedAt: shipment.added_at,
      acceptedAt: shipment.accepted_at,
      deliveringAt: shipment.delivering_at,
      deliveredAt: shipment.delivered_at,
      sender: shipment.sender ?? null,
      recipient: shipment.recipient ?? null,
      destinationLocation: shipment.destination_location ?? null,
      itemCount: Number(shipment.item_count ?? 0),
      items: Array.isArray(shipment.items) ? shipment.items : [],
      notes: shipment.notes ?? null,
      deliveryProofUrl: shipment.delivery_proof?.file_url ?? null,
    })),
  };
}
