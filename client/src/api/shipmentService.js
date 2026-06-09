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

function getResponseData(response) {
  return response?.data ?? response ?? null;
}

function getIncomingRows(response) {
  const data = getResponseData(response);

  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.incoming)) return data.incoming;

  return [];
}

function findIncomingByIdentifier(rows = [], identifier) {
  const stringId = String(identifier ?? "");

  return rows.find((item) => {
    const shipment = item?.route?.shipment ?? item?.shipment ?? {};
    const route = item?.route ?? {};

    return [
      item?.id,
      item?.recipient_id,
      item?.route_id,
      route?.id,
      route?.shipment_id,
      shipment?.id,
      shipment?.shipment_code,
    ]
      .filter((value) => value !== undefined && value !== null)
      .some((value) => String(value) === stringId);
  });
}

function findRouteInShipment(shipment, routeId) {
  const routes = Array.isArray(shipment?.routes) ? shipment.routes : [];

  return routes.find((route) => String(route?.id) === String(routeId)) || null;
}

function findRecipientInRoute(route, recipientId) {
  const recipients = Array.isArray(route?.recipients) ? route.recipients : [];

  return recipients.find((recipient) => String(recipient?.id) === String(recipientId)) || null;
}

async function getFullShipmentDetailFromIncoming(incoming) {
  const shipment = incoming?.route?.shipment ?? incoming?.shipment ?? null;
  const shipmentIdentifier =
    shipment?.id ?? incoming?.route?.shipment_id ?? shipment?.shipment_code;

  if (!shipmentIdentifier) return null;

  try {
    const response = shipment?.shipment_code
      ? await getShipmentByCodeApi(shipment.shipment_code)
      : await getShipmentByIdApi(shipmentIdentifier);

    return response?.data ?? null;
  } catch {
    return null;
  }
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
  const rows = getIncomingRows(response);
  const incoming = findIncomingByIdentifier(rows, incomingId);

  if (!incoming) {
    throw buildNotFoundError("Detail penerimaan tidak ditemukan.");
  }

  const fullShipment = await getFullShipmentDetailFromIncoming(incoming);
  const currentRoute =
    findRouteInShipment(fullShipment, incoming?.route_id || incoming?.route?.id) ||
    incoming?.route ||
    null;
  const currentRecipient = findRecipientInRoute(currentRoute, incoming?.id) || incoming;

  return {
    ...response,
    data: {
      ...incoming,
      ...currentRecipient,
      route: {
        ...(incoming?.route || {}),
        ...(currentRoute || {}),
        shipment: fullShipment || incoming?.route?.shipment || incoming?.shipment || null,
      },
      items: Array.isArray(currentRecipient?.items)
        ? currentRecipient.items
        : Array.isArray(incoming?.items)
          ? incoming.items
          : [],
      fullShipment,
    },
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

export async function confirmReceiveShipmentApi(recipientId, payload = {}) {
  const response = await axiosInstance.patch(
    `/shipments/incoming/${encodeURIComponent(recipientId)}/confirm-receive`,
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
