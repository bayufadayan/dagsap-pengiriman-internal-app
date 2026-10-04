import api from "@/lib/api/client";

export async function getUserDashboard() {
  const response = await api.get("/dashboard/user");

  return response.data.data;
}

export async function getMyShipments({ q = "", page = 1, limit = 10 } = {}) {
  const response = await api.get("/shipments/my", {
    params: {
      q,
      page,
      limit,
    },
  });

  return response.data.data;
}
