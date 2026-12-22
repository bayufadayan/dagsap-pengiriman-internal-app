import api from "@/lib/api/client";

export async function getBaApprovalFlows(options = {}) {
  const response = await api.get("/berita-acara/flows", options);
  return response.data.data;
}

export async function createBaApprovalFlow(payload) {
  const response = await api.post("/berita-acara/flows", payload);
  return response.data.data;
}

export async function updateBaApprovalFlow(id, payload) {
  const response = await api.patch(`/berita-acara/flows/${encodeURIComponent(id)}`, payload);
  return response.data.data;
}

export async function setDefaultBaApprovalFlow(id) {
  const response = await api.post(`/berita-acara/flows/${encodeURIComponent(id)}/set-default`);
  return response.data.data;
}
