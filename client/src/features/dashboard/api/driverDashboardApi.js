import api from "@/lib/api/client";

import { mapDriverDashboardData } from "../helper/driverDashboardMapper";

export async function getDriverDashboard(options = {}) {
  const response = await api.get("/dashboard/driver", options);

  return mapDriverDashboardData(response.data.data);
}

export async function getDriverBoxShipments(boxId, activeOnly = true, options = {}) {
  const response = await api.get(`/boxes/${encodeURIComponent(boxId)}/shipments`, {
    ...options,
    params: {
      ...options.params,
      active_only: activeOnly,
    },
  });

  return response.data.data;
}
