import axiosInstance from "@/lib/api/axiosInstance";

const PAGE_LIMIT = 100;
const LOCATION_BOX_STATUSES = ["open", "locked", "picked_up", "completed"];

function getTodayDate() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function resolveRows(payload) {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.rows)) return payload.rows;
  if (Array.isArray(payload?.data?.rows)) return payload.data.rows;
  if (Array.isArray(payload?.data)) return payload.data;
  return [];
}

function isSameLocalDate(value, expectedDate) {
  if (!value) return false;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value).slice(0, 10) === expectedDate;

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}` === expectedDate;
}

function formatDate(value) {
  if (!value) return "-";
  const date = new Date(`${String(value).slice(0, 10)}T00:00:00`);
  if (Number.isNaN(date.getTime())) return String(value);

  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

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

function normalizeShipment(entry) {
  const shipment = entry?.shipment || entry;

  return {
    id: shipment?.id || entry?.id,
    code: shipment?.code || "-",
    recipient: shipment?.recipient_name || shipment?.recipient?.name || "-",
    sender: shipment?.sender_name || shipment?.sender?.name || "-",
    destination: shipment?.destinationLocation?.name || "-",
    time: formatDateTime(entry?.added_at || shipment?.created_at),
    type: shipment?.shipment_category || "Shipment",
    destinationLocationId: shipment?.destination_location_id || "",
  };
}

function normalizeLocationBox(box) {
  const trip = box?.driverTrip || box?.driver_trip || {};
  const boxDestination = box?.destinationLocation || box?.destination_location;
  const tripDestination = trip?.toLocation || trip?.to_location;
  const boxShipments = box?.boxShipments || box?.box_shipments || [];
  const activeShipments = boxShipments.filter((item) => !item?.removed_at);
  const status = String(box?.status || "open").toLowerCase();
  const destination = boxDestination?.name || tripDestination?.name || "Tujuan belum ditentukan";
  const shipmentEntries = status === "completed" ? boxShipments : activeShipments;
  const shipments = shipmentEntries.map(normalizeShipment);
  const destinationLocationIds = [
    ...new Set(shipments.map((shipment) => shipment.destinationLocationId).filter(Boolean)),
  ];

  return {
    ...box,
    id: box.id,
    code: box.code,
    name: typeof box?.name === "string" ? box.name.trim() : "",
    status,
    shipmentCount: shipmentEntries.length,
    date: formatDate(box.box_date),
    dateCode: String(box.box_date || "").replaceAll("-", "").slice(2),
    origin: box?.location?.name || "Lokasi asal",
    destination,
    destinationCode: boxDestination?.code || tripDestination?.code || "",
    driverId: trip?.driver?.id || trip?.driver_id,
    driverName: trip?.driver?.name || "Driver belum tersedia",
    driverTripId: trip?.id || "",
    driverTripStatus: String(trip?.status || "").toLowerCase(),
    destinationLocationId: box?.destination_location_id || trip?.to_location_id || destinationLocationIds[0] || "",
    hasMultipleDestinations: !box?.destination_location_id && destinationLocationIds.length > 1,
    updatedAt: formatDateTime(box.completed_at || box.picked_up_at || box.updated_at),
    shipments,
  };
}

async function fetchBoxesByStatus(locationId, status) {
  const params = {
    page: 1,
    limit: PAGE_LIMIT,
    location_id: locationId,
    status,
  };
  const response = await axiosInstance.get("/boxes", { params });
  const payload = response.data?.data;
  const rows = resolveRows(payload);
  const totalPage = Number(payload?.pagination?.totalPage || 1);

  if (totalPage > 1) {
    const remainingResponses = await Promise.all(
      Array.from({ length: totalPage - 1 }, (_, index) =>
        axiosInstance.get("/boxes", {
          params: { ...params, page: index + 2 },
        }),
      ),
    );

    remainingResponses.forEach((remainingResponse) => {
      rows.push(...resolveRows(remainingResponse.data?.data));
    });
  }

  return rows;
}

export function resolvePicLocationId(user) {
  return (
    user?.default_location_id ||
    user?.location_id ||
    user?.defaultLocation?.id ||
    user?.location?.id ||
    user?.default_location?.id ||
    ""
  );
}

export function resolvePicLocationName(user) {
  return (
    user?.defaultLocation?.name ||
    user?.location?.name ||
    user?.default_location?.name ||
    "Lokasi PIC"
  );
}

export async function getLocationBoxGroups(locationId) {
  const today = getTodayDate();
  const statusResults = await Promise.all(
    LOCATION_BOX_STATUSES.map((status) => fetchBoxesByStatus(locationId, status)),
  );

  const rows = statusResults.flat().filter((box) => {
    if (box.status !== "completed") return true;
    return isSameLocalDate(box.completed_at || box.updated_at, today);
  });

  const detailedRows = await Promise.all(
    rows.map(async (box) => {
      try {
        const response = await axiosInstance.get(`/boxes/${box.id}`);
        return response.data?.data || box;
      } catch {
        return box;
      }
    }),
  );

  const normalizedRows = detailedRows.map(normalizeLocationBox);

  return {
    active: normalizedRows.filter((box) => ["open", "locked"].includes(box.status)),
    pickedUp: normalizedRows.filter((box) => box.status === "picked_up"),
    completed: normalizedRows.filter((box) => box.status === "completed"),
  };
}

export async function getCompletedLocationBoxes(locationId) {
  const rows = await fetchBoxesByStatus(locationId, "completed");
  const detailedRows = await Promise.all(
    rows.map(async (box) => {
      try {
        const response = await axiosInstance.get(`/boxes/${box.id}`);
        return response.data?.data || box;
      } catch {
        return box;
      }
    }),
  );

  return detailedRows.map(normalizeLocationBox);
}
