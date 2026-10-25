import api from "@/lib/api/client";

export async function getOperationalHistory(kind, params, options = {}) {
  const paths = {
    boxes: "/boxes/history",
    trips: "/driver-trips/history",
    courier: "/courier/history",
  };
  const response = await api.get(paths[kind], { ...options, params });
  return response.data.data;
}

export async function getHistoryBoxShipments(id, options = {}) {
  const response = await api.get(`/boxes/${encodeURIComponent(id)}/shipments`, {
    ...options,
    params: { active_only: false },
  });
  return response.data.data;
}
