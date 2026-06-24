import axiosInstance from "@/lib/api/axiosInstance";

export async function uploadImagesApi(fileMap) {
  const formData = new FormData();

  Object.entries(fileMap).forEach(([fieldName, file]) => {
    formData.append(fieldName, file);
  });

  const response = await axiosInstance.post("/uploads", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });

  return response.data;
}
