import api from "@/lib/api/client";

export async function getAdminImages(params = {}, options = {}) {
  const response = await api.get("/admin/images", { ...options, params });
  return response.data.data;
}

export async function getAdminImage(id, options = {}) {
  const response = await api.get(`/admin/images/${encodeURIComponent(id)}`, options);
  return response.data.data;
}

export async function uploadAdminImages(payload) {
  const response = await api.post("/admin/images", payload);
  return response.data.data;
}

export async function uploadAdminFile(payload) {
  const response = await api.post("/admin/files", payload);
  return response.data.data;
}

export async function deleteAdminImage(id, reason) {
  const response = await api.delete(`/admin/images/${encodeURIComponent(id)}`, { data: { reason } });
  return response.data.data;
}

export async function getAdminProofs(params = {}, options = {}) {
  const response = await api.get("/admin/delivery-proofs", { ...options, params });
  return response.data.data;
}

export async function getAdminProof(id, options = {}) {
  const response = await api.get(`/admin/delivery-proofs/${encodeURIComponent(id)}`, options);
  return response.data.data;
}

export async function reviewAdminProof(id, payload) {
  const response = await api.post(`/admin/delivery-proofs/${encodeURIComponent(id)}/reviews`, payload);
  return response.data.data;
}

export async function correctAdminProof(id, payload) {
  const response = await api.post(`/admin/delivery-proofs/${encodeURIComponent(id)}/corrections`, payload);
  return response.data.data;
}

export async function getAdminSequences(params = {}, options = {}) {
  const response = await api.get("/admin/code-sequences", { ...options, params });
  return response.data.data;
}

export async function getAdminSequence(id, options = {}) {
  const response = await api.get(`/admin/code-sequences/${encodeURIComponent(id)}`, options);
  return response.data.data;
}

export async function correctAdminSequence(id, payload) {
  const response = await api.post(`/admin/code-sequences/${encodeURIComponent(id)}/corrections`, payload);
  return response.data.data;
}
