function formatDateTime(value) {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);

  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function normalizeQueueShipment(shipment) {
  const categoryLabels = {
    document: "Dokumen",
    goods: "Barang",
  };

  return {
    ...shipment,
    id: shipment.id,
    code: shipment.code,
    recipient: shipment.recipient_name || shipment.recipient?.name || "Penerima tidak tersedia",
    sender: shipment.originLocation?.name || shipment.sender_name || "Lokasi asal",
    senderName: shipment.sender_name || shipment.sender?.name || "Pengirim tidak tersedia",
    destination: shipment.destinationLocation?.name || "Lokasi tujuan",
    time: formatDateTime(shipment.created_at),
    type: categoryLabels[shipment.shipment_category] || "Shipment",
    canEnterBox: Boolean(shipment.can_enter_box),
  };
}

export function normalizeShipmentQueue(payload = {}) {
  return {
    readyForBox: (payload.ready_for_box || []).map(normalizeQueueShipment),
    readyToReceive: (payload.ready_to_receive || []).map(normalizeQueueShipment),
  };
}
