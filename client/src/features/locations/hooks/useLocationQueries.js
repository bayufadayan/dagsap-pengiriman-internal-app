import { useQuery } from "@tanstack/react-query";
import { searchLocationsApi } from "../api/locationApi";

export function useLocationSearchQuery(query, options = {}) {
  return useQuery({
    queryKey: ["locations", "search", query],
    queryFn: () => searchLocationsApi(query),
    enabled: !!query,
    ...options,
  });
}
