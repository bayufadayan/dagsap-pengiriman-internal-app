const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:3000";

function getAccessToken() {
  return localStorage.getItem("spid_access_token");
}

async function requestDriverApi(endpoint, options = {}) {
  const token = getAccessToken();

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      ...(options.headers || {}),
    },
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Terjadi kesalahan pada server");
  }

  return result;
}

export function getDriverTasksApi() {
  return requestDriverApi("/drivers/tasks");
}

export function getDriverTaskDetailApi(assignmentId) {
  return requestDriverApi(`/drivers/tasks/${assignmentId}`);
}

export function getDriverHistoryApi() {
  return requestDriverApi("/drivers/history");
}

export function getDriverProfileApi() {
  return requestDriverApi("/drivers/profile");
}
