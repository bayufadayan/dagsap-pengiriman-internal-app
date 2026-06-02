import axiosInstance from "./axiosInstance";

export async function createShipmentRequest(formData) {
  const response = await axiosInstance.post("/shipments", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
  return response.data;
}
