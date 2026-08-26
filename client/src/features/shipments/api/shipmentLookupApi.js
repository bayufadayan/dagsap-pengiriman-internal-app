import axiosInstance from "@/lib/api/axiosInstance";

export async function searchShipmentLocations(keyword) {
  const response = await axiosInstance.get("/locations/search", {
    params: { q: keyword },
  });

  return response.data?.data || [];
}

export async function searchShipmentUsers(keyword, locationId) {
  const params = {
    q: keyword,
    role: "user",
    exclude_self: true,
  };

  if (locationId) {
    params.location_id = locationId;
  }

  const response = await axiosInstance.get("/users/search", {
    params,
  });

  return response.data?.data || [];
}
