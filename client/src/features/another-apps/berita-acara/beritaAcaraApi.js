import api from "@/lib/api/client";

export async function getBeritaAcaraRecords(view, options = {}) {
  const response = await api.get("/berita-acara/records", { ...options, params: { view } });
  return response.data.data;
}
