import { useEffect, useState } from "react";

import { refreshTokenRequest } from "@/api/authService";
import useAuthStore from "@/stores/authStore";

export default function useAuthBootstrap() {
  const user = useAuthStore((state) => state.user);
  const accessToken = useAuthStore((state) => state.accessToken);
  const hasHydrated = useAuthStore((state) => state.hasHydrated);
  const setAccessToken = useAuthStore((state) => state.setAccessToken);
  const logout = useAuthStore((state) => state.logout);

  const [isBootstrapping, setIsBootstrapping] = useState(true);

  useEffect(() => {
    if (!hasHydrated) return;

    let isMounted = true;

    async function bootstrapAuth() {
      if (!user) {
        logout();

        if (isMounted) {
          setIsBootstrapping(false);
        }

        return;
      }

      if (accessToken) {
        if (isMounted) {
          setIsBootstrapping(false);
        }

        return;
      }

      try {
        const response = await refreshTokenRequest();
        const newAccessToken = response?.data?.accessToken;

        if (!newAccessToken) {
          throw new Error("Access token tidak ditemukan.");
        }

        setAccessToken(newAccessToken);
      } catch {
        logout();
      } finally {
        if (isMounted) {
          setIsBootstrapping(false);
        }
      }
    }

    bootstrapAuth();

    return () => {
      isMounted = false;
    };
  }, [hasHydrated, user, accessToken, setAccessToken, logout]);

  return {
    isBootstrapping: !hasHydrated || isBootstrapping,
  };
}
