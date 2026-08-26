import { useQuery } from "@tanstack/react-query";

import axiosInstance from "@/lib/api/axiosInstance";
import useAuthStore from "@/stores/authStore";

export const USER_SHIPMENT_NAV_COUNTS_QUERY_KEY = ["navigation", "user", "shipment-counts"];

function normalizeCount(value) {
  const count = Number(value);
  return Number.isFinite(count) && count > 0 ? count : 0;
}

async function getUserShipmentNavCounts() {
  const response = await axiosInstance.get("/dashboard/user");
  const stats = response?.data?.data?.stats || {};

  return {
    mine: normalizeCount(stats.active_shipments),
    incoming: normalizeCount(stats.incoming_shipments),
  };
}

export default function useUserShipmentNavCounts() {
  const user = useAuthStore((state) => state.user);
  const isUser = user?.role === "user";
  const countsQuery = useQuery({
    queryKey: [...USER_SHIPMENT_NAV_COUNTS_QUERY_KEY, user?.id],
    queryFn: getUserShipmentNavCounts,
    enabled: isUser && Boolean(user?.id),
    staleTime: 30_000,
    refetchInterval: 60_000,
    refetchIntervalInBackground: false,
    retry: false,
  });

  return {
    counts: countsQuery.data || { mine: 0, incoming: 0 },
    refreshCounts: countsQuery.refetch,
  };
}
