import axiosInstance from "@/lib/api/axiosInstance";
import { normalizeBoxShipmentEntry } from "./utils/boxShipments";

const PAGE_LIMIT = 100;
const INCOMING_TRIP_STATUSES = ["departed", "arrived", "completed"];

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

export async function getIncomingBoxShipmentsRequest(boxId) {
  const response = await axiosInstance.get(`/boxes/${boxId}/shipments`, {
    params: { active_only: true },
  });
  const entries = response.data?.data?.box_shipments || [];

  return entries.map(normalizeBoxShipmentEntry);
}

export async function unloadIncomingTripRequest(tripId, boxCode) {
  const response = await axiosInstance.post(`/driver-trips/${tripId}/unload`, {
    unload_all: true,
    notes: `Box ${boxCode} dikonfirmasi PIC di lokasi tujuan. Semua shipment dikeluarkan dari box.`,
  });

  return response.data?.data;
}

export async function completeIncomingTripRequest(tripId) {
  const response = await axiosInstance.post(`/driver-trips/${tripId}/complete`, {
    notes: "Seluruh shipment telah dikonfirmasi dan dikeluarkan oleh PIC di lokasi tujuan.",
  });

  return response.data?.data;
}

function normalizeIncomingBox(trip) {
  const box = trip?.box || {};
  const boxDestination = box?.destinationLocation || box?.destination_location;
  const tripDestination = trip?.toLocation || trip?.to_location;
  const boxShipments = box?.boxShipments || box?.box_shipments || [];
  const activeShipments = boxShipments.filter((item) => !item?.removed_at);
  const tripStatus = String(trip?.status || "departed").toLowerCase();
  const statusMap = {
    departed: "in_transit",
    arrived: "arrived",
    completed: "completed",
  };
  const hasActiveShipments = activeShipments.length > 0;
  const normalizedStatus = tripStatus === "completed" && hasActiveShipments
    ? "arrived"
    : statusMap[tripStatus] || "in_transit";
  const shipmentEntries = normalizedStatus === "completed" ? boxShipments : activeShipments;
  const origin = trip?.fromLocation?.name || trip?.from_location?.name || box?.location?.name || "Lokasi asal";
  const destination = boxDestination?.name || tripDestination?.name || "Lokasi tujuan";

  return {
    ...box,
    id: box.id || trip.id,
    code: box.code || trip.code,
    name: typeof box?.name === "string" ? box.name.trim() : "",
    status: normalizedStatus,
    shipmentCount: shipmentEntries.length,
    date: formatDate(box.box_date),
    dateCode: String(box.box_date || "").replaceAll("-", "").slice(2),
    origin,
    destination,
    destinationCode: boxDestination?.code || tripDestination?.code || "",
    driverId: trip?.driver?.id || trip?.driver_id,
    driverName: trip?.driver?.name || "Driver belum tersedia",
    driverEmployeeId: trip?.driver?.employee_id || "",
    driverLocationCode:
      trip?.driver?.defaultLocation?.code || trip?.driver?.default_location?.code || "",
    driverTripId: trip?.id || "",
    updatedAt: formatDateTime(trip.completed_at || trip.arrived_at || trip.departed_at || trip.updated_at),
    eta: null,
    shipments: shipmentEntries.map(normalizeBoxShipmentEntry),
    driverTrip: trip,
  };
}

async function fetchTripsByStatus(locationId, status) {
  const params = {
    page: 1,
    limit: PAGE_LIMIT,
    to_location_id: locationId,
    status,
  };
  const response = await axiosInstance.get("/driver-trips", { params });
  const payload = response.data?.data;
  const rows = resolveRows(payload);
  const totalPage = Number(payload?.pagination?.totalPage || 1);

  if (totalPage > 1) {
    const remainingResponses = await Promise.all(
      Array.from({ length: totalPage - 1 }, (_, index) =>
        axiosInstance.get("/driver-trips", {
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

export async function getIncomingBoxGroups(locationId) {
  const today = getTodayDate();
  const statusResults = await Promise.all(
    INCOMING_TRIP_STATUSES.map((status) => fetchTripsByStatus(locationId, status)),
  );
  const trips = statusResults.flat().filter((trip) => Boolean(trip.box));

  const detailedTrips = await Promise.all(
    trips.map(async (trip) => {
      try {
        const response = await axiosInstance.get(`/driver-trips/${trip.id}`);
        return response.data?.data || trip;
      } catch {
        return trip;
      }
    }),
  );
  const normalizedBoxes = detailedTrips.map(normalizeIncomingBox).filter((box) => {
    if (box.status !== "completed") return true;

    return isSameLocalDate(
      box.driverTrip?.completed_at || box.driverTrip?.updated_at,
      today,
    );
  });

  return {
    arriving: normalizedBoxes.filter((box) => ["arrived", "in_transit"].includes(box.status)),
    completed: normalizedBoxes.filter((box) => box.status === "completed"),
  };
}

export async function getCompletedIncomingBoxes(locationId) {
  const trips = (await fetchTripsByStatus(locationId, "completed")).filter((trip) => Boolean(trip.box));
  const detailedTrips = await Promise.all(
    trips.map(async (trip) => {
      try {
        const response = await axiosInstance.get(`/driver-trips/${trip.id}`);
        return response.data?.data || trip;
      } catch {
        return trip;
      }
    }),
  );

  return detailedTrips
    .map(normalizeIncomingBox)
    .filter((box) => box.status === "completed");
}
