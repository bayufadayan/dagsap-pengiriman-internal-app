import { create } from "zustand";
import { loginRequest } from "@/api/authService";

const ACCESS_TOKEN_KEY = "spid_access_token";
const USER_KEY = "spid_user";

function getInitialUser() {
  const storedUser = localStorage.getItem(USER_KEY);

  if (!storedUser) return null;

  try {
    return JSON.parse(storedUser);
  } catch {
    localStorage.removeItem(USER_KEY);
    return null;
  }
}

const initialAccessToken = localStorage.getItem(ACCESS_TOKEN_KEY);
const initialUser = getInitialUser();

const useAuthStore = create((set) => ({
  user: initialUser,
  accessToken: initialAccessToken,
  isAuthenticated: Boolean(initialAccessToken && initialUser),
  isLoading: false,
  error: null,

  login: async ({ email, password }) => {
    try {
      set({
        isLoading: true,
        error: null,
      });

      const result = await loginRequest({ email, password });

      const accessToken = result.data.accessToken;
      const user = result.data.user;

      localStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
      localStorage.setItem(USER_KEY, JSON.stringify(user));

      set({
        user,
        accessToken,
        isAuthenticated: true,
        isLoading: false,
        error: null,
      });

      return user;
    } catch (error) {
      const message =
        error.response?.data?.message || "Login gagal. Silakan cek email dan kata sandi.";

      localStorage.removeItem(ACCESS_TOKEN_KEY);
      localStorage.removeItem(USER_KEY);

      set({
        user: null,
        accessToken: null,
        isAuthenticated: false,
        isLoading: false,
        error: message,
      });

      throw new Error(message, { cause: error });
    }
  },

  setAuth: ({ user, accessToken }) => {
    localStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
    localStorage.setItem(USER_KEY, JSON.stringify(user));

    set({
      user,
      accessToken,
      isAuthenticated: Boolean(accessToken && user),
      error: null,
    });
  },

  clearError: () => {
    set({ error: null });
  },

  logout: () => {
    localStorage.removeItem(ACCESS_TOKEN_KEY);
    localStorage.removeItem(USER_KEY);

    set({
      user: null,
      accessToken: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,
    });
  },
  setAccessToken: (accessToken) => {
    localStorage.setItem(ACCESS_TOKEN_KEY, accessToken);

    set({
      accessToken,
      isAuthenticated: true,
    });
  },
}));

export default useAuthStore;
