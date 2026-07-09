import axios from "axios";
import useAuthStore from "@/stores/authStore";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

const axiosConfig = {
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
    "ngrok-skip-browser-warning": "true",
  },
};

export const axiosPublic = axios.create(axiosConfig);
const axiosInstance = axios.create(axiosConfig);

let isRefreshing = false;
let failedQueue = [];

function processQueue(error, accessToken = null) {
  failedQueue.forEach((request) => {
    if (error) {
      request.reject(error);
    } else {
      request.resolve(accessToken);
    }
  });

  failedQueue = [];
}

function redirectToLogin() {
  const isAlreadyOnAuthPage = ["/login", "/forgot-password", "/reset-password"].includes(
    window.location.pathname,
  );

  if (!isAlreadyOnAuthPage) {
    window.location.href = "/login";
  }
}

axiosInstance.interceptors.request.use(
  (config) => {
    const accessToken = useAuthStore.getState().accessToken;

    if (accessToken) {
      config.headers.Authorization = `Bearer ${accessToken}`;
    }

    return config;
  },
  (error) => Promise.reject(error),
);

axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (!originalRequest) {
      return Promise.reject(error);
    }

    const isUnauthorized = error.response?.status === 401;
    const isRefreshRequest = originalRequest.url?.includes("/auth/refresh");

    if (!isUnauthorized || originalRequest._retry || isRefreshRequest) {
      return Promise.reject(error);
    }

    if (isRefreshing) {
      return new Promise((resolve, reject) => {
        failedQueue.push({ resolve, reject });
      })
        .then((newAccessToken) => {
          originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
          return axiosInstance(originalRequest);
        })
        .catch((queueError) => Promise.reject(queueError));
    }

    originalRequest._retry = true;
    isRefreshing = true;

    try {
      const response = await axiosPublic.post("/auth/refresh");
      const newAccessToken = response.data?.data?.accessToken;

      if (!newAccessToken) {
        throw new Error("Access token tidak ditemukan dari refresh token.");
      }

      useAuthStore.getState().setAccessToken(newAccessToken);

      processQueue(null, newAccessToken);

      originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;

      return axiosInstance(originalRequest);
    } catch (refreshError) {
      processQueue(refreshError, null);

      useAuthStore.getState().logout();
      redirectToLogin();

      return Promise.reject(refreshError);
    } finally {
      isRefreshing = false;
    }
  },
);

export default axiosInstance;
