import api from "@/lib/api/client";

export async function getShipmentTrackingByCode(code) {
  const response = await api.get(`/shipments/tracking/${encodeURIComponent(code)}`);

  return response.data.data;
}
