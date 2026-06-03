import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

const AUTH_STORAGE_KEY = "spid_auth";

const initialState = {
  user: null,
  accessToken: null,
  isAuthenticated: false,
  hasHydrated: false,
};

const useAuthStore = create(
  persist(
    (set, get) => ({
      ...initialState,

      setHasHydrated: (hasHydrated) => {
        set({ hasHydrated });
      },

      setAuth: ({ user, accessToken }) => {
        set({
          user,
          accessToken,
          isAuthenticated: Boolean(user && accessToken),
        });
      },

      setAccessToken: (accessToken) => {
        const user = get().user;

        set({
          accessToken,
          isAuthenticated: Boolean(user && accessToken),
        });
      },

      updateUser: (user) => {
        const accessToken = get().accessToken;

        set({
          user,
          isAuthenticated: Boolean(user && accessToken),
        });
      },

      logout: () => {
        set({
          user: null,
          accessToken: null,
          isAuthenticated: false,
        });
      },
    }),
    {
      name: AUTH_STORAGE_KEY,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        user: state.user,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    },
  ),
);

export default useAuthStore;
