export const SHIPMENT_STATUS_OPTIONS = [
  { value: "", label: "Semua status" },
  { value: "PENDING", label: "Menunggu Driver" },
  { value: "DRIVER_ASSIGNED", label: "Driver Ditugaskan" },
  { value: "IN_TRANSIT", label: "Dalam Pengiriman" },
  { value: "PARTIAL_DELIVERED", label: "Terkirim Sebagian" },
  { value: "COMPLETED", label: "Selesai" },
  { value: "CANCELLED", label: "Dibatalkan" },
  { value: "DELAYED", label: "Tertunda" },
  { value: "FAILED", label: "Gagal" },
];

export const ACTIVE_SHIPMENT_STATUSES = [
  "DRIVER_ASSIGNED",
  "IN_TRANSIT",
  "PARTIAL_DELIVERED",
  "DELAYED",
];
export const DONE_SHIPMENT_STATUSES = ["COMPLETED", "CANCELLED", "FAILED"];

export const ROLE_OPTIONS = [
  { value: "", label: "Semua role" },
  { value: "ADMIN", label: "Admin" },
  { value: "DRIVER", label: "Driver" },
  { value: "USER", label: "User" },
];

export const ACTIVE_FILTER_OPTIONS = [
  { value: "", label: "Semua status" },
  { value: "true", label: "Aktif" },
  { value: "false", label: "Nonaktif" },
];

export const POSITION_LEVEL_OPTIONS = [
  { value: "", label: "Tanpa level" },
  { value: "1", label: "1 - Staff" },
  { value: "2", label: "2 - Supervisor" },
  { value: "3", label: "3 - Manager" },
  { value: "4", label: "4 - Director" },
];

export function normalizeIsActiveFilter(value) {
  if (value === "true") return true;
  if (value === "false") return false;
  return undefined;
}

export function getResponseData(response) {
  return response?.data ?? response ?? null;
}

export function getListRows(response, fallbackKey = "rows") {
  const data = getResponseData(response);

  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.rows)) return data.rows;
  if (Array.isArray(data?.[fallbackKey])) return data[fallbackKey];
  if (Array.isArray(data?.shipments)) return data.shipments;
  if (Array.isArray(data?.users)) return data.users;

  return [];
}

export function getPagination(response) {
  const data = getResponseData(response);
  return data?.pagination ?? null;
}

export function getShipmentCounts(row) {
  return {
    itemCount: Number(row?.itemCount ?? row?.item_count ?? row?.items?.length ?? 0),
    routeCount: Number(row?.routeCount ?? row?.route_count ?? row?.routes?.length ?? 0),
  };
}

export function getActiveAssignment(shipment) {
  const assignments = Array.isArray(shipment?.assignments) ? shipment.assignments : [];

  return (
    assignments.find(
      (assignment) => !["CANCELLED", "COMPLETED", "FAILED"].includes(assignment?.status),
    ) ??
    assignments[0] ??
    null
  );
}

export function getDriverNameFromShipment(shipment) {
  return getActiveAssignment(shipment)?.driver?.fullname ?? "-";
}

export function getDriverPhoneFromShipment(shipment) {
  return getActiveAssignment(shipment)?.driver?.phone ?? "-";
}

export function isShipmentAssignable(shipment) {
  return shipment?.status === "PENDING";
}

export function isShipmentCancelable(shipment) {
  return shipment?.status && !DONE_SHIPMENT_STATUSES.includes(shipment.status);
}

export function formatDateTime(value, fallback = "-") {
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

export function formatDate(value, fallback = "-") {
  if (!value) return fallback;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return fallback;

  return date.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function formatLocation(location) {
  if (!location) return "-";

  return [
    location.name,
    location.building,
    location.floor ? `Lt. ${location.floor}` : "",
    location.room,
  ]
    .filter(Boolean)
    .join(" • ");
}

export function formatUserPosition(user) {
  const positionName = user?.position?.name;
  const divisionName = user?.position?.division?.name;

  if (positionName && divisionName) return `${positionName} • ${divisionName}`;
  return positionName || divisionName || "-";
}

export function formatDefaultLocation(user) {
  const location = user?.defaultLocation;
  if (!location) return "-";
  return formatLocation(location);
}

export function getStatusLabel(status) {
  const map = {
    PENDING: "Menunggu Driver",
    DRIVER_ASSIGNED: "Driver Ditugaskan",
    IN_TRANSIT: "Dalam Pengiriman",
    PARTIAL_DELIVERED: "Terkirim Sebagian",
    COMPLETED: "Selesai",
    CANCELLED: "Dibatalkan",
    DELAYED: "Tertunda",
    FAILED: "Gagal",
    ASSIGNED: "Ditugaskan",
    IN_PROGRESS: "Diproses",
    ISSUE_REPORTED: "Ada Masalah",
  };

  return map[status] ?? status ?? "-";
}

export function getStatusBadgeVariant(status) {
  const map = {
    PENDING: "warning",
    DRIVER_ASSIGNED: "primary",
    IN_TRANSIT: "info",
    PARTIAL_DELIVERED: "primary",
    COMPLETED: "success",
    CANCELLED: "danger",
    DELAYED: "danger",
    FAILED: "danger",
    ASSIGNED: "primary",
    IN_PROGRESS: "info",
    ISSUE_REPORTED: "danger",
    USER: "primary",
    DRIVER: "warning",
    ADMIN: "danger",
    true: "success",
    false: "secondary",
  };

  return map[String(status)] ?? "secondary";
}

export function buildSelectOptions(rows, labelKey = "name") {
  return rows.map((row) => ({
    value: row.id,
    label: row[labelKey] || row.name || row.fullname || row.code || row.id,
  }));
}

export function filterRowsByKeyword(rows, keyword, fields = []) {
  const query = keyword.trim().toLowerCase();
  if (!query) return rows;

  return rows.filter((row) =>
    fields.some((field) =>
      String(field(row) ?? "")
        .toLowerCase()
        .includes(query),
    ),
  );
}
