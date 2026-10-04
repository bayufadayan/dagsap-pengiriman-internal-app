export const MAX_VISIBLE_SHIPMENT_ITEMS = 30;
export const SHIPMENT_ITEMS_PER_COLUMN = MAX_VISIBLE_SHIPMENT_ITEMS / 2;

function fallback(value, fallbackValue = "-") {
  if (value === null || value === undefined || String(value).trim() === "") {
    return fallbackValue;
  }

  return String(value).trim();
}

function getLocationSubtitle(location) {
  if (!location) {
    return "";
  }

  return fallback(location.code, "");
}

export function getShipmentPdfData({ shipment, items = [] }) {
  const normalizedItems = Array.isArray(items) ? items : [];
  const visibleItems = normalizedItems.slice(0, MAX_VISIBLE_SHIPMENT_ITEMS);
  const shipmentCategory = String(shipment?.shipment_category ?? "")
    .trim()
    .toLowerCase();

  const isGoods = shipmentCategory === "goods" || shipmentCategory === "barang";
  const itemNoun = isGoods ? "barang" : "dokumen";

  const recipientAlias = String(shipment?.recipient?.alias ?? "").trim();
  const recipientName = fallback(shipment?.recipient?.name);
  const recipientValue = recipientAlias || recipientName;
  const recipientSubtitle = recipientAlias
    ? `Nama asli: ${recipientName}`
    : fallback(shipment?.recipient?.phone, "");

  return {
    shipmentCode: fallback(shipment?.code).toUpperCase(),
    notes: fallback(shipment?.notes, "Tidak ada catatan."),
    itemCount: normalizedItems.length,
    itemCountLabel: `${normalizedItems.length} ${itemNoun}`,
    itemListTitle: isGoods ? "Daftar Barang" : "Daftar Dokumen",
    showItemQuantity: isGoods,
    visibleItems,
    itemColumns: [
      visibleItems.slice(0, SHIPMENT_ITEMS_PER_COLUMN),

      visibleItems.slice(SHIPMENT_ITEMS_PER_COLUMN),
    ],
    infoBoxes: [
      {
        label: "ASAL",
        value: fallback(shipment?.origin_location?.name),
        subtitle: getLocationSubtitle(shipment?.origin_location),
      },

      {
        label: "TUJUAN",
        value: fallback(shipment?.destination_location?.name),
        subtitle: getLocationSubtitle(shipment?.destination_location),
      },

      {
        label: "PENGIRIM",
        value: fallback(shipment?.sender?.name),
        subtitle: fallback(shipment?.sender?.phone, ""),
      },

      {
        label: "PENERIMA",
        value: recipientValue,
        subtitle: recipientSubtitle,
      },
    ],
  };
}
