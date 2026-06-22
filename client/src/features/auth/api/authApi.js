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

/**
 * logoutRequest — memanggil endpoint logout di backend untuk
 * menginvalidasi refresh token (cookie httpOnly) di sisi server.
 *
 * CATATAN: endpoint "/auth/logout" ini belum ada di backend saat ini.
 * useLogoutMutation tetap akan melakukan clear state lokal & redirect
 * walau request ini gagal (lihat onSettled di useAuthMutations.js),
 * jadi FE tetap berfungsi dengan baik sebelum endpoint dibuat.
 *
 * Rekomendasi: buat endpoint ini di backend agar refresh token benar-
 * benar diinvalidasi di server, bukan cuma dihapus dari state FE.
 */
export async function logoutRequest() {
  const response = await axiosPublic.post("/auth/logout");
  return response.data;
}
