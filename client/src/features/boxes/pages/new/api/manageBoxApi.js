import axiosInstance from "@/lib/api/axiosInstance";

export async function updateBoxNameRequest(boxId, name) {
  const response = await axiosInstance.patch(`/boxes/${boxId}`, {
    name: name?.trim() || null,
  });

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
