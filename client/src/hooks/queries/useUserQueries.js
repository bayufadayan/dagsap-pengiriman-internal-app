import { useQuery } from "@tanstack/react-query";

import { getMyProfileApi } from "@/api/userService";
import { getUserDashboardApi } from "@/api/dashboardService";
import { queryKeys } from "@/lib/constants/queryKeys";

export function useUserDashboardQuery(options = {}) {
  return useQuery({
    queryKey: queryKeys.dashboard.user,
    queryFn: getUserDashboardApi,
    staleTime: 1000 * 60,
    ...options,
  });
}

export function useMyProfileQuery(options = {}) {
  return useQuery({
    queryKey: queryKeys.users.me,
    queryFn: getMyProfileApi,
    staleTime: 1000 * 60 * 3,
    ...options,
  });
}
