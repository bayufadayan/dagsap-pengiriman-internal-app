import api from "@/lib/api/client";

export async function getUsers({ query = "", locationId, role = "", options = {} }) {
  const response = await api.get("/users", {
    ...options,
    params: {
      ...options.params,
      q: query,
      default_location_id: locationId,
      role: role,
      is_active: true,
      limit: options.params?.limit ?? 20,
      sort_by: "name",
      sort_order: "ASC",
    },
  });

  return response.data.data;
}
