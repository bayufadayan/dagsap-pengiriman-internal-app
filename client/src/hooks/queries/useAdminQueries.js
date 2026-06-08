import { useQuery } from "@tanstack/react-query";

import {
  getAdminShipmentsApi,
  getAdminShipmentDetailApi,
  getAvailableDriversApi,
  getAdminDriverTasksApi,
  getAdminDriverTaskDetailApi,
  getAdminDriverHistoryApi,
  getAdminUsersApi,
  getAdminUserDetailApi,
  getAdminLocationsApi,
  getAdminDivisionsApi,
  getAdminPositionsApi,
} from "@/api/adminService";
import { getAdminDashboardApi } from "@/api/dashboardService";

import { queryKeys } from "@/lib/constants/queryKeys";

export function useAdminDashboardQuery(options = {}) {
  return useQuery({
    queryKey: queryKeys.dashboard.admin,
    queryFn: getAdminDashboardApi,
    staleTime: 1000 * 60,
    ...options,
  });
}

export function useAdminShipmentsQuery(params = {}, options = {}) {
  return useQuery({
    queryKey: queryKeys.shipments.list(params),
    queryFn: () => getAdminShipmentsApi(params),
    staleTime: 1000 * 30,
    ...options,
  });
}

export function useAdminShipmentDetailQuery(shipmentId, options = {}) {
  return useQuery({
    queryKey: queryKeys.shipments.detail(shipmentId),
    queryFn: () => getAdminShipmentDetailApi(shipmentId),
    enabled: Boolean(shipmentId),
    staleTime: 1000 * 30,
    ...options,
  });
}

export function useAvailableDriversQuery(options = {}) {
  return useQuery({
    queryKey: queryKeys.driver.available,
    queryFn: getAvailableDriversApi,
    staleTime: 1000 * 20,
    ...options,
  });
}

export function useAdminDriverTasksQuery(options = {}) {
  return useQuery({
    queryKey: queryKeys.driver.tasks,
    queryFn: getAdminDriverTasksApi,
    staleTime: 1000 * 30,
    ...options,
  });
}

export function useAdminDriverTaskDetailQuery(assignmentId, options = {}) {
  return useQuery({
    queryKey: queryKeys.driver.taskDetail(assignmentId),
    queryFn: () => getAdminDriverTaskDetailApi(assignmentId),
    enabled: Boolean(assignmentId),
    staleTime: 1000 * 30,
    ...options,
  });
}

export function useAdminDriverHistoryQuery(options = {}) {
  return useQuery({
    queryKey: queryKeys.driver.history,
    queryFn: getAdminDriverHistoryApi,
    staleTime: 1000 * 60,
    ...options,
  });
}

export function useAdminUsersQuery(params = {}, options = {}) {
  return useQuery({
    queryKey: queryKeys.users.list(params),
    queryFn: () => getAdminUsersApi(params),
    staleTime: 1000 * 60,
    ...options,
  });
}

export function useAdminUserDetailQuery(userId, options = {}) {
  return useQuery({
    queryKey: queryKeys.users.detail(userId),
    queryFn: () => getAdminUserDetailApi(userId),
    enabled: Boolean(userId),
    staleTime: 1000 * 60,
    ...options,
  });
}

export function useAdminLocationsQuery(params = {}, options = {}) {
  return useQuery({
    queryKey: queryKeys.locations.list(params),
    queryFn: () => getAdminLocationsApi(params),
    staleTime: 1000 * 60,
    ...options,
  });
}

export function useAdminDivisionsQuery(params = {}, options = {}) {
  return useQuery({
    queryKey: queryKeys.divisions.list(params),
    queryFn: () => getAdminDivisionsApi(params),
    staleTime: 1000 * 60,
    ...options,
  });
}

export function useAdminPositionsQuery(params = {}, options = {}) {
  return useQuery({
    queryKey: queryKeys.positions.list(params),
    queryFn: () => getAdminPositionsApi(params),
    staleTime: 1000 * 60,
    ...options,
  });
}
