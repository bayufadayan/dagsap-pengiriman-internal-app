import axiosInstance from "./axiosInstance";

export async function getMyProfileApi() {
  const response = await axiosInstance.get("/users/me");
  return response.data;
}

export async function updateMyProfileApi(payload) {
  const response = await axiosInstance.patch("/users/me", payload);
  return response.data;
}
