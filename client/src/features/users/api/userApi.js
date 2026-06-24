import axiosInstance from "@/lib/api/axiosInstance";

export async function searchUsersApi(query, location_id, role) {
  const response = await axiosInstance.get("/users/search", {
    params: {
      q: query,
      location_id: location_id,
      role: role,
    },
  });

  // return response.data;
  return response.data.data;
}

export async function getMyProfileApi() {
  const response = await axiosInstance.get("/users/me");

  return response.data;
}
