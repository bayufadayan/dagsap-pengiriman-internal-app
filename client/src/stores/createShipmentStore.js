import { create } from "zustand";
import { persist } from "zustand/middleware";

const useCreateShipmentStore = create(
  persist(
    (set) => ({
      // State Form
      title: "",
      description: "",
      is_round_trip: false,
      routes: [],
      items: [],

      // Actions Update Info
      updateInfo: (field, value) => set({ [field]: value }),

      // Actions Routes
      addRoute: () =>
        set((state) => ({
          routes: [
            ...state.routes,
            {
              recipient_user_id: "",
              recipient_name: "",
              office_location_id: "",
              location_name: "",
              notes: "",
            },
          ],
        })),
      removeRoute: (index) =>
        set((state) => ({
          routes: state.routes.filter((_, i) => i !== index),
        })),
      updateRoute: (index, field, value) =>
        set((state) => {
          const newRoutes = [...state.routes];
          newRoutes[index][field] = value;
          return { routes: newRoutes };
        }),

      // Actions Items
      addItem: () =>
        set((state) => ({
          items: [
            ...state.items,
            { item_name: "", item_type: "document", description: "", image_file: null },
          ],
        })),
      removeItem: (index) =>
        set((state) => ({
          items: state.items.filter((_, i) => i !== index),
        })),
      updateItem: (index, field, value) =>
        set((state) => {
          const newItems = [...state.items];
          newItems[index][field] = value;
          return { items: newItems };
        }),

      // Reset Form setelah berhasil submit
      resetForm: () =>
        set({
          title: "",
          description: "",
          is_round_trip: false,
          routes: [],
          items: [],
        }),
    }),
    {
      name: "spid-create-shipment-draft", // Nama key di LocalStorage
      // Partialize: File API (image_file) nggak bisa di-JSON-stringify ke LocalStorage,
      // jadi kita skip image_file supaya aplikasinya nggak crash saat refresh.
      partialize: (state) => ({
        ...state,
        items: state.items.map((item) => ({ ...item, image_file: null })),
      }),
    },
  ),
);

export default useCreateShipmentStore;
