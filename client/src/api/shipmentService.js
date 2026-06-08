import axiosInstance from "@/api/axiosInstance";

function buildNotFoundError(message) {
  const error = new Error(message);
  error.response = {
    status: 404,
    data: {
      success: false,
      message,
      data: null,
    },
  };
  return error;
}

export async function uploadShipmentImagesApi(formData) {
  const response = await axiosInstance.post("/uploads", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });

  return response.data;
}

export async function createShipmentRequest(payload) {
  const response = await axiosInstance.post("/shipments", payload);

  return response.data;
}

export async function getMyShipmentsApi(params = {}) {
  const response = await axiosInstance.get("/shipments/my", { params });
  return response.data;
}

export async function getIncomingShipmentsApi(params = {}) {
  const response = await axiosInstance.get("/shipments/incoming", { params });
  return response.data;
}

export async function getIncomingShipmentDetailApi(incomingId) {
  const response = await getIncomingShipmentsApi({ limit: 100 });
  const incoming = response?.data?.incoming ?? [];
  const stringId = String(incomingId ?? "");

  const detail = incoming.find((item) => {
    const shipment = item?.route?.shipment;

    return [
      item?.id,
      item?.route_id,
      item?.route?.id,
      item?.route?.shipment_id,
      shipment?.id,
      shipment?.shipment_code,
    ]
      .filter((value) => value !== undefined && value !== null)
      .some((value) => String(value) === stringId);
  });

  if (!detail) {
    throw buildNotFoundError("Detail penerimaan tidak ditemukan.");
  }

  return {
    ...response,
    data: detail,
  };
}

export async function getShipmentByIdApi(shipmentId) {
  const response = await axiosInstance.get(`/shipments/${encodeURIComponent(shipmentId)}`);
  return response.data;
}

export async function getShipmentByCodeApi(code) {
  const response = await axiosInstance.get(`/shipments/track/${encodeURIComponent(code)}`);
  return response.data;
}

export async function cancelShipmentApi(id, payload) {
  const response = await axiosInstance.patch(`/shipments/${id}/cancel`, payload);
  return response.data;
}

export async function confirmReceiveShipmentApi(routeId, payload) {
  const response = await axiosInstance.patch(
    `/shipments/incoming/${routeId}/confirm-receive`,
    payload,
  );

  return response.data;
}

// LEGACY CODE
export async function assignDriverApi(shipmentId, payload) {
  const response = await axiosInstance.patch(`/shipments/${shipmentId}/assign-driver`, payload);
  return response.data;
}

export async function getAllShipmentsApi(params = {}) {
  const response = await axiosInstance.get("/shipments", { params });
  return response.data;
}

export async function updateShipmentStatusApi(shipmentId, payload) {
  const response = await axiosInstance.patch(`/shipments/${shipmentId}/status`, payload);
  return response.data;
}
