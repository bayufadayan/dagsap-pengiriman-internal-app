import axiosInstance from "@/api/axiosInstance";
import { getUserDashboardApi } from "./dashboardService";

export async function getUserDashboardOverviewApi() {
  return getUserDashboardApi();
}


export async function getMyProfileApi() {
  const response = await axiosInstance.get("/users/me");
  return response.data;
}

export async function updateMyProfileApi(payload) {
  const response = await axiosInstance.patch("/users/me", payload);
  return response.data;
}

export async function getAllUsersApi(role) {
  const response = await axiosInstance.get("/users", {
    params: role ? { role } : undefined,
  });

  return response.data;
}

export async function getUserByIdApi(id) {
  const response = await axiosInstance.get(`/users/${id}`);
  return response.data;
}

export async function createUserApi(payload) {
  const response = await axiosInstance.post("/auth/register", payload);
  return response.data;
}

export async function updateUserByIdApi(id, payload) {
  const response = await axiosInstance.patch(`/users/${id}`, payload);
  return response.data;
}

export async function deleteUserByIdApi(id) {
  const response = await axiosInstance.delete(`/users/${id}`);
  return response.data;
}
