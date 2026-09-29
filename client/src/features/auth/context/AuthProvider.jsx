import { useEffect, useState } from "react";

import api, { setAccessToken } from "@/lib/api/client";

import { AuthContext } from "./AuthContext";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isBootstrapping, setIsBootstrapping] = useState(true);

  useEffect(() => {
    let isCancelled = false;

    async function loadSession() {
      try {
        const response = await api.post("/auth/refresh");

        if (isCancelled) {
          return;
        }

        setAccessToken(response.data.data.access_token);
        setUser(response.data.data.user);
      } catch {
        if (isCancelled) {
          return;
        }

        setAccessToken(null);
        setUser(null);
      } finally {
        if (!isCancelled) {
          setIsBootstrapping(false);
        }
      }
    }

    loadSession();

    return () => {
      isCancelled = true;
    };
  }, []);

  async function login(identifier, password) {
    const response = await api.post("/auth/login", {
      identifier: identifier,
      password: password,
    });

    const session = response.data.data;

    setAccessToken(session.access_token);
    setUser(session.user);

    return session.user;
  }

  async function logout() {
    await api.post("/auth/logout");

    setAccessToken(null);
    setUser(null);
  }

  async function updateNavigationMode(navigationMode) {
    const response = await api.patch("/users/me/navigation-mode", {
      navigation_mode: navigationMode,
    });
    const savedMode = response.data.data.navigation_mode;

    setUser((currentUser) => (currentUser ? { ...currentUser, navigation_mode: savedMode } : null));

    return savedMode;
  }

  const auth = {
    user,
    setUser,
    isBootstrapping,
    login,
    logout,
    updateNavigationMode,
  };

  return <AuthContext.Provider value={auth}>{children}</AuthContext.Provider>;
}
