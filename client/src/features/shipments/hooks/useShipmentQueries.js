import { useQuery } from "@tanstack/react-query";
import {
  myShipmentsRequest,
  myShipmentsIncomingRequest,
  getShipmentsDetailsRequest,
} from "../api/shipmentApi";

export function useMyShipmentsQuery(params = {}, options = {}) {
  return useQuery({
    queryKey: ["shipments", "my", params],
    queryFn: () => myShipmentsRequest(params),
    placeholderData: (previousData) => previousData,
    ...options,
  });
}

export function useMyShipmentsIncomingQuery(params = {}, options = {}) {
  return useQuery({
    queryKey: ["shipments", "incoming", "my", params],
    queryFn: () => myShipmentsIncomingRequest(params),
    placeholderData: (previousData) => previousData,
    ...options,
  });
}

export function useShipmentDetailsQuery(shipmentId, options = {}) {
  return useQuery({
    queryKey: ["shipments", shipmentId],
    queryFn: () => getShipmentsDetailsRequest(shipmentId),
    placeholderData: (previousData) => previousData,
    ...options,
  });
}
