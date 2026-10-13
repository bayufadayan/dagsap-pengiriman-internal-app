import api from "@/lib/api/client";

import { mapCourierDashboardData } from "../helper/courierDashboardMapper";

export async function getCourierDashboard(options = {}) {
  const response = await api.get("/dashboard/courier", options);

  return mapCourierDashboardData(response.data.data);
}
