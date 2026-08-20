import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

const STORAGE_KEY = "pic_box_notifications";

export const EMPTY_PIC_BOX_NOTIFICATION = {
  counts: { location: 0, incoming: 0 },
  baseline: { location: null, incoming: null },
  unread: { location: false, incoming: false },
  isInitialized: false,
};

function normalizeCount(value) {
  const count = Number(value);
  return Number.isFinite(count) && count > 0 ? count : 0;
}

function createNotificationContext(previousContext, nextCounts) {
  const previous = previousContext || EMPTY_PIC_BOX_NOTIFICATION;
  const counts = {
    location: normalizeCount(nextCounts.location),
    incoming: normalizeCount(nextCounts.incoming),
  };
  const baseline = { ...previous.baseline };
  const unread = { ...previous.unread };

  Object.keys(counts).forEach((tabId) => {
    const currentCount = counts[tabId];
    const previousBaseline = baseline[tabId];

    if (!previous.isInitialized || previousBaseline === null) {
      baseline[tabId] = currentCount;
      unread[tabId] = false;
      return;
    }

    if (currentCount < previousBaseline) {
      baseline[tabId] = currentCount;
    }

    unread[tabId] = currentCount > baseline[tabId];
  });

  return { counts, baseline, unread, isInitialized: true };
}

export function getPicBoxNotificationLocationId(user) {
  return (
    user?.default_location_id ||
    user?.location_id ||
    user?.defaultLocation?.id ||
    user?.location?.id ||
    user?.default_location?.id ||
    ""
  );
}

export function getPicBoxNotificationContextKey(user) {
  const locationId = getPicBoxNotificationLocationId(user);

  if (!user?.id || !locationId || user.role !== "pic") return "";
  return `${user.id}:${locationId}`;
}

const usePicBoxNotificationStore = create(
  persist(
    (set) => ({
      contexts: {},

      updateCounts: (contextKey, counts) => {
        if (!contextKey) return;

        set((state) => ({
          contexts: {
            ...state.contexts,
            [contextKey]: createNotificationContext(state.contexts[contextKey], counts),
          },
        }));
      },

      markTabSeen: (contextKey, tabId) => {
        if (!contextKey || !["location", "incoming"].includes(tabId)) return;

        set((state) => {
          const current = state.contexts[contextKey];
          if (!current?.isInitialized) return state;

          return {
            contexts: {
              ...state.contexts,
              [contextKey]: {
                ...current,
                baseline: { ...current.baseline, [tabId]: current.counts[tabId] },
                unread: { ...current.unread, [tabId]: false },
              },
            },
          };
        });
      },

      recordSeenAddition: (contextKey, tabId) => {
        if (!contextKey || !["location", "incoming"].includes(tabId)) return;

        set((state) => {
          const current = state.contexts[contextKey];
          if (!current?.isInitialized) return state;

          const nextCount = current.counts[tabId] + 1;
          return {
            contexts: {
              ...state.contexts,
              [contextKey]: {
                ...current,
                counts: { ...current.counts, [tabId]: nextCount },
                baseline: { ...current.baseline, [tabId]: nextCount },
                unread: { ...current.unread, [tabId]: false },
              },
            },
          };
        });
      },
    }),
    {
      name: STORAGE_KEY,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ contexts: state.contexts }),
    },
  ),
);

export default usePicBoxNotificationStore;
