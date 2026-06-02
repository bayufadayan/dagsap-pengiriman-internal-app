import axiosInstance from "@/api/axiosInstance";

export async function loginRequest(payload) {
  const response = await axiosInstance.post("/auth/login", payload);
  return response.data;
}

export async function refreshTokenRequest() {
  const response = await axiosInstance.post("/auth/refresh");
  return response.data;
}
