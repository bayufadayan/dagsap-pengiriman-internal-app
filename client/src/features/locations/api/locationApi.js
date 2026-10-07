import api from "@/lib/api/client";

export async function getLocations(query = "", sortBy = "name", sortOrder = "asc", options = {}) {
  const response = await api.get("/locations", {
    ...options,
    params: {
      ...options.params,
      q: query,
      sort_by: sortBy,
      sort_order: sortOrder,
    },
  });

  return response.data.data;
}

export async function updateLocation(locationId, payload) {
  const response = await api.patch(`/locations/${encodeURIComponent(locationId)}`, payload);

  return response.data.data;
}
