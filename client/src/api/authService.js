import axiosInstance from "@/api/axiosInstance";

export async function loginRequest(payload) {
  const response = await axiosInstance.post("/auth/login", payload);
  return response.data;
}

export async function refreshTokenRequest() {
  const response = await axiosInstance.post("/auth/refresh");
  return response.data;
}

export async function registerRequest(payload) {
  const response = await axiosInstance.post("/auth/register", payload);
  return response.data;
}

export async function changePasswordRequest(payload) {
  const response = await axiosInstance.post("/auth/change-password", payload);
  return response.data;
}

export async function forgotPasswordRequest(payload) {
  const response = await axiosInstance.post("/auth/forgot-password", payload);
  return response.data;
}

export async function resetPasswordRequest(payload) {
  const response = await axiosInstance.post("/auth/reset-password", payload);
  return response.data;
}
