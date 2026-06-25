import { useQuery } from "@tanstack/react-query";

import axiosInstance from "@/lib/api/axiosInstance";

async function fetchBoxListAtLocation({ location_id, keyword, status } = {}) {
  const params = new URLSearchParams();

  if (location_id) params.append("location_id", location_id);
  if (keyword) params.append("keyword", keyword);
  if (status && status !== "all") params.append("status", status);

  const response = await axiosInstance.get(`/boxes/search?${params.toString()}`);

  return response.data;
}

async function fetchIncomingBoxListAtLocation({ location_id, keyword, status } = {}) {
  const params = new URLSearchParams();

  if (location_id) params.append("location_id", location_id);
  if (keyword) params.append("q", keyword);
  if (status && status !== "all") params.append("status", status);

  const response = await axiosInstance.get(`/boxes/incoming?${params.toString()}`);

  return response.data;
}

export function useBoxListAtLocation({ location_id, keyword, status } = {}) {
  return useQuery({
    queryKey: ["boxes", "location", location_id, keyword, status],
    queryFn: () => fetchBoxListAtLocation({ location_id, keyword, status }),
    enabled: Boolean(location_id),
  });
}

export function useBoxListIncomingAtLocation({ location_id, keyword, status } = {}) {
  return useQuery({
    queryKey: ["boxes", "incoming", location_id, keyword, status],
    queryFn: () => fetchIncomingBoxListAtLocation({ location_id, keyword, status }),
    enabled: Boolean(location_id),
  });
}