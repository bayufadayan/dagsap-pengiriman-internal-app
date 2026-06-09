import {
  DEFAULT_ADMIN_DASHBOARD_DATA,
  DEFAULT_DRIVER_DASHBOARD_DATA,
  DEFAULT_USER_DASHBOARD_DATA,
} from "@/lib/constants/defaultValues";
import { mapShipmentCard } from "@/lib/utils/shipmentMapper";

function unwrapApiData(queryData) {
  return queryData?.data ?? queryData ?? null;
}

function toNumber(value, fallback = 0) {
  const number = Number(value);
  return Number.isFinite(number) ? number : fallback;
}

function asArray(value) {
  return Array.isArray(value) ? value : [];
}

function formatDashboardDateTime(value, fallback = "-") {
  if (!value) return fallback;

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return fallback;

  return date.toLocaleString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function getStatusVariant(status) {
  const map = {
    PENDING: "warning",
    ASSIGNED: "warning",
    PICKUP: "warning",
    DRIVER_ASSIGNED: "warning",
    IN_TRANSIT: "primary",
    PARTIAL_DELIVERED: "primary",
    DELIVERED: "primary",
    COMPLETED: "success",
    RECEIVED: "success",
    CANCELLED: "danger",
    FAILED: "danger",
    DELAYED: "danger",
    ISSUE_REPORTED: "danger",
  };

  return map[status] || "secondary";
}

function getAssignmentStatusLabel(status) {
  const map = {
    PENDING: "Menunggu",
    ASSIGNED: "Pickup",
    PICKUP: "Pickup",
    DRIVER_ASSIGNED: "Pickup",
    IN_TRANSIT: "Diantar",
    PARTIAL_DELIVERED: "Diantar",
    COMPLETED: "Selesai",
    CANCELLED: "Dibatalkan",
    FAILED: "Gagal",
    DELAYED: "Tertunda",
    ISSUE_REPORTED: "Bermasalah",
  };

  return map[status] || status || "-";
}

function getRouteDisplayText(route) {
  if (!route) return "Belum ada rute";

  const locationName = route.location?.name || "Tujuan";
  const routeOrder = route.route_order || "-";

  return `Rute ${routeOrder} • ${locationName}`;
}

function getNextDriverRoute(routes = []) {
  return (
    routes.find((route) => !["DELIVERED", "RECEIVED", "COMPLETED"].includes(route?.status)) ||
    routes[0] ||
    null
  );
}

function mapDashboardIncomingCard(item) {
  const route = item?.route ?? item?.routes?.[0] ?? {};
  const shipment = route?.shipment ?? item?.shipment ?? item ?? {};
  const location = route?.location ?? item?.location ?? {};
  const items = asArray(item?.items);
  const shipmentCode = shipment?.shipment_code || item?.shipment_code || "-";

  const isReceived = item?.status === "RECEIVED" || route?.status === "RECEIVED";
  const isReadyToConfirm = route?.status === "DELIVERED" && item?.status !== "RECEIVED";
  const isProblem = ["CANCELLED", "FAILED", "DELAYED", "ISSUE_REPORTED"].includes(shipment?.status);

  return {
    id: item?.id || shipmentCode,
    detailId: item?.id || shipmentCode,
    recipientId: item?.id,
    routeId: item?.route_id || route?.id,
    shipmentCode,
    shipmentTitle: shipment?.title || "Tanpa Judul",
    title: shipment?.title || "Tanpa Judul",
    status: isReceived
      ? "Diterima"
      : isProblem
        ? "Bermasalah"
        : isReadyToConfirm
          ? "Menunggu Konfirmasi"
          : "Menunggu",
    rawStatus: shipment?.status,
    routeStatus: route?.status,
    statusVariant: isReceived
      ? "success"
      : isProblem
        ? "danger"
        : isReadyToConfirm
          ? "primary"
          : "purple",
    sender: shipment?.creator?.fullname || "-",
    itemCount: toNumber(item?.itemCount ?? items.length),
    locationName: location?.name || "-",
    currentPosition: getRouteDisplayText(route),
    eta: isReceived
      ? formatDashboardDateTime(item?.received_at || route?.receive_at)
      : isReadyToConfirm
        ? "Menunggu konfirmasi"
        : "Menunggu update",
    type: "package",
  };
}

function mapDashboardDriverAssignment(item) {
  const shipment = item?.shipment ?? {};
  const routes = asArray(shipment?.routes ?? item?.routes);
  const currentRoute = item?.current_route ?? getNextDriverRoute(routes);
  const location = currentRoute?.location ?? item?.currentLocation ?? null;
  const assignmentId = item?.id ?? item?.assignment_id;
  const assignmentStatus = item?.raw_assignment_status ?? item?.status;
  const shipmentStatus = shipment?.status ?? item?.raw_shipment_status;
  const statusLabel =
    item?.status && item?.assignment_id
      ? item.status
      : getAssignmentStatusLabel(assignmentStatus || shipmentStatus);
  const shipmentCode = shipment?.shipment_code ?? item?.shipment_code ?? "-";
  const itemCount = toNumber(
    shipment?.itemCount ?? shipment?.items?.length ?? item?.itemCount ?? item?.item_count ?? 0,
  );
  const routeCount = toNumber(
    shipment?.routeCount ?? item?.routeCount ?? item?.route_count ?? routes.length,
  );

  return {
    id: assignmentId,
    assignmentId,
    shipmentId: shipment?.id ?? item?.shipment_id,
    shipmentCode,
    shipment_code: shipmentCode,
    title: shipment?.title || item?.title || "Tanpa Judul",
    description: shipment?.description || item?.description || "",
    status: statusLabel,
    rawAssignmentStatus: assignmentStatus,
    rawShipmentStatus: shipmentStatus,
    variant: item?.variant || getStatusVariant(assignmentStatus || shipmentStatus),
    sender: shipment?.creator?.fullname || item?.sender || item?.assignedBy?.fullname || "-",
    senderPhone: shipment?.creator?.phone || item?.sender_phone || "-",
    itemCount,
    item_count: itemCount,
    routeCount,
    route_count: routeCount,
    currentDestination: item?.current_destination || getRouteDisplayText(currentRoute),
    currentRoute,
    currentLocation: location,
    assignedAt: item?.assigned_at,
    pickupAt: item?.pickup_at,
    completedAt: item?.completed_at,
    finishedAt: item?.finished_at || item?.completed_at || item?.updatedAt,
    cancellationReason: item?.cancellation_reason,
    action: item?.action || (assignmentStatus === "COMPLETED" ? "Lihat Riwayat" : "Lihat Detail"),
    time: formatDashboardDateTime(item?.assigned_at || item?.createdAt),
  };
}

export function normalizeUserDashboardData(queryData) {
  const data = unwrapApiData(queryData);

  if (!data?.summary) {
    return DEFAULT_USER_DASHBOARD_DATA;
  }

  const summary = data.summary;
  const rawShipments = asArray(data.shipments?.shipments ?? data.recentShipments ?? data.shipments);
  const rawIncoming = asArray(data.incoming?.incoming ?? data.recentIncoming ?? data.incoming);

  return {
    summary: [
      {
        label: "Aktif",
        value: toNumber(summary.active_shipments),
        variant: "primary",
        description: "Sedang berjalan",
      },
      {
        label: "Pending",
        value: toNumber(summary.pending_shipments),
        variant: "warning",
        description: "Menunggu proses",
      },
      {
        label: "Selesai",
        value: toNumber(summary.complete_shipments),
        variant: "success",
        description: "Pengiriman selesai",
      },
      {
        label: "Incoming",
        value: toNumber(summary.incoming_shipments),
        variant: "info",
        description: "Menuju Anda",
      },
    ],
    recentShipments: rawShipments.map(mapShipmentCard),
    recentIncoming: rawIncoming.map(mapDashboardIncomingCard),
    pagination: {
      shipments: data.shipments?.pagination ?? null,
      incoming: data.incoming?.pagination ?? null,
    },
  };
}

export function normalizeDriverDashboardData(queryData) {
  const data = unwrapApiData(queryData);

  if (!data?.summary) {
    return DEFAULT_DRIVER_DASHBOARD_DATA;
  }

  const summary = data.summary;
  const stats = asArray(data.stats);

  return {
    summary: {
      totalTasks: toNumber(summary.totalTasks),
      pickupTasks: toNumber(summary.pickupTasks),
      inTransitTasks: toNumber(summary.inTransitTasks),
      completedTasks: toNumber(summary.completedTasks),
      cancelledTasks: toNumber(summary.cancelledTasks),
      issueTasks: toNumber(summary.issueTasks),
    },
    stats:
      stats.length > 0
        ? stats.map((item) => ({
            label: item.label,
            value: toNumber(item.value),
            description: item.description,
            variant: item.variant || "secondary",
          }))
        : DEFAULT_DRIVER_DASHBOARD_DATA.stats,
    tasks: asArray(data.tasks).map(mapDashboardDriverAssignment),
    history: asArray(data.history).map(mapDashboardDriverAssignment),
  };
}

export function normalizeAdminDashboardData(queryData) {
  const data = unwrapApiData(queryData);

  if (!data?.summary) {
    return DEFAULT_ADMIN_DASHBOARD_DATA;
  }

  return {
    summary: {
      ...DEFAULT_ADMIN_DASHBOARD_DATA.summary,
      ...data.summary,
    },
    weeklyShipments: asArray(data.weeklyShipments),
    shipments: asArray(data.shipments?.shipments ?? data.recentShipments ?? data.shipments),
    recentActivities: asArray(data.recentActivities),
    pagination: data.shipments?.pagination ?? null,
  };
}

export const normalizeDashboardData = normalizeUserDashboardData;
