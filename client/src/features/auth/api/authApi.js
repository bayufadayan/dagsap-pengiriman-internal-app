import api from "@/lib/api/client";

export async function refreshSession() {
  const response = await api.post("/auth/refresh");

  return response.data.data;
}

export async function login(identifier, password) {
  const response = await api.post("/auth/login", {
    identifier,
    password,
  });

  return response.data.data;
}

export async function logout() {
  return await api.post("/auth/logout");
}
