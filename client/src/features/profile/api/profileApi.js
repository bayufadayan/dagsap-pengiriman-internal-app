import api from "@/lib/api/client";

export async function getMyProfile() {
  const response = await api.get("/users/me/profile");

  return response.data.data;
}
