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
