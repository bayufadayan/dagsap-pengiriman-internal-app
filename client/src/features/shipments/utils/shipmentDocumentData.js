import { getLocationName } from "./locationHelpers";

export const MAX_VISIBLE_SHIPMENT_ITEMS = 30;
export const SHIPMENT_ITEMS_PER_COLUMN = MAX_VISIBLE_SHIPMENT_ITEMS / 2;

function formatLocation(location) {
  const name = getLocationName(location);
  const code = typeof location === "object" ? location?.code : "";

  return code ? `${name} (${code})` : name;
}

export function getShipmentDocumentData(shipment) {
  const items = Array.isArray(shipment?.items) ? shipment.items : [];
  const visibleItems = items.slice(0, MAX_VISIBLE_SHIPMENT_ITEMS);
  const recipientAlias = String(shipment?.recipient_alias || "").trim();
  const shipmentCategory = String(shipment?.shipment_category || "")
    .trim()
    .toLowerCase();
  const isGoods = shipmentCategory === "goods" || shipmentCategory === "barang";
  const itemNoun = isGoods ? "barang" : "dokumen";

  return {
    destination: formatLocation(shipment?.destinationLocation),
    itemColumns: [
      visibleItems.slice(0, SHIPMENT_ITEMS_PER_COLUMN),
      visibleItems.slice(SHIPMENT_ITEMS_PER_COLUMN),
    ],
    itemCount: items.length,
    itemCountLabel: `${items.length} ${itemNoun}`,
    itemListTitle: isGoods ? "Daftar Barang" : "Daftar Dokumen",
    legalRecipientName: recipientAlias ? shipment?.recipient_name : "",
    notes: shipment?.notes || "Tidak ada catatan.",
    origin: formatLocation(shipment?.originLocation),
    recipient: recipientAlias || shipment?.recipient_name || "-",
    sender: shipment?.sender_name || "-",
    shipmentCode: String(shipment?.code || "-").toUpperCase(),
    showItemQuantity: isGoods,
    visibleItems,
  };
}
