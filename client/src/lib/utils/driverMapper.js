export function getApiErrorMessage(error, fallback = "Terjadi kesalahan.") {
  return error?.response?.data?.message || error?.message || fallback;
}

export function formatDateTime(value) {
  if (!value) return "-";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "-";

  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

export function formatDate(value) {
  if (!value) return "-";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "-";

  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
  }).format(date);
}

export function getInitials(name = "") {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();
}

export function formatLocation(location) {
  if (!location) return "-";

  return [location.name, location.building, location.floor, location.room]
    .filter(Boolean)
    .join(" • ");
}

export function formatAddress(location) {
  if (!location) return "-";

  return [location.address, location.department].filter(Boolean).join(" • ") || "-";
}

export function getNextPendingRoute(routes = []) {
  return routes.find((route) => route.status !== "RECEIVED") || null;
}

export function getItemCodes(items = []) {
  return items.map((item) => item.item_code).filter(Boolean);
}

export function mapDriverTask(item) {
  const currentRoute = item.current_route;

  return {
    assignmentId: item.assignment_id,
    shipmentId: item.shipment_id,
    shipmentCode: item.shipment_code,
    title: item.title || "Tanpa Judul",
    description: item.description || "",
    status: item.status || "Pickup",
    rawAssignmentStatus: item.raw_assignment_status,
    rawShipmentStatus: item.raw_shipment_status,
    variant: item.variant || "warning",
    sender: item.sender || "-",
    senderPhone: item.sender_phone || "-",
    itemCount: item.item_count || 0,
    routeCount: item.route_count || 0,
    currentDestination: item.current_destination || "-",
    currentRoute,
    currentLocation: currentRoute?.location || null,
    assignedAt: item.assigned_at,
    pickupAt: item.pickup_at,
    completedAt: item.completed_at,
    action: item.action || "Lihat Detail",
  };
}

export function mapDriverTasksData(data = []) {
  return data.map(mapDriverTask);
}

export function getTaskCapabilities(taskDetail) {
  if (!taskDetail) {
    return {
      isCompleted: false,
      canPickup: false,
      canDelivery: false,
      canReportIssue: false,
    };
  }

  const assignmentStatus = taskDetail.assignment_status;
  const shipmentStatus = taskDetail.shipment?.status;

  const isCompleted =
    ["COMPLETED", "CANCELLED", "FAILED"].includes(assignmentStatus) ||
    ["COMPLETED", "CANCELLED", "FAILED"].includes(shipmentStatus);

  const canPickup =
    !isCompleted &&
    !taskDetail.pickup_at &&
    ["ASSIGNED", "PICKUP"].includes(assignmentStatus) &&
    ["DRIVER_ASSIGNED", "PENDING"].includes(shipmentStatus);

  const canDelivery =
    !isCompleted &&
    Boolean(taskDetail.pickup_at) &&
    ["IN_TRANSIT", "PARTIAL_DELIVERED"].includes(shipmentStatus);

  return {
    isCompleted,
    canPickup,
    canDelivery,
    canReportIssue: !isCompleted,
  };
}

export function extractItemCodeFromQr(rawValue = "") {
  const rawText = String(rawValue).trim();

  if (!rawText) return "";

  try {
    const parsedJson = JSON.parse(rawText);

    return (
      parsedJson.item_code ||
      parsedJson.itemCode ||
      parsedJson.code ||
      parsedJson.value ||
      rawText
    ).trim();
  } catch {
    // QR bukan JSON, lanjut cek URL atau plain text.
  }

  try {
    const parsedUrl = new URL(rawText);

    return (
      parsedUrl.searchParams.get("item_code") ||
      parsedUrl.searchParams.get("itemCode") ||
      parsedUrl.searchParams.get("code") ||
      rawText
    ).trim();
  } catch {
    return rawText;
  }
}
