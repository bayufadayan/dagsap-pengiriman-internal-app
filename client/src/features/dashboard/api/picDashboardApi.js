import api from "@/lib/api/client";

import {
  mapPicBoxShipmentsData,
  mapPicDriverMonitoringData,
  mapPicManageData,
  mapPicShipmentQueueData,
} from "../helper/picDashboardMapper";

export async function getPicManageData(options = {}) {
  const response = await api.get("/boxes/manage", options);

  return mapPicManageData(response.data.data);
}

export async function getPicDriverMonitoring(options = {}) {
  const response = await api.get("/drivers/monitoring", options);

  return mapPicDriverMonitoringData(response.data.data);
}

export async function getPicShipmentQueue(options = {}) {
  const response = await api.get("/shipments/box-queue", options);

  return mapPicShipmentQueueData(response.data.data);
}

export async function getPicBoxShipments(boxId, activeOnly = true, options = {}) {
  const response = await api.get(`/boxes/${encodeURIComponent(boxId)}/shipments`, {
    ...options,
    params: {
      ...options.params,
      active_only: activeOnly,
    },
  });

  return mapPicBoxShipmentsData(response.data.data);
}

export async function createPicBox({ name, destinationLocationId }) {
  const response = await api.post("/boxes", {
    name: name || null,
    destination_location_id: destinationLocationId || null,
  });

  return response.data.data;
}
