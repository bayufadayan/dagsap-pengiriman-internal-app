import { formatDate, formatDateTime } from "@/lib/utils/date";

export const SHIPMENT_STATUS_LABEL = {
  PENDING: "Menunggu",
  DRIVER_ASSIGNED: "Driver Ditugaskan",
  IN_TRANSIT: "Dalam Perjalanan",
  PARTIAL_DELIVERED: "Sebagian Selesai",
  COMPLETED: "Selesai",
  CANCELLED: "Dibatalkan",
};

export function getShipmentStatusLabel(status) {
  return SHIPMENT_STATUS_LABEL[status] || status || "-";
}

export function getShipmentStatusVariant(status) {
  if (status === "PENDING") return "warning";
  if (status === "COMPLETED") return "success";
  if (status === "CANCELLED") return "danger";

  return "primary";
}

export function getShipmentCurrentRouteText(status) {
  if (status === "PENDING") return "Menunggu admin";
  if (status === "DRIVER_ASSIGNED") return "Menunggu pickup driver";
  if (status === "IN_TRANSIT") return "Dalam perjalanan";
  if (status === "PARTIAL_DELIVERED") return "Sebagian tujuan selesai";
  if (status === "COMPLETED") return "Pengiriman selesai";
  if (status === "CANCELLED") return "Pengiriman dibatalkan";

  return "Sedang diproses";
}

export function mapShipmentCard(item) {
  const activeAssignment = item.assignments?.find(
    (assignment) => assignment.status !== "CANCELLED",
  );

  return {
    id: item.id,
    shipment_code: item.shipment_code,
    title: item.title,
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

export function mapIncomingCard(item) {
  const route = item.routes?.[0] || {};

  let statusLabel = "Menunggu";
  let variant = "purple";

  if (route.status === "RECEIVED") {
    statusLabel = "Diterima";
    variant = "success";
  } else if (item.status === "CANCELLED" || item.status === "DELAYED") {
    statusLabel = "Bermasalah";
    variant = "danger";
  }

  return {
    dbId: item.id,
    routeId: route.id,
    id: item.shipment_code,
    title: item.title,
    status: statusLabel,
    rawStatus: item.status,
    routeStatus: route.status,
    statusVariant: variant,
    sender: item.creator?.fullname || "Admin",
    itemCount: item.itemCount ?? item.items?.length ?? 0,
    currentPosition: `Rute Ke-${route.route_order || "-"} (${route.location?.name || "Tujuan"})`,
    eta: route.status === "RECEIVED" ? formatDate(route.receive_at) : "Menunggu update",
    type: "package",
  };
}

export function buildShipmentSummary(shipments = []) {
  return {
    aktif: shipments.filter((item) =>
      ["DRIVER_ASSIGNED", "IN_TRANSIT", "PARTIAL_DELIVERED"].includes(item.status),
    ).length,
    menunggu: shipments.filter((item) => item.status === "PENDING").length,
    selesai: shipments.filter((item) => item.status === "COMPLETED").length,
    dibatalkan: shipments.filter((item) => item.status === "CANCELLED").length,
  };
}

export function buildIncomingSummary(incoming = []) {
  return {
    menunggu: incoming.filter((item) => item.routeStatus !== "RECEIVED").length,
    diterima: incoming.filter((item) => item.routeStatus === "RECEIVED").length,
    bermasalah: incoming.filter((item) => ["CANCELLED", "DELAYED"].includes(item.rawStatus)).length,
  };
}
