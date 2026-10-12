import { useEffect, useState } from "react";

import { updateUserNavigationMode } from "@/features/users/api/userApi";
import { setAccessToken } from "@/lib/api/client";

import { login, logout, refreshSession } from "../api/authApi";
import { AuthContext } from "./AuthContext";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isBootstrapping, setIsBootstrapping] = useState(true);

  useEffect(() => {
    let isCancelled = false;

    async function loadSession() {
      try {
        const response = await refreshSession();

        if (isCancelled) return;

        setAccessToken(response.access_token);
        setUser(response.user);
      } catch {
        if (isCancelled) return;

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

  async function signIn(identifier, password) {
    const session = await login(identifier, password);

    setAccessToken(session.access_token);
    setUser(session.user);

    return session.user;
  }

  async function signOut() {
    await logout();

    setAccessToken(null);
    setUser(null);
  }

  async function updateNavigationMode(navigationMode) {
    const response = await updateUserNavigationMode(navigationMode);
    const savedMode = response.navigation_mode;

    setUser((currentUser) => {
      if (!currentUser) {
        return null;
      }

      return {
        ...currentUser,
        navigation_mode: savedMode,
      };
    });

    return savedMode;
  }

  const auth = {
    user,
    setUser,
    isBootstrapping,
    signIn,
    signOut,
    updateNavigationMode,
  };

  return <AuthContext.Provider value={auth}>{children}</AuthContext.Provider>;
}
