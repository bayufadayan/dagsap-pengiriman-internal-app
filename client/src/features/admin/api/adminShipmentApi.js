import api from "@/lib/api/client";

export async function getAdminShipments(params = {}, options = {}) {
  const response = await api.get("/admin/shipments", { ...options, params });
  return response.data.data;
}

export async function getAdminShipment(id, options = {}) {
  const response = await api.get(`/admin/shipments/${encodeURIComponent(id)}`, options);
  return response.data.data;
}

export async function createAdminShipment(payload) {
  const response = await api.post("/admin/shipments", payload);
  return response.data.data;
}

export async function updateAdminShipment(id, payload) {
  const response = await api.patch(`/admin/shipments/${encodeURIComponent(id)}`, payload);
  return response.data.data;
}

export async function createAdminShipmentItem(shipmentId, payload) {
  const response = await api.post(`/admin/shipments/${encodeURIComponent(shipmentId)}/items`, payload);
  return response.data.data;
}

export async function updateAdminShipmentItem(shipmentId, itemId, payload) {
  const response = await api.patch(`/admin/shipments/${encodeURIComponent(shipmentId)}/items/${itemId}`, payload);
  return response.data.data;
}

export async function deleteAdminShipmentItem(shipmentId, itemId, reason) {
  const response = await api.delete(`/admin/shipments/${encodeURIComponent(shipmentId)}/items/${itemId}`, { data: { reason } });
  return response.data.data;
}

export async function runAdminShipmentAction(id, action, payload) {
  const response = await api.post(`/admin/shipments/${encodeURIComponent(id)}/${action}`, payload);
  return response.data.data;
}

export async function getAdminTracking(params = {}, options = {}) {
  const response = await api.get("/admin/tracking", { ...options, params });
  return response.data.data;
}

export async function getAdminTrackingEvent(id, options = {}) {
  const response = await api.get(`/admin/tracking/${id}`, options);
  return response.data.data;
}

export async function annotateAdminTracking(id, reason) {
  const response = await api.post(`/admin/tracking/${id}/annotations`, { reason });
  return response.data.data;
}
