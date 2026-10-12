import api from "@/lib/api/client";

export async function getMyShipments(params = {}) {
  const response = await api.get("/shipments/my", {
    params,
  });

  return response.data.data;
}

export async function getIncomingShipments(params = {}) {
  const response = await api.get("/shipments/incoming", {
    params,
  });

  return response.data.data;
}

export async function getShipmentDetailById(id) {
  const response = await api.get(`/shipments/${encodeURIComponent(id)}/view`);

  return response.data.data;
}

export async function createShipment(payload) {
  const response = await api.post("/shipments", payload);

  return response.data.data;
}

export async function confirmShipmentReceipt(id, payload = {}) {
  const response = await api.post(`/shipments/${encodeURIComponent(id)}/confirm`, payload);

  return response.data.data;
}

export async function forceConfirmShipmentReceipt(id, payload) {
  const response = await api.post(`/shipments/${encodeURIComponent(id)}/force-confirm`, payload);

  return response.data.data;
}

export async function cancelShipment(id, payload) {
  const response = await api.post(`/shipments/${encodeURIComponent(id)}/cancel`, payload);

  return response.data.data;
}
