import api from "@/lib/api/client";

export async function getMyProfile(options = {}) {
  const response = await api.get("/users/me/profile", options);

  return response.data.data;
}

export async function updateMySignature(file) {
  const payload = new FormData();
  payload.append("file", file, "signature.png");

  const response = await api.put("/users/me/signature", payload);
  return response.data.data;
}
