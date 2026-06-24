import axiosInstance from "@/lib/api/axiosInstance";

export async function getDashboardUserApi() {
  const response = await axiosInstance.get("/dashboard/user");

  return response.data;
}
