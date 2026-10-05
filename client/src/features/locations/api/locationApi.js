import api from "@/lib/api/client";

export async function getLocations(query = "") {
  const response = await api.get("/locations", {
    params: {
      q: query,
    },
  });

  return response.data.data;
}
