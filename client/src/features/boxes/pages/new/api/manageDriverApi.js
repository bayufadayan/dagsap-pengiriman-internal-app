import axiosInstance from "@/lib/api/axiosInstance";

function getInitials(name = "") {
  return (
    name
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join("") || "DR"
  );
}

function getTripRoute(trip) {
  const origin =
    trip?.fromLocation?.code || trip?.from_location?.code || trip?.fromLocation?.name || trip?.from_location?.name;
  const destination =
    trip?.toLocation?.code || trip?.to_location?.code || trip?.toLocation?.name || trip?.to_location?.name;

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

export async function getLocationDriversRequest() {
  const response = await axiosInstance.get("/users/drivers");
  const rows = resolveRows(response.data?.data);

  return rows.map((driver) => {
    const activeTrip = driver.activeTrip ?? null;

    return {
      ...driver,
      initials: getInitials(driver.name),
      note: activeTrip ? getTripRoute(activeTrip) : "Tersedia",
      activeTrip,
    };
  });
}

export async function getDriverAssignmentOptionsRequest() {
  const response = await axiosInstance.get("/users/drivers/assignment-options");
  const rows = resolveRows(response.data?.data);

  return rows.map((driver) => ({
    ...driver,
    initials: getInitials(driver.name),
    status: driver.availability || "available",
    location: driver.location || null,
    isAssignable: Boolean(driver.is_assignable),
    unavailableReason: driver.unavailable_reason || null,
  }));
}
