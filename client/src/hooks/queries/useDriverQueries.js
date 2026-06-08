import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { getDriverDashboardApi } from "@/api/dashboardService";
import {
  confirmDriverDeliveryApi,
  confirmDriverPickupApi,
  getDriverHistoryApi,
  getDriverProfileApi,
  getDriverTaskDetailApi,
  getDriverTasksApi,
  reportDriverIssueApi,
  scanDriverItemApi,
} from "@/api/driverService";
import { queryKeys } from "@/lib/constants/queryKeys";
import { mapDriverTasksData } from "@/lib/utils/driverMapper";

export function useDriverDashboardQuery(options = {}) {
  return useQuery({
    queryKey: queryKeys.dashboard.driver,
    queryFn: getDriverDashboardApi,
    staleTime: 1000 * 60,
    ...options,
  });
}

export function useDriverTasksQuery() {
  return useQuery({
    queryKey: queryKeys.driver.tasks,
    queryFn: getDriverTasksApi,
    select: (response) => mapDriverTasksData(response.data || []),
  });
}

export function useDriverTaskDetailQuery(assignmentId) {
  return useQuery({
    queryKey: queryKeys.driver.taskDetail(assignmentId),
    queryFn: () => getDriverTaskDetailApi(assignmentId),
    enabled: Boolean(assignmentId),
    select: (response) => response.data,
  });
}

export function useDriverHistoryQuery() {
  return useQuery({
    queryKey: queryKeys.driver.history,
    queryFn: getDriverHistoryApi,
    select: (response) => response.data || [],
  });
}

export function useDriverProfileQuery() {
  return useQuery({
    queryKey: queryKeys.driver.profile,
    queryFn: getDriverProfileApi,
    select: (response) => response.data,
  });
}

export function useScanDriverItemMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ assignmentId, payload }) => scanDriverItemApi(assignmentId, payload),
    onSuccess: (_response, variables) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.driver.tasks });
      queryClient.invalidateQueries({
        queryKey: queryKeys.driver.taskDetail(variables.assignmentId),
      });
    },
  });
}

export function useConfirmDriverPickupMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ assignmentId, payload }) => confirmDriverPickupApi(assignmentId, payload),
    onSuccess: (_response, variables) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.driver.tasks });
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.driver });
      queryClient.invalidateQueries({
        queryKey: queryKeys.driver.taskDetail(variables.assignmentId),
      });
    },
  });
}

export function useConfirmDriverDeliveryMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ assignmentId, payload }) => confirmDriverDeliveryApi(assignmentId, payload),
    onSuccess: (_response, variables) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.driver.tasks });
      queryClient.invalidateQueries({ queryKey: queryKeys.driver.history });
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.driver });
      queryClient.invalidateQueries({
        queryKey: queryKeys.driver.taskDetail(variables.assignmentId),
      });
    },
  });
}

export function useReportDriverIssueMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ assignmentId, payload }) => reportDriverIssueApi(assignmentId, payload),
    onSuccess: (_response, variables) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.driver.tasks });
      queryClient.invalidateQueries({ queryKey: queryKeys.driver.history });
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.driver });
      queryClient.invalidateQueries({
        queryKey: queryKeys.driver.taskDetail(variables.assignmentId),
      });
    },
  });
}
