import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

const AUTH_STORAGE_KEY = "spid_auth";

const initialState = {
  user: null,
  accessToken: null,
  isAuthenticated: false,
  hasHydrated: false,
};

function normalizeUser(currentUser, incomingUser) {
  if (!incomingUser) return null;

  return {
    ...currentUser,
    ...incomingUser,

    roles:
      incomingUser.roles ??
      currentUser?.roles ??
      (incomingUser.role ? [incomingUser.role] : []),

    role: incomingUser.role ?? currentUser?.role ?? null,

    location:
      incomingUser.location ??
      incomingUser.defaultLocation ??
      currentUser?.location ??
      null,

    defaultLocation:
      incomingUser.defaultLocation ??
      incomingUser.location ??
      currentUser?.defaultLocation ??
      null,
  };
}

const useAuthStore = create(
  persist(
    (set, get) => ({
      ...initialState,

      setHasHydrated: (hasHydrated) => {
        set({ hasHydrated });
      },

      setAuth: ({ user, accessToken }) => {
        set({
          user: normalizeUser(null, user),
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
        const currentUser = get().user;
        const accessToken = get().accessToken;
        const nextUser = normalizeUser(currentUser, user);

        set({
          user: nextUser,
          isAuthenticated: Boolean(nextUser && accessToken),
        });
      },


      updateProfile: (profileData) => {
        const currentUser = get().user;
        const accessToken = get().accessToken;

        if (!currentUser) return;

        const nextUser = normalizeUser(currentUser, {
          ...profileData,

          role: currentUser.role,
          roles: currentUser.roles,
        });

        set({
          user: nextUser,
          isAuthenticated: Boolean(nextUser && accessToken),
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