import api from "@/lib/api/client";

export async function getUserDashboard() {
  const response = await api.get("/dashboard/user");

  return response.data.data;
}
