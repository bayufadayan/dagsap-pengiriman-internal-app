import axiosInstance from "@/lib/api/axiosInstance";

const DEFAULT_LIST_PARAMS = { page: 1, limit: 100 };

export function getApiErrorMessage(error, fallback = "Terjadi kesalahan. Silakan coba lagi.") {
    const validationErrors = error?.response?.data?.data;

    if (Array.isArray(validationErrors) && validationErrors.length > 0) {
        return validationErrors.map((item) => item?.message).filter(Boolean).join(" ");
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
    return Object.fromEntries(
        Object.entries(payload).filter(([, value]) => value !== undefined),
    );
}

export async function getAdminUsers(params = {}) {
    return axiosInstance.get("/users", {
        params: { ...DEFAULT_LIST_PARAMS, ...params },
    });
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
