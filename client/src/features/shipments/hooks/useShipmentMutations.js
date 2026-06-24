import { createShipmentRequest } from "../api/shipmentApi";
import { useMutation, useQueryClient } from "@tanstack/react-query";

export function useCreateShipmentMutation(options = {}) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ["shipments", "create"],
    mutationFn: createShipmentRequest,
    ...options,
    onSuccess: (response, variables, context) => {
      queryClient.invalidateQueries({ queryKey: ["shipments"] });
      options.onSuccess?.(response, variables, context);
    },
  });
}
