import api from "@/lib/api/client";

export async function getBarRoles(options = {}) {
  const response = await api.get("/bar/roles", options);
  return response.data.data;
}

export async function getBarRoleSettings(id, options = {}) {
  const response = await api.get(`/bar/roles/${id}/settings`, options);
  return response.data.data;
}

export async function saveBarRoleSettings(id, payload) {
  const response = id
    ? await api.put(`/bar/roles/${id}/settings`, payload)
    : await api.post("/bar/roles/settings", payload);
  return response.data.data;
}

export async function getBarUserRoles(options = {}) {
  const response = await api.get("/bar/user-roles", options);
  return response.data.data;
}

export async function saveBarUserRoles(userId, roleIds) {
  const response = await api.put(`/bar/user-roles/${encodeURIComponent(userId)}`, {
    bar_role_ids: roleIds,
  });
  return response.data.data;
}

export async function getBarRoleUsers(roleId) {
  const response = await api.get(`/bar/roles/${roleId}/users`);
  return response.data.data;
}

export async function saveBarRoleUsers(roleId, userIds) {
  const response = await api.put(`/bar/roles/${roleId}/users`, { user_ids: userIds });
  return response.data.data;
}

export async function getBarTypes(options = {}) {
  const response = await api.get("/bar/types", options);
  return response.data.data;
}

export async function getBarSections(options = {}) {
  const response = await api.get("/bar/sections", options);
  return response.data.data;
}

export async function saveBarItem(kind, id, payload) {
  const response = id
    ? await api.patch(`/bar/${kind}/${id}`, payload)
    : await api.post(`/bar/${kind}`, payload);
  return response.data.data;
}

export async function deleteBarItem(kind, id) {
  const response = await api.delete(`/bar/${kind}/${id}`);
  return response.data.data;
}

export async function getBarMapping(kind, id) {
  const target = kind === "types" ? "sections" : "types";
  const response = await api.get(`/bar/${kind}/${id}/${target}`);
  return response.data.data;
}

export async function saveBarMapping(kind, id, items) {
  const target = kind === "types" ? "sections" : "types";
  const response = await api.put(`/bar/${kind}/${id}/${target}`, { [target]: items });
  return response.data.data;
}
