import api from "@/lib/api/client";

export async function getUsers({
  query = "",
  locationId,
  role = "",
  hasRole,
  exclude,
  options = {},
}) {
  const response = await api.get("/users", {
    ...options,
    params: {
      ...options.params,
      q: query,
      default_location_id: locationId,
      role: role || undefined,
      has_role: hasRole || undefined,
      exclude: exclude || undefined,
      is_active: true,
      limit: options.params?.limit ?? 20,
      sort_by: "name",
      sort_order: "ASC",
    },
  });

  return response.data.data;
}

export async function updateUserNavigationMode(navigationMode) {
  const response = await api.patch("/users/me/navigation-mode", {
    navigation_mode: navigationMode,
  });

  return response.data.data;
}
