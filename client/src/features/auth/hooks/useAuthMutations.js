import { useMutation } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";

import {
  forgotPasswordRequest,
  loginRequest,
  logoutRequest,
  resetPasswordRequest,
} from "../api/authApi";

import useAuthStore from "@/stores/authStore";

export function useLoginMutation(options = {}) {
  const setAuth = useAuthStore((state) => state.setAuth);

  return useMutation({
    mutationKey: ["auth", "login"],
    mutationFn: loginRequest,
    ...options,
    onSuccess: (response, variables, context) => {
      const accessToken = response?.data?.accessToken;
      const user = response?.data?.user;

      setAuth({
        user,
        accessToken,
      });

      options.onSuccess?.(response, variables, context);
    },
  });
}

export function useForgotPasswordMutation(options = {}) {
  return useMutation({
    mutationKey: ["auth", "forgot-password"],
    mutationFn: forgotPasswordRequest,
    ...options,
  });
}

export function useResetPasswordMutation(options = {}) {
  return useMutation({
    mutationKey: ["auth", "reset-password"],
    mutationFn: resetPasswordRequest,
    ...options,
  });
}

/**
 * useLogoutMutation — logout dengan clear state lokal yang dijamin
 * berjalan walau request ke backend gagal atau endpoint belum ada.
 *
 * Pakai `onSettled` (bukan `onSuccess`) untuk clear state & redirect,
 * supaya:
 * - Kalau endpoint "/auth/logout" sukses → state dibersihkan, redirect.
 * - Kalau endpoint gagal/belum ada (404, network error, dst) → state
 *   TETAP dibersihkan, redirect tetap jalan. User tidak akan "terjebak"
 *   merasa sudah logout di UI tapi sebenarnya masih ada sesi aktif.
 *
 * Begitu endpoint backend tersedia, tidak ada perubahan kode yang
 * diperlukan di sisi pemanggil (LogoutButton tetap sama).
 */
export function useLogoutMutation(options = {}) {
  const navigate = useNavigate();
  const logout = useAuthStore((state) => state.logout);

  return useMutation({
    mutationKey: ["auth", "logout"],
    mutationFn: logoutRequest,
    ...options,
    onSettled: (data, error, variables, context) => {
      logout();
      navigate("/login", { replace: true });
      options.onSettled?.(data, error, variables, context);
    },
  });
}
