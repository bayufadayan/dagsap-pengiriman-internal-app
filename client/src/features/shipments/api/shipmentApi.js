import api from "@/lib/api/client";

export async function getShipmentDetailById(id) {
  const response = await api.get(`/shipments/${encodeURIComponent(id)}/view`);

  return response.data.data;
}
