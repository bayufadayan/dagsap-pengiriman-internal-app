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
  queryClient.invalidateQueries({ queryKey: ["shipments", "incoming"] });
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
    mutationFn: ({ recipientId, id, notes }) =>
      confirmReceiveShipmentApi(recipientId || id, { notes }),
    ...options,
    onSuccess: (response, variables, context) => {
      const recipientId = variables?.recipientId || variables?.id;
      const shipment = response?.data;

      invalidateShipmentRelatedQueries(queryClient);

      if (recipientId) {
        queryClient.invalidateQueries({
          queryKey: queryKeys.shipments.incomingDetail(recipientId),
        });
      }

      if (shipment?.id) {
        queryClient.invalidateQueries({ queryKey: queryKeys.shipments.detail(shipment.id) });
      }

      if (shipment?.shipment_code) {
        queryClient.invalidateQueries({
          queryKey: queryKeys.shipments.track(shipment.shipment_code),
        });
      }

      options.onSuccess?.(response, variables, context);
    },
  });
}
