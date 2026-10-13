import api from "@/lib/api/client";

import { mapDriverDashboardData } from "../helper/driverDashboardMapper";

export async function getDriverDashboard(options = {}) {
  const response = await api.get("/dashboard/driver", options);

  return mapDriverDashboardData(response.data.data);
}

export async function getDriverBoxShipments(boxId, activeOnly = true, options = {}) {
  const response = await api.get(`/boxes/${encodeURIComponent(boxId)}/shipments`, {
    ...options,
    params: {
      ...options.params,
      active_only: activeOnly,
    },
  });

  return response.data.data;
}

export async function getManualPickupOptions(options = {}) {
  const response = await api.get("/driver-trips/manual-pickup/options", options);

  return response.data.data;
}

export async function createManualPickup(payload) {
  const response = await api.post("/driver-trips/manual-pickup", payload);

  return response.data.data;
}

export async function departDriverTrip(tripId, shipmentIds) {
  const response = await api.post(`/driver-trips/${encodeURIComponent(tripId)}/depart`, {
    shipment_ids: shipmentIds,
  });

  return response.data.data;
}

export async function arriveDriverTrip(tripId, payload) {
  const response = await api.post(`/driver-trips/${encodeURIComponent(tripId)}/arrive`, payload);

  return response.data.data;
}
