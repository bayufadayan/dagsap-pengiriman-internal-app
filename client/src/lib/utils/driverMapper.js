export function getApiErrorMessage(error, fallback = "Terjadi kesalahan.") {
  return error?.response?.data?.message || error?.message || fallback;
}

export function formatDateTime(value, fallback = "-") {
  if (!value) return fallback;

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return fallback;

  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

export function formatDate(value, fallback = "-") {
  if (!value) return fallback;

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return fallback;

  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
  }).format(date);
}

export function getInitials(name = "") {
  return String(name)
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();
}

export function formatLocation(location) {
  if (!location) return "-";

  return [location.name, location.code ? `(${location.code})` : ""].filter(Boolean).join(" ");
}

export function formatAddress(location) {
  if (!location) return "-";

  return [location.address, location.department].filter(Boolean).join(" • ") || "-";
}

export function normalizeStatus(status) {
  return String(status || "")
    .trim()
    .toUpperCase();
}

export function getAssignmentStatusLabel(status) {
  const map = {
    ASSIGNED: "Pickup",
    IN_PROGRESS: "Delivery",
    COMPLETED: "Selesai",
    CANCELLED: "Dibatalkan",
  };

  return map[normalizeStatus(status)] || status || "-";
}

export function getShipmentStatusLabel(status) {
  const map = {
    PENDING: "Menunggu",
    DRIVER_ASSIGNED: "Driver Ditugaskan",
    ON_DELIVERY: "Dalam Pengiriman",
    PARTIAL_DELIVERED: "Terkirim Sebagian",
    COMPLETED: "Selesai",
    CANCELLED: "Dibatalkan",
  };

  return map[normalizeStatus(status)] || status || "-";
}

export function getRouteStatusLabel(status) {
  const map = {
    PENDING: "Menunggu",
    IN_PROGRESS: "Dalam Proses",
    DELIVERED: "Sudah Diantar",
    RECEIVED: "Diterima",
  };

  return map[normalizeStatus(status)] || status || "-";
}

export function getItemStatusLabel(status) {
  const map = {
    PENDING: "Menunggu",
    PICKED_UP: "Sudah Pickup",
    DELIVERED: "Sudah Diantar",
    RECEIVED: "Diterima",
    RETURNED: "Dikembalikan",
  };

  return map[normalizeStatus(status)] || status || "-";
}

export function getStatusVariant(status) {
  const normalizedStatus = normalizeStatus(status);

  if (["COMPLETED", "DELIVERED", "RECEIVED", "SELESAI"].includes(normalizedStatus)) {
    return "success";
  }

  if (["CANCELLED", "FAILED", "DAMAGED", "MISSING", "ISSUE_REPORTED"].includes(normalizedStatus)) {
    return "danger";
  }

  if (
    ["IN_PROGRESS", "ON_DELIVERY", "PARTIAL_DELIVERED", "IN_TRANSIT", "DELIVERY"].includes(
      normalizedStatus,
    )
  ) {
    return "primary";
  }

  return "warning";
}

export function getTaskStatusMeta(assignment = {}) {
  const assignmentStatus = normalizeStatus(assignment.status || assignment.rawAssignmentStatus);
  const shipmentStatus = normalizeStatus(
    assignment.shipment?.status || assignment.rawShipmentStatus,
  );
  const hasPickup = Boolean(assignment.pickup_at || assignment.pickupAt);

  if (assignmentStatus === "COMPLETED" || shipmentStatus === "COMPLETED") {
    return {
      label: "Selesai",
      variant: "success",
      action: "Lihat Riwayat",
      step: "DONE",
    };
  }

  if (assignmentStatus === "CANCELLED" || shipmentStatus === "CANCELLED") {
    return {
      label: "Dibatalkan",
      variant: "danger",
      action: "Lihat Detail",
      step: "CANCELLED",
    };
  }

  if (
    hasPickup ||
    assignmentStatus === "IN_PROGRESS" ||
    ["ON_DELIVERY", "PARTIAL_DELIVERED"].includes(shipmentStatus)
  ) {
    return {
      label: "Delivery",
      variant: "primary",
      action: "Lanjut Delivery",
      step: "DELIVERY",
    };
  }

  return {
    label: "Pickup",
    variant: "warning",
    action: "Mulai Pickup",
    step: "PICKUP",
  };
}

export function getShipmentFromTask(taskDetail) {
  return taskDetail?.shipment || taskDetail?.assignment?.shipment || null;
}

export function getRoutesFromTask(taskDetail) {
  const shipment = getShipmentFromTask(taskDetail);
  const routes = Array.isArray(shipment?.routes)
    ? shipment.routes
    : Array.isArray(taskDetail?.routes)
      ? taskDetail.routes
      : [];

  return [...routes].sort((firstRoute, secondRoute) => {
    const firstOrder = Number(firstRoute?.route_order ?? firstRoute?.order ?? 0);
    const secondOrder = Number(secondRoute?.route_order ?? secondRoute?.order ?? 0);
    return firstOrder - secondOrder;
  });
}

