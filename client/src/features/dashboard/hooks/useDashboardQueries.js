import { useQuery } from "@tanstack/react-query";
import { getDashboardUserApi } from "../api/dashboardApi";

export function useDashboardUserQuery(options = {}) {
  return useQuery({
    queryKey: ["dashboard", "user"],
    queryFn: getDashboardUserApi,
    ...options,
  });
}
