import axiosInstance, { axiosPublic } from "@/lib/api/axiosInstance";
import { resolveShipmentDetailResponse, resolveShipmentListResponse } from "../utils/shipmentResponse";

export async function createShipmentRequest(payload) {
  const response = await axiosInstance.post("/shipments", payload);

  return response.data;
}

export async function getMyShipmentsRequest(params = {}) {
  const response = await axiosInstance.get("/shipments/my", {
    params,
  });

  return response.data;
}

export async function getIncomingShipmentsRequest(params = {}) {
  const response = await axiosInstance.get("/shipments/incoming/my", {
    params,
  });

  return response.data;
}

export async function getShipmentDetailRequest(shipmentId) {
  const response = await axiosInstance.get(`/shipments/${shipmentId}/detail`);

  return response.data;
}

export async function getShipmentTrackingRequest(shipmentId) {
  const response = await axiosInstance.get(`/shipments/${shipmentId}/tracking`);

  return response.data;
}

export async function getPublicTrackingRequest(shipmentCode) {
  const code = String(shipmentCode || "").trim().toUpperCase();
  const response = await axiosPublic.get(`/public/tracking/${encodeURIComponent(code)}`);

  return response.data?.data || null;
}

export async function confirmShipmentReceivedRequest({ shipmentId, notes }) {
  const response = await axiosInstance.post(`/shipments/${shipmentId}/confirm-received`, { notes });

  return response.data;
}

export async function cancelShipmentRequest({ shipmentId, reason }) {
  const response = await axiosInstance.post(`/shipments/${shipmentId}/cancel`, { reason });

  return response.data;
}

export async function createReturnShipmentRequest({ shipmentId, payload }) {
  const response = await axiosInstance.post(`/shipments/${shipmentId}/create-return`, payload);

  return response.data;
}

export async function uploadShipmentItemImagesRequest(formData) {
  const response = await axiosInstance.post("/uploads/", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });

  return response.data?.data || {};
}

export async function findShipmentByCodeRequest(code) {
  const query = code.trim().toUpperCase();
  const params = { page: 1, limit: 10, q: query };
  const results = await Promise.allSettled([getMyShipmentsRequest(params), getIncomingShipmentsRequest(params)]);
  const rows = results.flatMap((result) => {
    if (result.status !== "fulfilled") return [];
    return resolveShipmentListResponse(result.value).rows;
  });
  const exactMatch = rows.find((shipment) => String(shipment?.code || "").toUpperCase() === query);

  if (!exactMatch?.id) return null;

  const detail = await getShipmentDetailRequest(exactMatch.id);
  return resolveShipmentDetailResponse(detail);
}
