import { useQuery } from "@tanstack/react-query";
import { myShipmentsRequest } from "../api/shipmentApi";

export function useMyShipmentsQuery(params = {}, options = {}) {
  return useQuery({
    queryKey: ["shipments", "my", params],
    queryFn: () => myShipmentsRequest(params),
    placeholderData: (previousData) => previousData,
    ...options,
  });
}
