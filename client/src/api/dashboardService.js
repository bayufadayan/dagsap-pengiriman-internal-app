import axiosInstance from "@/api/axiosInstance";

export async function getAdminDashboardApi() {
  const response = await axiosInstance.get("/dashboard/admin");
  return response.data;
}

export async function getUserDashboardApi() {
  const response = await axiosInstance.get("/dashboard/user");
  return response.data;
}

export async function getDriverDashboardApi() {
  const response = await axiosInstance.get("/dashboard/driver");
  return response.data;
}
