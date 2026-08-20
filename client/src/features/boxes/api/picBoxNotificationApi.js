import axiosInstance from "@/lib/api/axiosInstance";

function getTotalData(response) {
  return Number(response.data?.data?.pagination?.totalData || 0);
}

export async function getPicBoxNotificationCounts(locationId) {
  const commonParams = { page: 1, limit: 1 };
  const [locationBoxesResponse, departedTripsResponse, arrivedTripsResponse] = await Promise.all([
    axiosInstance.get("/boxes", {
      params: { ...commonParams, location_id: locationId },
    }),
    axiosInstance.get("/driver-trips", {
      params: { ...commonParams, to_location_id: locationId, status: "departed" },
    }),
    axiosInstance.get("/driver-trips", {
      params: { ...commonParams, to_location_id: locationId, status: "arrived" },
    }),
  ]);

  return {
    location: getTotalData(locationBoxesResponse),
    incoming: getTotalData(departedTripsResponse) + getTotalData(arrivedTripsResponse),
  };
}
