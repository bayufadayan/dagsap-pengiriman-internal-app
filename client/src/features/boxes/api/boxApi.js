import axiosInstance from "@/lib/api/axiosInstance";

export async function getBoxListAtLocationRequest({ location_id, keyword, status } = {}) {
  const params = new URLSearchParams();

  if (location_id) params.append("location_id", location_id);
  if (keyword) params.append("keyword", keyword);
  if (status && status !== "all") params.append("status", status);

  const response = await axiosInstance.get(`/boxes/search?${params.toString()}`);

  return response.data;
}
