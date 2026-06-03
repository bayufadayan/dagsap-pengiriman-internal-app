import axiosInstance from "@/api/axiosInstance";

export async function createShipmentRequest(formData) {
  const response = await axiosInstance.post("/shipments", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });

  return response.data;
}

export async function getMyShipmentsApi() {
  const response = await axiosInstance.get("/shipments/my");
  return response.data;
}

export async function getIncomingShipmentsApi() {
  const response = await axiosInstance.get("/shipments/incoming");
  return response.data;
}

export async function getShipmentByCodeApi(code) {
  const response = await axiosInstance.get(`/shipments/track/${encodeURIComponent(code)}`);
  return response.data;
}

export async function cancelShipmentApi(id, payload) {
  const response = await axiosInstance.patch(`/shipments/${id}/cancel`, payload);
  return response.data;
}

export async function confirmReceiveShipmentApi(routeId, payload) {
  const response = await axiosInstance.patch(
    `/shipments/incoming/${routeId}/confirm-receive`,
    payload,
  );

  return response.data;
}

// LEGACY CODE
export async function assignDriverApi(shipmentId, payload) {
  const response = await axiosInstance.patch(`/shipments/${shipmentId}/assign-driver`, payload);
  return response.data;
}

export async function getAllShipmentsApi() {
  const response = await axiosInstance.get("/shipments");
  return response.data;
}

export async function updateShipmentStatusApi(shipmentId, payload) {
  const response = await axiosInstance.patch(`/shipments/${shipmentId}/status`, payload);
  return response.data;
}
