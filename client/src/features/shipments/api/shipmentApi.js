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
