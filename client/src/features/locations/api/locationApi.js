import axiosInstance from "@/lib/api/axiosInstance";

export async function searchLocationsApi(query) {
  const response = await axiosInstance.get("/locations/search", {
    params: {
      q: query,
    },
  });

  // return response.data;
  return response.data.data;
}
