import api from "@/lib/api/client";

export async function getBaTypes(options = {}) {
  const response = await api.get("/berita-acara/types", options);
  return response.data.data;
}

export async function getBaTypeTemplate(id, options = {}) {
  const response = await api.get(`/berita-acara/types/${encodeURIComponent(id)}/template`, {
    ...options,
    responseType: "blob",
  });
  return response.data;
}

export async function createBaType(payload) {
  const response = await api.post("/berita-acara/types", payload);
  return response.data.data;
}

export async function updateBaType(id, payload) {
  const response = await api.patch(`/berita-acara/types/${encodeURIComponent(id)}`, payload);
  return response.data.data;
}

export async function uploadBaTypeTemplate(payload) {
  const response = await api.post("/berita-acara/types/template", payload);
  return response.data.data;
}
