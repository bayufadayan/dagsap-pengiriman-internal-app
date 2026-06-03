import { useQuery } from "@tanstack/react-query";

import {
  getIncomingShipmentsApi,
  getMyShipmentsApi,
  getShipmentByCodeApi,
} from "@/api/shipmentService";

import { queryKeys } from "@/lib/constants/queryKeys";

export function useMyShipmentsQuery(options = {}) {
  return useQuery({
    queryKey: queryKeys.shipments.my,
    queryFn: getMyShipmentsApi,
    staleTime: 1000 * 60,
    ...options,
  });
}

export function useIncomingShipmentsQuery(options = {}) {
  return useQuery({
    queryKey: queryKeys.shipments.incoming,
    queryFn: getIncomingShipmentsApi,
    staleTime: 1000 * 60,
    ...options,
  });
}

export function useShipmentTrackingQuery(code, options = {}) {
  return useQuery({
    queryKey: queryKeys.shipments.track(code),
    queryFn: () => getShipmentByCodeApi(code),
    enabled: Boolean(code),
    staleTime: 1000 * 30,
    ...options,
  });
}
