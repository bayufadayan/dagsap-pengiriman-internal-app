import axiosInstance from "@/lib/api/axiosInstance";

export async function createShipmentRequest(payload) {
  const response = await axiosInstance.post("/shipments", payload);

  return response.data;
}
