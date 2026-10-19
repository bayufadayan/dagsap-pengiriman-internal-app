import api from "@/lib/api/client";

export async function getAdminLocations(params = {}, options = {}) {
  const response = await api.get("/admin/locations", { ...options, params });
  return response.data.data;
}

export async function getAdminLocationSummary(options = {}) {
  const response = await api.get("/admin/locations/summary", options);
  return response.data.data;
}

export async function getAdminLocation(id, options = {}) {
  const response = await api.get(`/admin/locations/${encodeURIComponent(id)}`, options);
  return response.data.data;
}

export async function createAdminLocation(payload) {
  const response = await api.post("/admin/locations", payload);
  return response.data.data;
}

export async function updateAdminLocation(id, payload) {
  const response = await api.patch(`/admin/locations/${encodeURIComponent(id)}`, payload);
  return response.data.data;
}

export async function deleteAdminLocation(id) {
  const response = await api.delete(`/admin/locations/${encodeURIComponent(id)}`);
  return response.data.data;
}

export async function getAdminUsers(params = {}, options = {}) {
  const response = await api.get("/admin/users", { ...options, params });
  return response.data.data;
}

export async function getAdminUser(id, options = {}) {
  const response = await api.get(`/admin/users/${encodeURIComponent(id)}`, options);
  return response.data.data;
}

export async function createAdminUser(payload) {
  const response = await api.post("/admin/users", payload);
  return response.data.data;
}

export async function updateAdminUser(id, payload) {
  const response = await api.patch(`/admin/users/${encodeURIComponent(id)}`, payload);
  return response.data.data;
}

export async function updateAdminUserRoles(id, payload) {
  const response = await api.put(`/admin/users/${encodeURIComponent(id)}/roles`, payload);
  return response.data.data;
}

export async function deleteAdminUser(id) {
  const response = await api.delete(`/admin/users/${encodeURIComponent(id)}`);
  return response.data.data;
}

export async function getAdminRoleSummary(options = {}) {
  const response = await api.get("/admin/users/role-summary", options);
  return response.data.data;
}

export async function getAdminRelated(kind, id, params, options = {}) {
  const response = await api.get(`/admin/${kind}/${encodeURIComponent(id)}/related`, {
    ...options,
    params,
  });
  return response.data.data;
}

export function getAdminRoleSummaryDetail(_id, options = {}) {
  return getAdminRoleSummary(options);
}
