import axiosInstance from "@/api/axiosInstance";
import { getAdminDashboardApi } from "@/api/dashboardService";

const DEFAULT_LIMIT = 100;

function cleanParams(params = {}) {
  return Object.fromEntries(
    Object.entries(params).filter(
      ([, value]) => value !== undefined && value !== null && value !== "",
    ),
  );
}

function cleanPayload(payload = {}) {
  return Object.fromEntries(
    Object.entries(payload).filter(
      ([, value]) => value !== undefined && value !== null && value !== "",
    ),
  );
}

function withDefaultPagination(params = {}) {
  return cleanParams({
    page: 1,
    limit: DEFAULT_LIMIT,
    ...params,
  });
}

export async function getAdminDashboardOverviewApi() {
  return getAdminDashboardApi();
}

export async function getAdminShipmentsApi(params = {}) {
  const response = await axiosInstance.get("/shipments", {
    params: withDefaultPagination(params),
  });

  return response.data;
}

export async function getAdminShipmentDetailApi(shipmentId) {
  const response = await axiosInstance.get(`/shipments/${shipmentId}`);
  return response.data;
}

export async function assignDriverToShipmentApi({ shipmentId, driverUserId }) {
  const response = await axiosInstance.patch(`/shipments/${shipmentId}/assign-driver`, {
    driver_user_id: driverUserId,
  });

  return response.data;
}

export async function cancelAdminShipmentApi({ shipmentId, reason }) {
  const response = await axiosInstance.patch(`/shipments/${shipmentId}/cancel`, { reason });
  return response.data;
}

export async function getAvailableDriversApi() {
  const response = await axiosInstance.get("/drivers/available");
  return response.data;
}

export async function getAdminDriverTasksApi() {
  const response = await axiosInstance.get("/drivers/tasks");
  return response.data;
}

export async function getAdminDriverTaskDetailApi(assignmentId) {
  const response = await axiosInstance.get(`/drivers/tasks/${assignmentId}`);
  return response.data;
}

export async function getAdminDriverHistoryApi() {
  const response = await axiosInstance.get("/drivers/history");
  return response.data;
}

export async function getAdminUsersApi(params = {}) {
  const response = await axiosInstance.get("/users", {
    params: cleanParams({ role: params.role }),
  });

  return response.data;
}

export async function getAdminUserDetailApi(userId) {
  const response = await axiosInstance.get(`/users/${userId}`);
  return response.data;
}

export async function createAdminUserApi(payload) {
  const response = await axiosInstance.post(
    "/auth/register",
    cleanPayload({
      employee_id: payload.employee_id,
      fullname: payload.fullname,
      email: payload.email,
      password: payload.password,
      role: payload.role,
      phone: payload.phone,
      position_id: payload.position_id,
      default_location_id: payload.default_location_id,
    }),
  );

  return response.data;
}

export async function updateAdminUserApi({ userId, payload }) {
  const response = await axiosInstance.patch(
    `/users/${userId}`,
    cleanPayload({
      fullname: payload.fullname,
      phone: payload.phone,
      role: payload.role,
    }),
  );

  return response.data;
}

export async function deleteAdminUserApi(userId) {
  const response = await axiosInstance.delete(`/users/${userId}`);
  return response.data;
}

export async function getAdminLocationsApi(params = {}) {
  const response = await axiosInstance.get("/locations", {
    params: withDefaultPagination(params),
  });

  return response.data;
}

export async function createAdminLocationApi(payload) {
  const response = await axiosInstance.post("/locations", cleanPayload(payload));
  return response.data;
}

export async function updateAdminLocationApi({ locationId, payload }) {
  const response = await axiosInstance.patch(`/locations/${locationId}`, cleanPayload(payload));
  return response.data;
}

export async function deleteAdminLocationApi(locationId) {
  const response = await axiosInstance.delete(`/locations/${locationId}`);
  return response.data;
}

export async function getAdminDivisionsApi(params = {}) {
  const response = await axiosInstance.get("/divisions", {
    params: withDefaultPagination(params),
  });

  return response.data;
}

export async function createAdminDivisionApi(payload) {
  const response = await axiosInstance.post("/divisions", cleanPayload(payload));
  return response.data;
}

export async function updateAdminDivisionApi({ divisionId, payload }) {
  const response = await axiosInstance.patch(`/divisions/${divisionId}`, cleanPayload(payload));
  return response.data;
}

export async function deleteAdminDivisionApi(divisionId) {
  const response = await axiosInstance.delete(`/divisions/${divisionId}`);
  return response.data;
}

export async function getAdminPositionsApi(params = {}) {
  const response = await axiosInstance.get("/positions", {
    params: withDefaultPagination(params),
  });

  return response.data;
}

export async function createAdminPositionApi(payload) {
  const response = await axiosInstance.post("/positions", cleanPayload(payload));
  return response.data;
}

export async function updateAdminPositionApi({ positionId, payload }) {
  const response = await axiosInstance.patch(`/positions/${positionId}`, cleanPayload(payload));
  return response.data;
}

export async function deleteAdminPositionApi(positionId) {
  const response = await axiosInstance.delete(`/positions/${positionId}`);
  return response.data;
}
