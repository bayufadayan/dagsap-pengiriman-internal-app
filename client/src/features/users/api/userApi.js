import api from "@/lib/api/client";

export async function getUsers({ query = "", locationId, role = "" }) {
  const response = await api.get("/users", {
    params: {
      q: query,
      default_location_id: locationId,
      role: role,
      is_active: true,
      limit: 20,
      sort_by: "name",
      sort_order: "ASC",
    },
  });

  return response.data.data;
}
