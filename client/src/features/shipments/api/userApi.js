import axiosInstance from "@/lib/api/axiosInstance";

export async function searchUsers(keyword, locationId) {
    const params = {
        q: keyword,
        exclude_self: true,
    };

    if (locationId) {
        params.location_id = locationId;
    }

    const response = await axiosInstance.get("/users/search", {
        params,
    });

    return response.data?.data || [];
}