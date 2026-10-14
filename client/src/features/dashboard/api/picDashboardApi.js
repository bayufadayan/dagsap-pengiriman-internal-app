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

export async function updatePicBoxDetails(boxId, { name, destinationLocationId }) {
  const payload = {};

  if (name !== undefined) {
    payload.name = name;
  }

  if (destinationLocationId !== undefined) {
    payload.destination_location_id = destinationLocationId;
  }

  const response = await api.patch(`/boxes/${encodeURIComponent(boxId)}/details`, payload);

  return response.data.data;
}

export async function lockPicBox(boxId) {
  const response = await api.patch(`/boxes/${encodeURIComponent(boxId)}/lock`);

  return response.data.data;
}

export async function unlockPicBox(boxId) {
  const response = await api.patch(`/boxes/${encodeURIComponent(boxId)}/unlock`);

  return response.data.data;
}

export async function emptyPicBox(boxId) {
  const response = await api.delete(`/boxes/${encodeURIComponent(boxId)}/shipments`);

  return response.data.data;
}

export async function removePicBoxShipments(boxId, shipmentIds) {
  const response = await api.delete("/boxes/" + encodeURIComponent(boxId) + "/shipments/selected", {
    data: {
      shipment_ids: shipmentIds,
    },
  });

  return response.data.data;
}

export async function assignPicBoxDriver(boxId, { driverId, kenekId = null, toLocationId }) {
  const response = await api.post("/boxes/" + encodeURIComponent(boxId) + "/driver-assignment", {
    driver_id: driverId,
    kenek_id: kenekId,
    to_location_id: toLocationId,
  });

  return response.data.data;
}

export async function cancelPicBoxDriverAssignment(boxId) {
  const response = await api.delete("/boxes/" + encodeURIComponent(boxId) + "/driver-assignment");

  return response.data.data;
}

export async function deletePicBox(boxId) {
  const response = await api.delete(`/boxes/${encodeURIComponent(boxId)}`);

  return response.data.data;
}

export async function addPicBoxShipments(boxId, shipmentIds) {
  const response = await api.post(`/boxes/${encodeURIComponent(boxId)}/shipments`, {
    shipment_ids: shipmentIds,
  });

  return response.data.data;
}

export async function unloadPicIncomingShipments(boxId, shipmentIds) {
  const response = await api.patch(`/boxes/${encodeURIComponent(boxId)}/shipments/unload`, {
    shipment_ids: shipmentIds,
  });

  return response.data.data;
}

export async function getPicForwardBoxOptions(boxId, options = {}) {
  const response = await api.get(`/boxes/${encodeURIComponent(boxId)}/forward-options`, options);

  return response.data.data;
}

export async function forwardPicIncomingShipments(boxId, shipmentIds, targetBoxId) {
  const response = await api.post(`/boxes/${encodeURIComponent(boxId)}/shipments/forward`, {
    shipment_ids: shipmentIds,
    target_box_id: targetBoxId,
  });

  return response.data.data;
}

export async function getPicCourierOptions(options = {}) {
  const response = await api.get("/courier/options", options);

  return response.data.data;
}

export async function entrustPicIncomingShipments(boxId, shipmentIds, courierId) {
  const response = await api.post(`/boxes/${encodeURIComponent(boxId)}/shipments/entrust`, {
    shipment_ids: shipmentIds,
    courier_id: courierId,
  });

  return response.data.data;
}
