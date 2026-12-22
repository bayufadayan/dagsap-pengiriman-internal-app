import api from "@/lib/api/client";

export async function getBaUserRoles(options = {}) {
  const response = await api.get("/berita-acara/user-roles", options);
  return response.data.data;
}

export async function replaceBaUserRoles(userId, roles, expectedRoles) {
  const response = await api.put(
    `/berita-acara/user-roles/${encodeURIComponent(userId)}`,
    { roles, expected_roles: expectedRoles },
  );
  return response.data.data;
}
