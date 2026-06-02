import axiosInstance from "./axiosInstance";

export async function createShipmentRequest(formData) {
  const response = await axiosInstance.post("/shipments", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
  return response.data;
}

export async function getUserDashboardApi() {
  const response = await axiosInstance.get("/dashboard/user");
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

export async function getDriverTasksApi() {
  const response = await axiosInstance.get("/shipments/driver/tasks");
  return response.data;
}

export async function getShipmentByCodeApi(code) {
  const response = await axiosInstance.get(`/shipments/${code}`);
  return response.data;
}

export async function getAllShipmentsApi() {
  const response = await axiosInstance.get("/shipments");
  return response.data;
}

// ==========================================
// PATCH (UPDATE)
// ==========================================
export async function assignDriverApi(shipmentId, payload) {
  const response = await axiosInstance.patch(`/shipments/${shipmentId}/assign-driver`, payload);
  return response.data;
}

export async function updateShipmentStatusApi(shipmentId, payload) {
  const response = await axiosInstance.patch(`/shipments/${shipmentId}/status`, payload);
  return response.data;
}

export async function receiveShipmentApi(shipmentId, payload) {
  const response = await axiosInstance.patch(`/shipments/${shipmentId}/receive`, payload);
  return response.data;
}
