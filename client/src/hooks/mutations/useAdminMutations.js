import { useMutation, useQueryClient } from "@tanstack/react-query";

import {
  assignDriverToShipmentApi,
  cancelAdminShipmentApi,
  createAdminUserApi,
  updateAdminUserApi,
  deleteAdminUserApi,
  createAdminLocationApi,
  updateAdminLocationApi,
  deleteAdminLocationApi,
  createAdminDivisionApi,
  updateAdminDivisionApi,
  deleteAdminDivisionApi,
  createAdminPositionApi,
  updateAdminPositionApi,
  deleteAdminPositionApi,
} from "@/api/adminService";

import { updateMyProfileApi } from "@/api/userService";
import { queryKeys } from "@/lib/constants/queryKeys";
import useAuthStore from "@/stores/authStore";

function invalidateAdminOperations(queryClient) {
  queryClient.invalidateQueries({ queryKey: queryKeys.shipments.all });
  queryClient.invalidateQueries({ queryKey: queryKeys.driver.tasks });
  queryClient.invalidateQueries({ queryKey: queryKeys.driver.available });
  queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.admin });
}

export function useAssignDriverMutation(options = {}) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ["admin", "shipments", "assign-driver"],
    mutationFn: assignDriverToShipmentApi,
    ...options,
    onSuccess: (response, variables, context) => {
      invalidateAdminOperations(queryClient);
      options.onSuccess?.(response, variables, context);
    },
  });
}

export function useCancelAdminShipmentMutation(options = {}) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ["admin", "shipments", "cancel"],
    mutationFn: cancelAdminShipmentApi,
    ...options,
    onSuccess: (response, variables, context) => {
      invalidateAdminOperations(queryClient);
      options.onSuccess?.(response, variables, context);
    },
  });
}

export function useCreateAdminUserMutation(options = {}) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ["admin", "users", "create"],
    mutationFn: createAdminUserApi,
    ...options,
    onSuccess: (response, variables, context) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.users.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.driver.available });
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.admin });
      options.onSuccess?.(response, variables, context);
    },
  });
}

export function useUpdateAdminUserMutation(options = {}) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ["admin", "users", "update"],
    mutationFn: updateAdminUserApi,
    ...options,
    onSuccess: (response, variables, context) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.users.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.driver.available });
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.admin });
      options.onSuccess?.(response, variables, context);
    },
  });
}

export function useDeleteAdminUserMutation(options = {}) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ["admin", "users", "delete"],
    mutationFn: deleteAdminUserApi,
    ...options,
    onSuccess: (response, variables, context) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.users.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.driver.available });
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.admin });
      options.onSuccess?.(response, variables, context);
    },
  });
}

export function useCreateAdminLocationMutation(options = {}) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ["admin", "locations", "create"],
    mutationFn: createAdminLocationApi,
    ...options,
    onSuccess: (response, variables, context) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.locations.all });
      options.onSuccess?.(response, variables, context);
    },
  });
}

export function useUpdateAdminLocationMutation(options = {}) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ["admin", "locations", "update"],
    mutationFn: updateAdminLocationApi,
    ...options,
    onSuccess: (response, variables, context) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.locations.all });
      options.onSuccess?.(response, variables, context);
    },
  });
}

export function useDeleteAdminLocationMutation(options = {}) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ["admin", "locations", "delete"],
    mutationFn: deleteAdminLocationApi,
    ...options,
    onSuccess: (response, variables, context) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.locations.all });
      options.onSuccess?.(response, variables, context);
    },
  });
}

export function useCreateAdminDivisionMutation(options = {}) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ["admin", "divisions", "create"],
    mutationFn: createAdminDivisionApi,
    ...options,
    onSuccess: (response, variables, context) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.divisions.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.positions.all });
      options.onSuccess?.(response, variables, context);
    },
  });
}

export function useUpdateAdminDivisionMutation(options = {}) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ["admin", "divisions", "update"],
    mutationFn: updateAdminDivisionApi,
    ...options,
    onSuccess: (response, variables, context) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.divisions.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.positions.all });
      options.onSuccess?.(response, variables, context);
    },
  });
}

export function useDeleteAdminDivisionMutation(options = {}) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ["admin", "divisions", "delete"],
    mutationFn: deleteAdminDivisionApi,
    ...options,
    onSuccess: (response, variables, context) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.divisions.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.positions.all });
      options.onSuccess?.(response, variables, context);
    },
  });
}

export function useCreateAdminPositionMutation(options = {}) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ["admin", "positions", "create"],
    mutationFn: createAdminPositionApi,
    ...options,
    onSuccess: (response, variables, context) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.positions.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.divisions.all });
      options.onSuccess?.(response, variables, context);
    },
  });
}

export function useUpdateAdminPositionMutation(options = {}) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ["admin", "positions", "update"],
    mutationFn: updateAdminPositionApi,
    ...options,
    onSuccess: (response, variables, context) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.positions.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.divisions.all });
      options.onSuccess?.(response, variables, context);
    },
  });
}

export function useDeleteAdminPositionMutation(options = {}) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ["admin", "positions", "delete"],
    mutationFn: deleteAdminPositionApi,
    ...options,
    onSuccess: (response, variables, context) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.positions.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.divisions.all });
      options.onSuccess?.(response, variables, context);
    },
  });
}

export function useUpdateAdminProfileMutation(options = {}) {
  const queryClient = useQueryClient();
  const updateUser = useAuthStore((state) => state.updateUser);
  const currentUser = useAuthStore((state) => state.user);

  return useMutation({
    mutationKey: ["admin", "profile", "update"],
    mutationFn: updateMyProfileApi,
    ...options,
    onSuccess: (response, variables, context) => {
      const updatedProfile = response?.data;

      if (updatedProfile) {
        updateUser({ ...currentUser, ...updatedProfile });
      }

      queryClient.invalidateQueries({ queryKey: queryKeys.users.me });
      options.onSuccess?.(response, variables, context);
    },
  });
}
