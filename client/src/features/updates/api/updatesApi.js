import api from "@/lib/api/client";

export async function getUpdates(params, options = {}) {
  const { data } = await api.get("/updates", { ...options, params });
  return data.data;
}

export async function getLatestUpdate(options = {}) {
  const { data } = await api.get("/updates/latest", options);
  return data.data;
}

export async function getUpdate(id, options = {}) {
  const { data } = await api.get(`/updates/${encodeURIComponent(id)}`, options);
  return data.data;
}

export async function getAdminUpdates(params, options = {}) {
  const { data } = await api.get("/admin/updates", { ...options, params });
  return data.data;
}

export async function getBaseVersions(options = {}) {
  const { data } = await api.get("/admin/updates/base-versions", options);
  return data.data.rows;
}

export async function getAdminUpdate(id, options = {}) {
  const { data } = await api.get(`/admin/updates/${encodeURIComponent(id)}`, options);
  return data.data;
}

export async function createUpdate(payload) {
  const { data } = await api.post("/admin/updates", payload);
  return data.data;
}

export async function editUpdate(id, payload) {
  const { data } = await api.patch(`/admin/updates/${encodeURIComponent(id)}`, payload);
  return data.data;
}

export async function publishUpdate(id, publishAt) {
  const { data } = await api.post(`/admin/updates/${encodeURIComponent(id)}/publish`, {
    publish_at: publishAt,
  });
  return data.data;
}

export async function cancelUpdateSchedule(id) {
  const { data } = await api.post(`/admin/updates/${encodeURIComponent(id)}/cancel-schedule`);
  return data.data;
}

export async function stopUpdateModal(id) {
  const { data } = await api.post(`/admin/updates/${encodeURIComponent(id)}/stop-modal`);
  return data.data;
}

export async function withdrawUpdate(id) {
  const { data } = await api.post(`/admin/updates/${encodeURIComponent(id)}/withdraw`);
  return data.data;
}

export async function deleteUpdate(id) {
  await api.delete(`/admin/updates/${encodeURIComponent(id)}`);
}
