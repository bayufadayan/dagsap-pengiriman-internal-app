import axiosInstance from "@/lib/api/axiosInstance";

const DEFAULT_LIST_PARAMS = { page: 1, limit: 100 };
const MAX_LIST_LIMIT = 100;
const PAGE_FETCH_CONCURRENCY = 4;

export function getApiErrorMessage(error, fallback = "Terjadi kesalahan. Silakan coba lagi.") {
  const validationErrors = error?.response?.data?.data;

  if (Array.isArray(validationErrors) && validationErrors.length > 0) {
    return validationErrors
      .map((item) => item?.message)
      .filter(Boolean)
      .join(" ");
  }

  return error?.response?.data?.message || error?.message || fallback;
}

export function unwrapData(response) {
  return response?.data?.data ?? response?.data ?? null;
}

export function unwrapRows(response) {
  const data = unwrapData(response);

  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.rows)) return data.rows;

  return [];
}

function cleanPayload(payload = {}) {
  return Object.fromEntries(Object.entries(payload).filter(([, value]) => value !== undefined));
}

export async function getAdminUsers(params = {}) {
  return axiosInstance.get("/users", {
    params: { ...DEFAULT_LIST_PARAMS, ...params },
  });
}

export async function getAllAdminUsers(params = {}) {
  const filters = { ...params };
  const requestedLimit = Number(filters.limit);
  const limit =
    Number.isInteger(requestedLimit) && requestedLimit > 0 ? Math.min(requestedLimit, MAX_LIST_LIMIT) : MAX_LIST_LIMIT;

  delete filters.page;
  delete filters.limit;

  const firstResponse = await getAdminUsers({
    ...filters,
    page: 1,
    limit,
  });

  const firstData = unwrapData(firstResponse);
  const firstRows = unwrapRows(firstResponse);
  const firstPagination = firstData?.pagination ?? {};
  const parsedTotalPage = Number(firstPagination.totalPage);
  const totalPage = Number.isInteger(parsedTotalPage) && parsedTotalPage > 0 ? parsedTotalPage : 1;

  const rows = [...firstRows];
  const remainingPages = Array.from({ length: Math.max(totalPage - 1, 0) }, (_, index) => index + 2);

  for (let index = 0; index < remainingPages.length; index += PAGE_FETCH_CONCURRENCY) {
    const pageBatch = remainingPages.slice(index, index + PAGE_FETCH_CONCURRENCY);
    const responses = await Promise.all(
      pageBatch.map((page) =>
        getAdminUsers({
          ...filters,
          page,
          limit,
        }),
      ),
    );

    responses.forEach((response) => {
      rows.push(...unwrapRows(response));
    });
  }

  const parsedTotalData = Number(firstPagination.totalData);

  return {
    rows,
    pagination: {
      ...firstPagination,
      page: 1,
      limit,
      totalData: Number.isFinite(parsedTotalData) ? parsedTotalData : rows.length,
      totalPage,
    },
  };
}

export async function getAdminUser(userId) {
  return axiosInstance.get(`/users/${userId}`);
}

export async function createAdminUser(payload) {
  return axiosInstance.post("/auth/register", cleanPayload(payload));
}

export async function updateAdminUser(userId, payload) {
  return axiosInstance.patch(`/users/${userId}`, cleanPayload(payload));
}

export async function deleteAdminUser(userId) {
  return axiosInstance.delete(`/users/${userId}`);
}

export async function getAllUserRoleAssignments(params = {}) {
  return axiosInstance.get("/user-roles", {
    params: { ...DEFAULT_LIST_PARAMS, ...params },
  });
}

export async function getUserRoleAssignments(userId) {
  return axiosInstance.get(`/user-roles/user/${userId}`);
}

export async function createUserRoleAssignment(payload) {
  return axiosInstance.post("/user-roles", cleanPayload(payload));
}

export async function deleteUserRoleAssignment(assignmentId) {
  return axiosInstance.delete(`/user-roles/${assignmentId}`);
}

export async function getAdminLocations(params = {}) {
  return axiosInstance.get("/locations", {
    params: { ...DEFAULT_LIST_PARAMS, ...params },
  });
}

export async function createAdminLocation(payload) {
  return axiosInstance.post("/locations", cleanPayload(payload));
}

export async function updateAdminLocation(locationId, payload) {
  return axiosInstance.patch(`/locations/${locationId}`, cleanPayload(payload));
}

export async function deleteAdminLocation(locationId) {
  return axiosInstance.delete(`/locations/${locationId}`);
}

export async function getAdminShipments(params = {}) {
  return axiosInstance.get("/shipments", {
    params: { ...DEFAULT_LIST_PARAMS, ...params },
  });
}

export async function createAdminShipment(payload) {
  return axiosInstance.post("/shipments", cleanPayload(payload));
}

export async function updateAdminShipment(shipmentId, payload) {
  return axiosInstance.patch(`/shipments/${shipmentId}`, cleanPayload(payload));
}

export async function completeAdminShipment(shipmentId, payload = {}) {
  return axiosInstance.post(`/shipments/${shipmentId}/complete`, cleanPayload(payload));
}

export async function deleteAdminShipment(shipmentId) {
  return axiosInstance.delete(`/shipments/${shipmentId}`);
}

export async function getAdminBoxes(params = {}) {
  return axiosInstance.get("/boxes", {
    params: { ...DEFAULT_LIST_PARAMS, ...params },
  });
}

export async function createAdminBox(payload) {
  return axiosInstance.post("/boxes", cleanPayload(payload));
}

export async function updateAdminBox(boxId, payload) {
  return axiosInstance.patch(`/boxes/${boxId}`, cleanPayload(payload));
}

export async function deleteAdminBox(boxId) {
  return axiosInstance.delete(`/boxes/${boxId}`);
}

export async function getAdminDriverTrips(params = {}) {
  return axiosInstance.get("/driver-trips", {
    params: { ...DEFAULT_LIST_PARAMS, ...params },
  });
}

export async function createAdminDriverTrip(payload) {
  return axiosInstance.post("/driver-trips", cleanPayload(payload));
}

export async function updateAdminDriverTrip(tripId, payload) {
  return axiosInstance.patch(`/driver-trips/${tripId}`, cleanPayload(payload));
}

export async function deleteAdminDriverTrip(tripId) {
  return axiosInstance.delete(`/driver-trips/${tripId}`);
}
