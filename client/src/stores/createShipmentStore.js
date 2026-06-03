import { create } from "zustand";
import { persist } from "zustand/middleware";

const initialState = {
  title: "",
  description: "",
  is_round_trip: false,
  routes: [],
  items: [],
};

const emptyRoute = {
  recipient_user_id: "",
  recipient_name: "",
  office_location_id: "",
  location_name: "",
  notes: "",
};

const emptyItem = {
  item_name: "",
  item_type: "document",
  description: "",
  image_file: null,
};

const useCreateShipmentStore = create(
  persist(
    (set) => ({
      ...initialState,

      updateInfo: (field, value) => {
        set({ [field]: value });
      },

      addRoute: () => {
        set((state) => ({
          routes: [...state.routes, { ...emptyRoute }],
        }));
      },

      removeRoute: (index) => {
        set((state) => ({
          routes: state.routes.filter((_, routeIndex) => routeIndex !== index),
        }));
      },

      updateRoute: (index, field, value) => {
        set((state) => ({
          routes: state.routes.map((route, routeIndex) =>
            routeIndex === index ? { ...route, [field]: value } : route,
          ),
        }));
      },

      addItem: () => {
        set((state) => ({
          items: [...state.items, { ...emptyItem }],
        }));
      },

      removeItem: (index) => {
        set((state) => ({
          items: state.items.filter((_, itemIndex) => itemIndex !== index),
        }));
      },

      updateItem: (index, field, value) => {
        set((state) => ({
          items: state.items.map((item, itemIndex) =>
            itemIndex === index ? { ...item, [field]: value } : item,
          ),
        }));
      },

      resetForm: () => {
        set(initialState);
      },
    }),
    {
      name: "spid-create-shipment-draft",
      partialize: (state) => ({
        title: state.title,
        description: state.description,
        is_round_trip: state.is_round_trip,
        routes: state.routes,
        items: state.items.map((item) => ({
          ...item,
          image_file: null,
        })),
      }),
    },
  ),
);

export default useCreateShipmentStore;
