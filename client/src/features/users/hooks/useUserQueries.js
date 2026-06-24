import { useQuery } from "@tanstack/react-query";
import { searchUsersApi } from "../api/userApi";

export function useUserSearchQuery(query, location_id, role, options = {}) {
  return useQuery({
    queryKey: ["users", "search", query, location_id, role],
    queryFn: () => searchUsersApi(query, location_id, role),
    enabled: !!query,
    ...options,
  });
}
