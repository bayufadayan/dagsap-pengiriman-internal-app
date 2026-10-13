import api from "@/lib/api/client";

export async function getCourierManualTakeOptions(options = {}) {
  const response = await api.get("/courier/manual-take/options", options);
  return response.data.data;
}

export async function manualTakeCourierShipments(shipmentIds) {
  const response = await api.post("/courier/manual-take", { shipment_ids: shipmentIds });
  return response.data.data;
}

export async function acceptCourierShipment(shipmentId) {
  const response = await api.post(`/courier/shipments/${shipmentId}/accept`);
  return response.data.data;
}

export async function startCourierShipmentDelivery(shipmentId) {
  const response = await api.post(`/courier/shipments/${shipmentId}/start-delivery`);
  return response.data.data;
}

export async function deliverCourierShipment(shipmentId, photo, notes) {
  const formData = new FormData();
  formData.append("proof", photo);
  if (notes) formData.append("notes", notes);

  const response = await api.post(`/courier/shipments/${shipmentId}/deliver`, formData);
  return response.data.data;
}