export function getRecipientsFromRoute(route) {
  return Array.isArray(route?.recipients) ? route.recipients : [];
}

export function getItemsFromRecipient(recipient) {
  return Array.isArray(recipient?.items) ? recipient.items : [];
}

export function getItemRouteForRoute(item, routeId) {
  const itemRoutes = Array.isArray(item?.itemRoutes) ? item.itemRoutes : [];

  return (
    itemRoutes.find((itemRoute) => String(itemRoute.route_id) === String(routeId)) ||
    itemRoutes[0] ||
    null
  );
}

export function getItemsForRoute(route) {
  return getRecipientsFromRoute(route).flatMap((recipient) =>
    getItemsFromRecipient(recipient).map((item) => ({
      ...item,
      route,
      routeId: route?.id,
      recipient,
      itemRoute: getItemRouteForRoute(item, route?.id),
    })),
  );
}

export function getTaskItems(taskDetail) {
  const routes = getRoutesFromTask(taskDetail);
  const items = routes.flatMap(getItemsForRoute);
  const seenCodes = new Set();

  return items.filter((item) => {
    const key = item?.item_code || item?.id;

    if (!key) return false;
    if (seenCodes.has(key)) return false;

    seenCodes.add(key);
    return true;
  });
}

export function getRouteItems(taskDetail, routeId) {
  const route = getRoutesFromTask(taskDetail).find((item) => String(item.id) === String(routeId));

  if (!route) return [];

  return getItemsForRoute(route);
}

export function isItemPickupScanned(item) {
  if (item?.itemRoute?.is_scanned_pickup) return true;

  return (
    Array.isArray(item?.itemRoutes) &&
    item.itemRoutes.some((itemRoute) => itemRoute?.is_scanned_pickup)
  );
}

export function isItemDeliveryScanned(item, routeId) {
  const itemRoute = getItemRouteForRoute(item, routeId || item?.routeId);

  return Boolean(itemRoute?.is_scanned_delivery);
}

export function getItemCodes(items = []) {
  return [...new Set(items.map((item) => item?.item_code).filter(Boolean))];
}

export function getPickupProgress(taskDetail, scannedCodes = []) {
  const items = getTaskItems(taskDetail);
  const requiredCodes = getItemCodes(items);
  const scannedSet = new Set(scannedCodes);
  const completedCodes = requiredCodes.filter(
    (code) =>
      scannedSet.has(code) ||
      items.some((item) => item.item_code === code && isItemPickupScanned(item)),
  );

  return {
    items,
    requiredCodes,
    completedCodes,
    missingCodes: requiredCodes.filter((code) => !completedCodes.includes(code)),
    isComplete: requiredCodes.length > 0 && completedCodes.length === requiredCodes.length,
  };
}

export function getDeliveryProgress(taskDetail, routeId, scannedCodes = []) {
  const items = getRouteItems(taskDetail, routeId);
  const requiredCodes = getItemCodes(items);
  const scannedSet = new Set(scannedCodes);
  const completedCodes = requiredCodes.filter(
    (code) =>
      scannedSet.has(code) ||
      items.some((item) => item.item_code === code && isItemDeliveryScanned(item, routeId)),
  );

  return {
    items,
    requiredCodes,
    completedCodes,
    missingCodes: requiredCodes.filter((code) => !completedCodes.includes(code)),
    isComplete: requiredCodes.length > 0 && completedCodes.length === requiredCodes.length,
  };
}

export function getNextDeliveryRoute(taskDetail) {
  const routes = getRoutesFromTask(taskDetail);

  return (
    routes.find((route) => !["DELIVERED", "RECEIVED"].includes(normalizeStatus(route?.status))) ||
    routes[0] ||
    null
  );
}

export function getNextPendingRoute(routes = []) {
  return (
    [...routes]
      .sort(
        (firstRoute, secondRoute) =>
          Number(firstRoute?.route_order ?? 0) - Number(secondRoute?.route_order ?? 0),
      )
      .find((route) => !["DELIVERED", "RECEIVED"].includes(normalizeStatus(route?.status))) || null
  );
}

export function getRouteProgress(route) {
  const items = getItemsForRoute(route);
  const totalItems = items.length;
  const pickupCount = items.filter(isItemPickupScanned).length;
  const deliveryCount = items.filter((item) => isItemDeliveryScanned(item, route?.id)).length;

  return {
    totalItems,
    pickupCount,
    deliveryCount,
    isPickupComplete: totalItems > 0 && pickupCount === totalItems,
    isDeliveryComplete: totalItems > 0 && deliveryCount === totalItems,
  };
}

