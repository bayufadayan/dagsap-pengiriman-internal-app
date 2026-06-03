import { useQuery } from "@tanstack/react-query";

import { getMyProfileApi } from "@/api/userService";
import { queryKeys } from "@/lib/constants/queryKeys";

export function useMyProfileQuery(options = {}) {
  return useQuery({
    queryKey: queryKeys.users.me,
    queryFn: getMyProfileApi,
    staleTime: 1000 * 60 * 3,
    ...options,
  });
}
