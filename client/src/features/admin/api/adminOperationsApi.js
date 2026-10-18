import api from "@/lib/api/client";

export async function getAdminBoxes(params = {}, options = {}) {
  const response = await api.get("/admin/boxes", { ...options, params });
  return response.data.data;
}
export async function getAdminBox(id, options = {}) {
  const response = await api.get(`/admin/boxes/${encodeURIComponent(id)}`, options);
  return response.data.data;
}
export async function createAdminBox(payload) {
  const response = await api.post("/admin/boxes", payload);
  return response.data.data;
}
export async function runAdminBoxAction(id, action, payload) {
  const response = await api.post(`/admin/boxes/${encodeURIComponent(id)}/${action}`, payload);
  return response.data.data;
}
export async function getAdminTrips(params = {}, options = {}) {
  const response = await api.get("/admin/driver-trips", { ...options, params });
  return response.data.data;
}
export async function getAdminTrip(id, options = {}) {
  const response = await api.get(`/admin/driver-trips/${encodeURIComponent(id)}`, options);
  return response.data.data;
}
export async function createAdminManualPickup(payload) {
  const response = await api.post("/admin/driver-trips/manual-pickup", payload);
  return response.data.data;
}
export async function runAdminTripAction(id, action, payload) {
  const response = await api.post(`/admin/driver-trips/${encodeURIComponent(id)}/${action}`, payload);
  return response.data.data;
}
export async function arriveAdminTrip(id, payload) {
  const response = await api.post(`/admin/driver-trips/${encodeURIComponent(id)}/arrive`, payload);
  return response.data.data;
}
export async function getAdminCancellations(params = {}, options = {}) {
  const response = await api.get("/admin/pickup-cancellations", { ...options, params });
  return response.data.data;
}
export async function getAdminCancellation(id, options = {}) {
  const response = await api.get(`/admin/pickup-cancellations/${encodeURIComponent(id)}`, options);
  return response.data.data;
}
export async function createAdminCancellation(payload) {
  const response = await api.post("/admin/pickup-cancellations", payload);
  return response.data.data;
}
export async function reviewAdminCancellation(id, decision, notes) {
  const response = await api.post(`/admin/pickup-cancellations/${encodeURIComponent(id)}/${decision}`, { notes });
  return response.data.data;
}