export function getTaskCapabilities(taskDetail) {
  if (!taskDetail) {
    return {
      isCompleted: false,
      isCancelled: false,
      hasPickup: false,
      canPickup: false,
      canDelivery: false,
      canReportIssue: false,
    };
  }

  const assignmentStatus = normalizeStatus(taskDetail.status || taskDetail.assignment_status);
  const shipmentStatus = normalizeStatus(taskDetail.shipment?.status);
  const isCompleted = assignmentStatus === "COMPLETED" || shipmentStatus === "COMPLETED";
  const isCancelled = assignmentStatus === "CANCELLED" || shipmentStatus === "CANCELLED";
  const hasPickup = Boolean(taskDetail.pickup_at);
  const isFinal = isCompleted || isCancelled;

  return {
    isCompleted,
    isCancelled,
    hasPickup,
    canPickup:
      !isFinal &&
      !hasPickup &&
      ["ASSIGNED", "PENDING", "DRIVER_ASSIGNED", ""].includes(assignmentStatus || shipmentStatus),
    canDelivery:
      !isFinal &&
      hasPickup &&
      ["IN_PROGRESS", "ON_DELIVERY", "PARTIAL_DELIVERED", "DRIVER_ASSIGNED", "PENDING"].some(
        (status) => assignmentStatus === status || shipmentStatus === status,
      ),
    canReportIssue: !isFinal,
  };
}

export function mapDriverTask(item = {}) {
  const shipment = item.shipment ?? {};
  const routes = Array.isArray(shipment.routes) ? shipment.routes : [];
  const currentRoute = item.current_route || getNextPendingRoute(routes) || routes[0] || null;
  const meta = getTaskStatusMeta(item);
  const routeCount = Number(
    shipment.routeCount ?? item.routeCount ?? item.route_count ?? routes.length ?? 0,
  );
  const itemCount = Number(
    shipment.itemCount ??
      item.itemCount ??
      item.item_count ??
      routes.reduce((total, route) => total + getItemsForRoute(route).length, 0) ??
      0,
  );

  return {
    id: item.id,
    assignmentId: item.id ?? item.assignment_id,
    shipmentId: shipment.id ?? item.shipment_id,
    shipmentCode: shipment.shipment_code ?? item.shipment_code ?? "-",
    shipment_code: shipment.shipment_code ?? item.shipment_code ?? "-",
    title: shipment.title || item.title || "Tanpa Judul",
    description: shipment.description || item.description || "",
    status: meta.label,
    rawAssignmentStatus: item.status ?? item.raw_assignment_status,
    rawShipmentStatus: shipment.status ?? item.raw_shipment_status,
    variant: meta.variant,
    sender: shipment.creator?.fullname || item.sender || item.assignedBy?.fullname || "-",
    senderPhone: shipment.creator?.phone || item.sender_phone || "-",
    itemCount,
    item_count: itemCount,
    routeCount,
    route_count: routeCount,
    currentDestination:
      item.current_destination ||
      (currentRoute
        ? `Rute ${currentRoute.route_order || "-"} • ${currentRoute.location?.name || "Tujuan"}`
        : "Belum ada rute"),
    currentRoute,
    currentLocation: currentRoute?.location || null,
    assignedAt: item.assigned_at,
    pickupAt: item.pickup_at,
    completedAt: item.completed_at,
    finishedAt: item.finished_at || item.completed_at || item.updatedAt,
    cancellationReason: item.cancellation_reason,
    action: item.action || meta.action,
    time: formatDateTime(item.assigned_at || item.createdAt),
  };
}

export function mapDriverTasksData(data = []) {
  return Array.isArray(data) ? data.map(mapDriverTask) : [];
}

export function extractItemCodeFromQr(rawValue = "") {
  const rawText = String(rawValue).trim();

  if (!rawText) return "";

  try {
    const parsedJson = JSON.parse(rawText);
    const jsonCode =
      parsedJson.item_code || parsedJson.itemCode || parsedJson.code || parsedJson.value;

    if (jsonCode) return String(jsonCode).trim();
  } catch {
    // QR bukan JSON, lanjut cek URL atau plain text.
  }

  try {
    const parsedUrl = new URL(rawText);
    const urlCode =
      parsedUrl.searchParams.get("item_code") ||
      parsedUrl.searchParams.get("itemCode") ||
      parsedUrl.searchParams.get("code");

    if (urlCode) return urlCode.trim();

    const fileName = decodeURIComponent(parsedUrl.pathname.split("/").filter(Boolean).pop() || "");
    const codeFromFileName = fileName.replace(/-qrcode\.(png|jpg|jpeg|webp)$/i, "");

    if (/^(DOCU|PACK)-/i.test(codeFromFileName)) return codeFromFileName.trim();
  } catch {
    // Bukan absolute URL, lanjut regex plain text.
  }

  const fileName = rawText.split("/").filter(Boolean).pop() || rawText;
  const codeFromFileName = fileName.replace(/-qrcode\.(png|jpg|jpeg|webp)$/i, "");

  if (/^(DOCU|PACK)-/i.test(codeFromFileName)) return codeFromFileName.trim();

  const codeMatch = rawText.match(/(?:DOCU|PACK)-\d{8}-\d{4}-\d{2}/i);

  return (codeMatch?.[0] || rawText).trim();
}

export function buildDeliveryProofTempId(routeId = "route") {
  return `delivery-proof-${String(routeId).slice(0, 8)}-${Date.now()}`;
}
