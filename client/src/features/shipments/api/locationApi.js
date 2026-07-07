import axiosInstance from "@/lib/api/axiosInstance";

export async function searchLocations(keyword) {
    const response = await axiosInstance.get("/locations/search", {
        params: { q: keyword },
    });

    return response.data?.data || [];
}