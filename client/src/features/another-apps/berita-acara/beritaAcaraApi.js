import api from "@/lib/api/client";

export async function getAvailableBaTypes(options = {}) {
  const response = await api.get("/berita-acara/records/available-types", options);
  return response.data.data;
}

export async function getBeritaAcaraRecords(view, options = {}) {
  const response = await api.get("/berita-acara/records", { ...options, params: { view } });
  return response.data.data;
}
