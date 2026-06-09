import { useMutation, useQueryClient } from "@tanstack/react-query";

import {
  cancelShipmentApi,
  confirmReceiveShipmentApi,
  createShipmentRequest,
  uploadShipmentImagesApi,
} from "@/api/shipmentService";

import { queryKeys } from "@/lib/constants/queryKeys";

function invalidateShipmentRelatedQueries(queryClient) {
  queryClient.invalidateQueries({ queryKey: queryKeys.shipments.all });
  queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.user });
}

export function useUploadShipmentImagesMutation(options = {}) {
  return useMutation({
    mutationKey: ["shipments", "upload-images"],
    mutationFn: uploadShipmentImagesApi,
    ...options,
  });
}

export function useCreateShipmentMutation(options = {}) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ["shipments", "create"],
    mutationFn: createShipmentRequest,
    ...options,
    onSuccess: (response, variables, context) => {
      invalidateShipmentRelatedQueries(queryClient);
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
      invalidateShipmentRelatedQueries(queryClient);

      if (variables?.id) {
        queryClient.invalidateQueries({ queryKey: queryKeys.shipments.detail(variables.id) });
      }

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
      invalidateShipmentRelatedQueries(queryClient);
      options.onSuccess?.(response, variables, context);
    },
  });
}
