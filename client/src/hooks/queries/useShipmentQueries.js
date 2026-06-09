import { useQuery } from "@tanstack/react-query";

import {
  getIncomingShipmentDetailApi,
  getIncomingShipmentsApi,
  getMyShipmentsApi,
  getShipmentByCodeApi,
  getShipmentByIdApi,
} from "@/api/shipmentService";

import { queryKeys } from "@/lib/constants/queryKeys";

function isShipmentCode(value) {
  return /^SPID-/i.test(String(value ?? ""));
}

export function useMyShipmentsQuery(params = {}, options = {}) {
  return useQuery({
    queryKey: queryKeys.shipments.my(params),
    queryFn: () => getMyShipmentsApi(params),
    staleTime: 1000 * 60,
    ...options,
  });
}

export function useIncomingShipmentsQuery(params = {}, options = {}) {
  return useQuery({
    queryKey: queryKeys.shipments.incoming(params),
    queryFn: () => getIncomingShipmentsApi(params),
    staleTime: 1000 * 60,
    ...options,
  });
}

export function useIncomingShipmentDetailQuery(incomingId, options = {}) {
  return useQuery({
    queryKey: queryKeys.shipments.incomingDetail(incomingId),
    queryFn: () => getIncomingShipmentDetailApi(incomingId),
    enabled: Boolean(incomingId),
    staleTime: 1000 * 30,
    ...options,
  });
}

export function useShipmentDetailQuery(identifier, options = {}) {
  const isCode = isShipmentCode(identifier);

  return useQuery({
    queryKey: isCode
      ? queryKeys.shipments.track(identifier)
      : queryKeys.shipments.detail(identifier),
    queryFn: () => (isCode ? getShipmentByCodeApi(identifier) : getShipmentByIdApi(identifier)),
    enabled: Boolean(identifier),
    staleTime: 1000 * 30,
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
