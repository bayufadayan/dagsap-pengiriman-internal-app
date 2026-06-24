import { useQuery } from "@tanstack/react-query";
import { searchUsersApi, getMyProfileApi } from "../api/userApi";

export function useUserSearchQuery(query, location_id, role, options = {}) {
  return useQuery({
    queryKey: ["users", "search", query, location_id, role],
    queryFn: () => searchUsersApi(query, location_id, role),
    enabled: !!query,
    ...options,
  });
}

export function useMyProfileQuery(options = {}) {
  return useQuery({
    queryKey: ["users", "me"],
    queryFn: () => getMyProfileApi(),
    ...options,
  });
}