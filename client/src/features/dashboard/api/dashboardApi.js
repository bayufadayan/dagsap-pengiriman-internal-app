import axiosInstance from "@/lib/api/axiosInstance";

export async function getDashboardAdminRequest() {
  const response = await axiosInstance.get("/dashboard/admin");

  return response.data;
}

export async function getDashboardUserRequest() {
  const response = await axiosInstance.get("/dashboard/user");

  return response.data;
}

export async function getDashboardPicRequest() {
  const response = await axiosInstance.get("/dashboard/pic");

  return response.data;
}
