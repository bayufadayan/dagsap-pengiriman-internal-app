import { useQuery } from "@tanstack/react-query";
import { getDashboardUserRequest, getDashboardPicRequest } from "../api/dashboardApi";

export function useUserDashboardQuery(options = {}) {
  return useQuery({
    queryKey: ["dashboard", "user"],
    queryFn: getDashboardUserRequest,
    ...options,
  });
}

export function usePicDashboardQuery(options = {}) {
  return useQuery({
    queryKey: ["dashboard", "pic"],
    queryFn: getDashboardPicRequest,
    ...options,
  });
}
