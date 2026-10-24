import axios from "axios";

let accessToken = null;

export function setAccessToken(token) {
  accessToken = token;
}

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL;
const apiHostname = new URL(apiBaseUrl, window.location.origin).hostname;
const headers = {};
if (apiHostname.endsWith(".ngrok-free.dev")) {
  headers["ngrok-skip-browser-warning"] = "true";
}

const api = axios.create({
  baseURL: apiBaseUrl,
  withCredentials: true,
  headers,
});

api.interceptors.request.use((config) => {
  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }

  return config;
});

export default api;
