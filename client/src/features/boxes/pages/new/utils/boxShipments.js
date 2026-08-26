const CATEGORY_ALIASES = {
  document: "document",
  dokumen: "document",
  goods: "goods",
  barang: "goods",
};

function resolveDestinationName(shipment) {
  const destinationRelation = shipment?.destinationLocation || shipment?.destination_location;
  if (destinationRelation && typeof destinationRelation === "object") {
    return destinationRelation.name || "";
  }

  return shipment?.destination_location_name || "";
}

export function normalizeBoxShipmentEntry(entry) {
  const shipment = entry?.shipment || entry || {};
  const rawCategory = String(shipment.shipment_category || entry?.shipment_category || "").toLowerCase();

  return {
    id: shipment.id || entry?.shipment_id || entry?.id,
    code: shipment.code || "-",
    recipient: shipment.recipient_name || shipment.recipient?.name || "Tidak tersedia",
    sender: shipment.sender_name || shipment.sender?.name || "Tidak tersedia",
    destination: resolveDestinationName(shipment),
    type: CATEGORY_ALIASES[rawCategory] || "",
    destinationLocationId: shipment.destination_location_id || "",
  };
}

export function normalizeBoxShipmentEntries(entries = []) {
  return entries.map(normalizeBoxShipmentEntry);
}
