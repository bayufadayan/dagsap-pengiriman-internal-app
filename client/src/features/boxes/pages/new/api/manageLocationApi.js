import axiosInstance from "@/lib/api/axiosInstance";

export async function getCurrentPicLocationRequest() {
  const response = await axiosInstance.get("/locations/current");
  return response?.data?.data ?? null;
}

export async function updateCurrentPicLocationRequest(payload) {
  const response = await axiosInstance.patch("/locations/current", payload);
  return response?.data?.data ?? null;
}
