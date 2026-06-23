import { axiosPublic } from "@/lib/api/axiosInstance";

export async function loginRequest(payload) {
  const response = await axiosPublic.post("/auth/login", payload);
  return response.data;
}

export async function refreshTokenRequest() {
  const response = await axiosPublic.post("/auth/refresh");
  return response.data;
}

export async function forgotPasswordRequest(payload) {
  const response = await axiosPublic.post("/auth/forgot-password", payload);
  return response.data;
}

export async function resetPasswordRequest(payload) {
  const { token, newPassword } = payload;

  const response = await axiosPublic.post(
    `/auth/reset-password?token=${encodeURIComponent(token)}`,
    {
      token,
      newPassword,
    },
  );

  return response.data;
}

export async function logoutRequest() {
  const response = await axiosPublic.post("/auth/logout");
  return response.data;
}
