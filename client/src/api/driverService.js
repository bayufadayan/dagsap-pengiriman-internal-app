import axiosInstance from "@/api/axiosInstance";

export async function getDriverTasksApi() {
  const response = await axiosInstance.get("/drivers/tasks");
  return response.data;
}

export async function getDriverTaskDetailApi(assignmentId) {
  const response = await axiosInstance.get(`/drivers/tasks/${assignmentId}`);
  return response.data;
}

export async function getDriverHistoryApi() {
  const response = await axiosInstance.get("/drivers/history");
  return response.data;
}

export async function getDriverProfileApi() {
  const response = await axiosInstance.get("/users/me");
  return response.data;
}

export async function scanDriverItemApi(assignmentId, payload) {
  const response = await axiosInstance.post(`/drivers/tasks/${assignmentId}/scan`, payload);
  return response.data;
}

export async function confirmDriverPickupApi(assignmentId, payload) {
  const response = await axiosInstance.post(
    `/drivers/tasks/${assignmentId}/confirm-pickup`,
    payload,
  );

  return response.data;
}

export async function confirmDriverDeliveryApi(assignmentId, payload) {
  const response = await axiosInstance.post(
    `/drivers/tasks/${assignmentId}/confirm-delivery`,
    payload,
  );

  return response.data;
}

export async function reportDriverIssueApi(assignmentId, payload) {
  const response = await axiosInstance.post(`/drivers/tasks/${assignmentId}/report-issue`, payload);

  return response.data;
}

export async function uploadDriverProofImageApi(formData) {
  const response = await axiosInstance.post("/uploads", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });

  return response.data;
}
