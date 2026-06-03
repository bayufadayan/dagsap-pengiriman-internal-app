import { useMutation } from "@tanstack/react-query";

import { forgotPasswordRequest, loginRequest, resetPasswordRequest } from "@/api/authService";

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
