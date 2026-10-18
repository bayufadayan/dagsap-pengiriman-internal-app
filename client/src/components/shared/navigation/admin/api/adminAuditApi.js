import api from "@/lib/api/client";

export async function getAdminAuditLogs(params = {}, options = {}) {
  const response = await api.get("/admin/audit-logs", { ...options, params });

  return response.data.data;
}

export async function getAdminAuditLogById(id, options = {}) {
  const response = await api.get(`/admin/audit-logs/${encodeURIComponent(id)}`, options);

  return response.data.data;
}
