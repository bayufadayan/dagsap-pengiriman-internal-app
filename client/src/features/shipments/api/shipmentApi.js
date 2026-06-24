import axiosInstance from "@/lib/api/axiosInstance";

export async function createShipmentRequest(payload) {
  const response = await axiosInstance.post("/shipments", payload);

  return response.data;
}

export async function myShipmentsRequest(params = {}) {
  const response = await axiosInstance.get("/shipments/my", {
    params,
  });

  return response.data;
}

export async function myShipmentsIncomingRequest(params = {}) {
  const response = await axiosInstance.get("/shipments/incoming/my", {
    params,
  });

  return response.data;
}

export async function getShipmentsDetailsRequest(shipmentId) {
  const response = await axiosInstance.get(`/shipments/${shipmentId}/detail`);

  return response.data;
}
