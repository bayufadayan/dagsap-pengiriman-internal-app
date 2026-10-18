import api from "@/lib/api/client";

export async function getAdminDashboardOverview(params = {}, options = {}) {
  const response = await api.get("/admin/dashboard/overview", { ...options, params });
  return response.data.data;
}

export async function getAdminDashboardTrends(params = {}, options = {}) {
  const response = await api.get("/admin/dashboard/trends", { ...options, params });
  return response.data.data;
}

export async function getAdminDashboardRankings(params = {}, options = {}) {
  const response = await api.get("/admin/dashboard/rankings", { ...options, params });
  return response.data.data;
}

export async function getAdminDashboardAlerts(params = {}, options = {}) {
  const response = await api.get("/admin/dashboard/alerts", { ...options, params });
  return response.data.data;
}

export async function getAdminDashboardRecent(params = {}, options = {}) {
  const response = await api.get("/admin/dashboard/recent-activities", { ...options, params });
  return response.data.data;
}
