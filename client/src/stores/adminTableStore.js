import { create } from "zustand";

const DEFAULT_FILTERS = {
  shipments: { q: "", status: "", page: 1, limit: 100 },
  assignments: { q: "" },
  monitoring: { q: "", status: "" },
  users: { role: "" },
  drivers: { q: "" },
  locations: { q: "", is_active: "", page: 1, limit: 100 },
  divisions: { q: "", is_active: "", page: 1, limit: 100 },
  positions: { q: "", division_id: "", is_active: "", page: 1, limit: 100 },
};

const useAdminTableStore = create((set) => ({
  filters: DEFAULT_FILTERS,

  setFilter: (key, partialFilter) => {
    set((state) => ({
      filters: {
        ...state.filters,
        [key]: {
          ...state.filters[key],
          ...partialFilter,
        },
      },
    }));
  },

  resetFilter: (key) => {
    set((state) => ({
      filters: {
        ...state.filters,
        [key]: DEFAULT_FILTERS[key],
      },
    }));
  },
}));

export default useAdminTableStore;
