import api from "@/lib/api/client";

export async function getBaPicMappings(options = {}) {
  const response = await api.get("/berita-acara/mappings", options);
  return response.data.data;
}

export async function getBaPicMapping(id, options = {}) {
  const response = await api.get(`/berita-acara/mappings/${encodeURIComponent(id)}`, options);
  return response.data.data;
}

export async function createBaPicMapping(payload) {
  const response = await api.post("/berita-acara/mappings", payload);
  return response.data.data;
}

export async function updateBaPicMapping(id, payload) {
  const response = await api.patch(`/berita-acara/mappings/${encodeURIComponent(id)}`, payload);
  return response.data.data;
}

export async function deleteBaPicMapping(id) {
  await api.delete(`/berita-acara/mappings/${encodeURIComponent(id)}`);
}

export async function setDefaultBaPicMapping(id) {
  const response = await api.post(`/berita-acara/mappings/${encodeURIComponent(id)}/set-default`);
  return response.data.data;
}
