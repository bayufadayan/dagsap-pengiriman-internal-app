import { useQuery } from "@tanstack/react-query";

import {
  getIncomingShipmentsRequest,
  getMyShipmentsRequest,
  getPublicTrackingRequest,
  getShipmentDetailRequest,
  getShipmentTrackingRequest,
} from "../api/shipmentApi";
import { shipmentQueryKeys } from "../constants/shipmentConstants";

export function useMyShipmentsQuery(params = {}, options = {}) {
  return useQuery({
    queryKey: shipmentQueryKeys.my(params),
    queryFn: () => getMyShipmentsRequest(params),
    placeholderData: (previousData) => previousData,
    retry: false,
    ...options,
  });
}

export function useIncomingShipmentsQuery(params = {}, options = {}) {
  return useQuery({
    queryKey: shipmentQueryKeys.incoming(params),
    queryFn: () => getIncomingShipmentsRequest(params),
    placeholderData: (previousData) => previousData,
    retry: false,
    ...options,
  });
}

export function useShipmentDetailQuery(shipmentId, options = {}) {
  return useQuery({
    queryKey: shipmentQueryKeys.detail(shipmentId),
    queryFn: () => getShipmentDetailRequest(shipmentId),
    enabled: Boolean(shipmentId),
    retry: false,
    ...options,
  });
}

export function useShipmentTrackingQuery(shipmentId, options = {}) {
  return useQuery({
    queryKey: shipmentQueryKeys.tracking(shipmentId),
    queryFn: () => getShipmentTrackingRequest(shipmentId),
    enabled: Boolean(shipmentId),
    retry: false,
    ...options,
  });
}

export function usePublicTrackingQuery(shipmentCode, options = {}) {
  return useQuery({
    queryKey: shipmentQueryKeys.publicTracking(shipmentCode),
    queryFn: () => getPublicTrackingRequest(shipmentCode),
    enabled: Boolean(shipmentCode),
    retry: false,
    ...options,
  });
}
