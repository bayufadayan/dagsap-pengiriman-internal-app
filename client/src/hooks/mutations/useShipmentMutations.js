import { useMutation, useQueryClient } from "@tanstack/react-query";

import {
  cancelShipmentApi,
  confirmReceiveShipmentApi,
  createShipmentRequest,
} from "@/api/shipmentService";

import { queryKeys } from "@/lib/constants/queryKeys";

export function useCreateShipmentMutation(options = {}) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ["shipments", "create"],
    mutationFn: createShipmentRequest,
    ...options,
    onSuccess: (response, variables, context) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.shipments.all,
      });

      options.onSuccess?.(response, variables, context);
    },
  });
}

export function useCancelShipmentMutation(options = {}) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ["shipments", "cancel"],
    mutationFn: ({ id, reason }) => cancelShipmentApi(id, { reason }),
    ...options,
    onSuccess: (response, variables, context) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.shipments.all,
      });

      options.onSuccess?.(response, variables, context);
    },
  });
}

export function useConfirmReceiveShipmentMutation(options = {}) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ["shipments", "confirm-receive"],
    mutationFn: ({ routeId, notes }) => confirmReceiveShipmentApi(routeId, { notes }),
    ...options,
    onSuccess: (response, variables, context) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.shipments.all,
      });

      options.onSuccess?.(response, variables, context);
    },
  });
}
