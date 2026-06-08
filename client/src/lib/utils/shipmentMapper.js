import { formatDate, formatDateTime } from "@/lib/utils/date";

export const SHIPMENT_STATUS_LABEL = {
  PENDING: "Menunggu",
  ASSIGNED: "Ditugaskan",
  DRIVER_ASSIGNED: "Driver Ditugaskan",
  IN_TRANSIT: "Dalam Perjalanan",
  PARTIAL_DELIVERED: "Sebagian Selesai",
  DELIVERED: "Terkirim",
  COMPLETED: "Selesai",
  CANCELLED: "Dibatalkan",
  DELAYED: "Tertunda",
  FAILED: "Gagal",
  ISSUE_REPORTED: "Bermasalah",
};

export const ROUTE_STATUS_LABEL = {
  PENDING: "Menunggu",
  IN_TRANSIT: "Dalam Perjalanan",
  DELIVERED: "Sudah Diantar",
  RECEIVED: "Diterima",
  COMPLETED: "Selesai",
  CANCELLED: "Dibatalkan",
};

export function getShipmentStatusLabel(status) {
  return SHIPMENT_STATUS_LABEL[status] || status || "-";
}

export function getRouteStatusLabel(status) {
  return ROUTE_STATUS_LABEL[status] || getShipmentStatusLabel(status);
}

export function getShipmentStatusVariant(status) {
  if (["PENDING", "ASSIGNED", "DRIVER_ASSIGNED"].includes(status)) return "warning";
  if (["COMPLETED", "RECEIVED"].includes(status)) return "success";
  if (["CANCELLED", "FAILED", "DELAYED", "ISSUE_REPORTED"].includes(status)) return "danger";

  return "primary";
}

export function getIncomingStatusVariant(status, routeStatus) {
  if (status === "RECEIVED" || routeStatus === "RECEIVED") return "success";
  if (["CANCELLED", "FAILED", "DELAYED", "ISSUE_REPORTED"].includes(status)) return "danger";
  if (routeStatus === "DELIVERED") return "primary";

  return "purple";
}

export function getShipmentCurrentRouteText(status) {
  if (status === "PENDING") return "Menunggu admin";
  if (["ASSIGNED", "DRIVER_ASSIGNED"].includes(status)) return "Menunggu pickup driver";
  if (status === "IN_TRANSIT") return "Dalam perjalanan";
  if (status === "PARTIAL_DELIVERED") return "Sebagian tujuan selesai";
  if (status === "COMPLETED") return "Pengiriman selesai";
  if (status === "CANCELLED") return "Pengiriman dibatalkan";
  if (status === "DELAYED") return "Pengiriman tertunda";
  if (status === "FAILED") return "Pengiriman gagal";

  return "Sedang diproses";
}

function asArray(value) {
  return Array.isArray(value) ? value : [];
}

function getActiveAssignment(item) {
  const assignments = asArray(item?.assignments);

  return (
    assignments.find(
      (assignment) => !["CANCELLED", "COMPLETED", "FAILED"].includes(assignment?.status),
    ) ||
    assignments[0] ||
    null
  );
}

function getShipmentFromIncoming(item) {
  return item?.route?.shipment || item?.shipment || item || {};
}

function getRouteFromIncoming(item) {
  return item?.route || item?.routes?.[0] || {};
}

function getIncomingStatusLabel(item) {
  const route = getRouteFromIncoming(item);
  const shipment = getShipmentFromIncoming(item);

  if (item?.status === "RECEIVED" || route?.status === "RECEIVED") return "Diterima";
  if (["CANCELLED", "FAILED", "DELAYED", "ISSUE_REPORTED"].includes(shipment?.status)) {
    return "Bermasalah";
  }
  if (route?.status === "DELIVERED") return "Menunggu Konfirmasi";

  return "Menunggu";
}

export function mapShipmentCard(item = {}) {
  const activeAssignment = getActiveAssignment(item);

  return {
    id: item.id,
    detailId: item.id ?? item.shipment_code,
    shipment_code: item.shipment_code,
    title: item.title || "Tanpa judul",
    description: item.description,
    status: getShipmentStatusLabel(item.status),
    rawStatus: item.status,
    statusVariant: getShipmentStatusVariant(item.status),
    itemCount: item.itemCount ?? item.items?.length ?? 0,
    routeCount: item.routeCount ?? item.routes?.length ?? 0,
    currentRoute: getShipmentCurrentRouteText(item.status),
    driver: activeAssignment?.driver?.fullname || null,
    time: formatDateTime(item.createdAt),
    type: item.status === "CANCELLED" ? "cancelled" : "package",
  };
}

export function mapIncomingCard(item = {}) {
  const route = getRouteFromIncoming(item);
  const shipment = getShipmentFromIncoming(item);
  const location = route?.location || {};
  const statusLabel = getIncomingStatusLabel(item);
  const statusVariant = getIncomingStatusVariant(shipment?.status || item?.status, route?.status);
  const items = asArray(item?.items);

  return {
    dbId: shipment?.id,
    recipientId: item?.id,
    routeId: item?.route_id || route?.id,
    id: item?.id,
    detailId: item?.id,
    shipmentCode: shipment?.shipment_code || "-",
    title: shipment?.title || "Tanpa judul",
    shipmentTitle: shipment?.title || "Tanpa judul",
    status: statusLabel,
    rawStatus: shipment?.status,
    recipientStatus: item?.status,
    routeStatus: route?.status,
    statusVariant,
    sender: shipment?.creator?.fullname || "-",
    itemCount: items.length || shipment?.itemCount || 0,
    currentPosition: `Rute Ke-${route?.route_order || "-"} (${location?.name || "Tujuan"})`,
    locationName: location?.name || "-",
    eta:
      item?.received_at || route?.receive_at
        ? formatDate(item?.received_at || route?.receive_at)
        : route?.status === "DELIVERED"
          ? "Menunggu konfirmasi"
          : "Menunggu update",
    type: items[0]?.item_type === "DOCUMENT" ? "document" : "package",
  };
}

export function buildShipmentSummary(shipments = []) {
  return {
    aktif: shipments.filter((item) =>
      ["ASSIGNED", "DRIVER_ASSIGNED", "IN_TRANSIT", "PARTIAL_DELIVERED"].includes(item.status),
    ).length,
    menunggu: shipments.filter((item) => item.status === "PENDING").length,
    selesai: shipments.filter((item) => item.status === "COMPLETED").length,
    dibatalkan: shipments.filter((item) => item.status === "CANCELLED").length,
  };
}

export function buildIncomingSummary(incoming = []) {
  return {
    menunggu: incoming.filter((item) => !["Diterima", "Bermasalah"].includes(item.status)).length,
    diterima: incoming.filter((item) => item.status === "Diterima").length,
    bermasalah: incoming.filter((item) => item.status === "Bermasalah").length,
  };
}
