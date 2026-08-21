import { useMutation, useQueryClient } from "@tanstack/react-query";

import {
  cancelShipmentRequest,
  confirmShipmentReceivedRequest,
  createReturnShipmentRequest,
  createShipmentRequest,
  findShipmentByCodeRequest,
} from "../api/shipmentApi";
import { shipmentQueryKeys } from "../constants/shipmentConstants";
import { USER_SHIPMENT_NAV_COUNTS_QUERY_KEY } from "./useUserShipmentNavCounts";

const invalidateUserShipmentNavCounts = (queryClient) => {
  queryClient.invalidateQueries({
    queryKey: USER_SHIPMENT_NAV_COUNTS_QUERY_KEY,
  });
};

const invalidateShipmentQueries = (queryClient, shipmentId) => {
  queryClient.invalidateQueries({
    queryKey: shipmentQueryKeys.collections(),
  });
  invalidateUserShipmentNavCounts(queryClient);

  if (!shipmentId) return;

  queryClient.invalidateQueries({
    queryKey: shipmentQueryKeys.detail(shipmentId),
  });
  queryClient.invalidateQueries({
    queryKey: shipmentQueryKeys.tracking(shipmentId),
  });
};

export function useCreateShipmentMutation(options = {}) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: [...shipmentQueryKeys.all, "create"],
    mutationFn: createShipmentRequest,
    ...options,
    onSuccess: (response, variables, context) => {
      queryClient.invalidateQueries({
        queryKey: shipmentQueryKeys.collections(),
      });
      invalidateUserShipmentNavCounts(queryClient);
      options.onSuccess?.(response, variables, context);
    },
  });
}

export function useConfirmShipmentReceivedMutation(options = {}) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: [...shipmentQueryKeys.all, "confirm-received"],
    mutationFn: confirmShipmentReceivedRequest,
    ...options,
    onSuccess: (response, variables, context) => {
      invalidateShipmentQueries(queryClient, variables.shipmentId);
      options.onSuccess?.(response, variables, context);
    },
  });
}

export function useCancelShipmentMutation(options = {}) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: [...shipmentQueryKeys.all, "cancel"],
    mutationFn: cancelShipmentRequest,
    ...options,
    onSuccess: (response, variables, context) => {
      invalidateShipmentQueries(queryClient, variables.shipmentId);
      options.onSuccess?.(response, variables, context);
    },
  });
}

export function useCreateReturnShipmentMutation(options = {}) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: [...shipmentQueryKeys.all, "create-return"],
    mutationFn: createReturnShipmentRequest,
    ...options,
    onSuccess: (response, variables, context) => {
      invalidateShipmentQueries(queryClient, variables.shipmentId);
      options.onSuccess?.(response, variables, context);
    },
  });
}

export function useFindShipmentByCodeMutation(options = {}) {
  return useMutation({
    mutationKey: [...shipmentQueryKeys.all, "find-by-code"],
    mutationFn: findShipmentByCodeRequest,
    ...options,
  });
}
