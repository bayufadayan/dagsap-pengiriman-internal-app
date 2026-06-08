import { create } from "zustand";
import { persist } from "zustand/middleware";
import { generateTempImageId } from "@/lib/utils/createShipmentPayload";

const initialState = {
  title: "",
  description: "",
  routes: [],
};

function createEmptyItem(order = 1) {
  return {
    temp_id: generateTempImageId("DOCUMENT", order),
    item_name: "",
    item_type: "DOCUMENT",
    description: "",
    image_file: null,
    image_name: "",
    is_round_trip: false,
  };
}

function createEmptyRecipient() {
  return {
    temp_id: globalThis.crypto?.randomUUID?.() || `recipient-${Date.now()}`,
    recipient_user_id: "",
    recipient_name: "",
    recipient_email: "",
    recipient_phone: "",
    notes: "",
    items: [createEmptyItem(1)],
  };
}

function createEmptyRoute() {
  return {
    temp_id: globalThis.crypto?.randomUUID?.() || `route-${Date.now()}`,
    office_location_id: "",
    location_name: "",
    location_code: "",
    location_address: "",
    notes: "",
    recipients: [createEmptyRecipient()],
  };
}

function getItemOrder(route) {
  const totalItems = (route.recipients || []).reduce(
    (total, recipient) => total + (recipient.items?.length || 0),
    0,
  );

  return totalItems + 1;
}

const useCreateShipmentStore = create(
  persist(
    (set) => ({
      ...initialState,

      updateInfo: (field, value) => {
        set({ [field]: value });
      },

      addRoute: () => {
        set((state) => ({
          routes: [...state.routes, createEmptyRoute()],
        }));
      },

      removeRoute: (routeIndex) => {
        set((state) => ({
          routes: state.routes.filter((_, index) => index !== routeIndex),
        }));
      },

      updateRoute: (routeIndex, field, value) => {
        set((state) => ({
          routes: state.routes.map((route, index) =>
            index === routeIndex ? { ...route, [field]: value } : route,
          ),
        }));
      },

      setRouteLocation: (routeIndex, location) => {
        set((state) => ({
          routes: state.routes.map((route, index) => {
            if (index !== routeIndex) return route;

            const nextLocationId = location?.id || location?.value || "";
            const shouldResetRecipients = route.office_location_id !== nextLocationId;

            return {
              ...route,
              office_location_id: nextLocationId,
              location_name: location?.label || location?.name || "",
              location_code: location?.code || location?.raw?.code || "",
              location_address: location?.address || location?.raw?.address || "",
              recipients: shouldResetRecipients ? [createEmptyRecipient()] : route.recipients,
            };
          }),
        }));
      },

      addRecipient: (routeIndex) => {
        set((state) => ({
          routes: state.routes.map((route, index) =>
            index === routeIndex
              ? { ...route, recipients: [...(route.recipients || []), createEmptyRecipient()] }
              : route,
          ),
        }));
      },

      removeRecipient: (routeIndex, recipientIndex) => {
        set((state) => ({
          routes: state.routes.map((route, index) =>
            index === routeIndex
              ? {
                  ...route,
                  recipients: route.recipients.filter(
                    (_, currentIndex) => currentIndex !== recipientIndex,
                  ),
                }
              : route,
          ),
        }));
      },

      updateRecipient: (routeIndex, recipientIndex, field, value) => {
        set((state) => ({
          routes: state.routes.map((route, index) =>
            index === routeIndex
              ? {
                  ...route,
                  recipients: route.recipients.map((recipient, currentIndex) =>
                    currentIndex === recipientIndex ? { ...recipient, [field]: value } : recipient,
                  ),
                }
              : route,
          ),
        }));
      },

      setRecipientUser: (routeIndex, recipientIndex, user) => {
        set((state) => ({
          routes: state.routes.map((route, index) =>
            index === routeIndex
              ? {
                  ...route,
                  recipients: route.recipients.map((recipient, currentIndex) =>
                    currentIndex === recipientIndex
                      ? {
                          ...recipient,
                          recipient_user_id: user?.id || user?.value || "",
                          recipient_name: user?.label || user?.fullname || "",
                          recipient_email: user?.email || user?.raw?.email || "",
                          recipient_phone: user?.phone || user?.raw?.phone || "",
                        }
                      : recipient,
                  ),
                }
              : route,
          ),
        }));
      },

      addItem: (routeIndex, recipientIndex) => {
        set((state) => ({
          routes: state.routes.map((route, index) => {
            if (index !== routeIndex) return route;

            const order = getItemOrder(route);

            return {
              ...route,
              recipients: route.recipients.map((recipient, currentIndex) =>
                currentIndex === recipientIndex
                  ? { ...recipient, items: [...(recipient.items || []), createEmptyItem(order)] }
                  : recipient,
              ),
            };
          }),
        }));
      },

      removeItem: (routeIndex, recipientIndex, itemIndex) => {
        set((state) => ({
          routes: state.routes.map((route, index) =>
            index === routeIndex
              ? {
                  ...route,
                  recipients: route.recipients.map((recipient, currentIndex) =>
                    currentIndex === recipientIndex
                      ? {
                          ...recipient,
                          items: recipient.items.filter(
                            (_, currentItemIndex) => currentItemIndex !== itemIndex,
                          ),
                        }
                      : recipient,
                  ),
                }
              : route,
          ),
        }));
      },

      updateItem: (routeIndex, recipientIndex, itemIndex, field, value) => {
        set((state) => ({
          routes: state.routes.map((route, index) =>
            index === routeIndex
              ? {
                  ...route,
                  recipients: route.recipients.map((recipient, currentIndex) =>
                    currentIndex === recipientIndex
                      ? {
                          ...recipient,
                          items: recipient.items.map((item, currentItemIndex) => {
                            if (currentItemIndex !== itemIndex) return item;

                            const nextItem = { ...item, [field]: value };

                            if (field === "item_type") {
                              nextItem.temp_id = generateTempImageId(value, currentItemIndex + 1);
                            }

                            return nextItem;
                          }),
                        }
                      : recipient,
                  ),
                }
              : route,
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
        routes: state.routes.map((route) => ({
          ...route,
          recipients: (route.recipients || []).map((recipient) => ({
            ...recipient,
            items: (recipient.items || []).map((item) => ({
              ...item,
              image_file: null,
              image_name: item.image_name || "",
            })),
          })),
        })),
      }),
    },
  ),
);

export default useCreateShipmentStore;
