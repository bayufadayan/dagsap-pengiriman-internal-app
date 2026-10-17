import api from "@/lib/api/client";

export async function getExecutiveLocations(options = {}) {
  const locations = [];
  let page = 1;
  let totalPages;

  do {
    const response = await api.get("/driver-trips/executive/locations", {
      ...options,
      params: {
        ...options.params,
        page,
        limit: 100,
        is_active: true,
        sort_by: "name",
        sort_order: "ASC",
      },
    });
    const data = response.data.data;
    locations.push(...(data?.rows ?? []));
    totalPages = Number(data?.pagination?.totalPage ?? 1);
    page += 1;
  } while (page <= totalPages);

  return locations;
}

export async function executivePickupExisting(payload, photo) {
  const formData = new FormData();
  formData.append("shipment_code", payload.shipment_code);
  if (payload.to_location_id) formData.append("to_location_id", payload.to_location_id);
  if (payload.new_location_name) formData.append("new_location_name", payload.new_location_name);
  if (payload.notes) formData.append("notes", payload.notes);
  formData.append("proof", photo);

  const response = await api.post("/driver-trips/executive/pickup-existing", formData);
  return response.data.data;
}

export async function executivePickupNew(payload, photo) {
  const formData = new FormData();
  for (const [key, value] of Object.entries(payload)) {
    if (value !== null && value !== undefined && value !== "") formData.append(key, value);
  }
  formData.append("proof", photo);

  const response = await api.post("/driver-trips/executive/pickup-new", formData);
  return response.data.data;
}

export async function executiveDeliver(tripId, photo, notes) {
  const formData = new FormData();
  formData.append("proof", photo);
  if (notes.trim()) formData.append("notes", notes.trim());

  const response = await api.post(`/driver-trips/${encodeURIComponent(tripId)}/executive-deliver`, formData);
  return response.data.data;
}
