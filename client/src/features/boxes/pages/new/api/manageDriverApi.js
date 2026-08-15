import axiosInstance from "@/lib/api/axiosInstance";

const ACTIVE_TRIP_STATUSES = new Set(["preparing", "departed", "arrived"]);

function getInitials(name = "") {
  return name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("") || "DR";
}

function getTripRoute(trip) {
  const origin =
    trip?.fromLocation?.code ||
    trip?.from_location?.code ||
    trip?.fromLocation?.name ||
    trip?.from_location?.name;
  const destination =
    trip?.toLocation?.code ||
    trip?.to_location?.code ||
    trip?.toLocation?.name ||
    trip?.to_location?.name;

  if (origin && destination) return `${origin} → ${destination}`;
  if (destination) return `Menuju ${destination}`;
  if (origin) return `Dari ${origin}`;
  return "Rute belum tersedia";
}

function resolveRows(payload) {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.rows)) return payload.rows;
  return [];
}

async function getActiveTrip(driverId) {
  const response = await axiosInstance.get("/driver-trips", {
    params: { driver_id: driverId, page: 1, limit: 100 },
  });
  const trips = resolveRows(response.data?.data);
  return trips.find((trip) => ACTIVE_TRIP_STATUSES.has(String(trip.status).toLowerCase())) || null;
}

export async function getLocationDriversRequest() {
  const response = await axiosInstance.get("/users/drivers");
  const rows = resolveRows(response.data?.data);

  return Promise.all(rows.map(async (driver) => {
    const activeTrip = await getActiveTrip(driver.id);

    return {
      ...driver,
      initials: getInitials(driver.name),
      status: activeTrip ? "busy" : "available",
      note: activeTrip ? getTripRoute(activeTrip) : "Tersedia",
      activeTrip,
    };
  }));
}
