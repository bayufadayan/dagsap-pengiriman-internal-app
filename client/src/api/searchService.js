import axiosInstance from "@/api/axiosInstance";

export async function searchUsersApi(query) {
  const response = await axiosInstance.get("/users/search", {
    params: {
      q: query,
    },
  });

  return response.data;
}

export async function searchLocationsApi(query) {
  const response = await axiosInstance.get("/locations/search", {
    params: {
      q: query,
    },
  });

  return response.data;
}

// LEGACY CODE
export async function getAvailableDriversApi() {
  const response = await axiosInstance.get("/drivers/available");
  return response.data;
}

export async function getMonitoringShipmentsApi() {
  const response = await axiosInstance.get("/monitoring/shipments");
  return response.data;
}
