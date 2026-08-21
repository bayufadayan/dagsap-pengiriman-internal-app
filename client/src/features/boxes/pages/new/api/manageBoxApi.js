import axiosInstance from "@/lib/api/axiosInstance";

function getLocalDate() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export async function createBoxRequest(locationId, name, destinationLocationId) {
  const normalizedName = name?.trim();
  const response = await axiosInstance.post("/boxes", {
    location_id: locationId,
    ...(destinationLocationId ? { destination_location_id: destinationLocationId } : {}),
    box_date: getLocalDate(),
    ...(normalizedName ? { name: normalizedName } : {}),
  });

  return response.data?.data;
}

export async function getBoxDestinationLocationsRequest(locationId) {
  const response = await axiosInstance.get("/locations/search", {
    params: {
      q: "",
      ...(locationId ? { exclude: locationId } : {}),
    },
  });

  const payload = response.data?.data;
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.rows)) return payload.rows;
  return [];
}

export async function updateBoxNameRequest(boxId, name) {
  const response = await axiosInstance.patch(`/boxes/${boxId}`, {
    name: name?.trim() || null,
  });

  return response.data;
}

export async function updateBoxDestinationRequest(boxId, destinationLocationId) {
  const response = await axiosInstance.patch(`/boxes/${boxId}`, {
    destination_location_id: destinationLocationId,
  });

  return response.data?.data;
}

export async function getActiveBoxShipmentsRequest(boxId, { activeOnly = true } = {}) {
  const response = await axiosInstance.get(`/boxes/${boxId}/shipments`, {
    params: { active_only: activeOnly },
  });

  return response.data?.data?.box_shipments || [];
}

export async function removeShipmentFromBoxRequest(boxId, shipmentId, reason) {
  const response = await axiosInstance.post(`/boxes/${boxId}/remove-shipment`, {
    shipment_id: shipmentId,
    reason,
  });

  return response.data;
}

export async function lockBoxRequest(boxId) {
  const response = await axiosInstance.post(`/boxes/${boxId}/lock`, {
    notes: "Box dikunci oleh PIC dari halaman Kelola Box.",
  });

  return response.data;
}

export async function assignDriverToBoxRequest(boxId, driverId, destinationLocationId) {
  const response = await axiosInstance.post(`/boxes/${boxId}/assign-driver`, {
    driver_id: driverId,
    to_location_id: destinationLocationId,
    notes: "Driver ditugaskan oleh PIC dari halaman Kelola Box.",
  });

  return response.data?.data;
}

export async function cancelDriverAssignmentRequest(boxId) {
  const response = await axiosInstance.delete(`/boxes/${boxId}/driver-assignment`);
  return response.data?.data;
}

export async function unlockBoxRequest(box) {
  const response = await axiosInstance.post(`/boxes/${box.id}/unlock`);

  return response.data;
}

export async function deleteBoxRequest(boxId) {
  const response = await axiosInstance.delete(`/boxes/${boxId}`);
  return response.data;
}

export async function getShipmentBoxQueueRequest() {
  const response = await axiosInstance.get("/shipments/box-queue", {
    params: { page: 1, limit: 100 },
  });

  return response.data?.data || {
    ready_for_box: [],
    ready_to_receive: [],
  };
}

export async function addShipmentToBoxRequest(boxId, shipmentId) {
  const response = await axiosInstance.post(`/boxes/${boxId}/scan-shipment`, {
    shipment_id: shipmentId,
    notes: "Shipment ditambahkan melalui antrean Kelola Box.",
  });

  return response.data;
}
