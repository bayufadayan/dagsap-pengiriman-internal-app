import { useMutation } from "@tanstack/react-query";
import { uploadImagesApi } from "../api/uploadApi";

export function useUploadImagesMutation(options = {}) {
  return useMutation({
    mutationKey: ["uploads", "images"],
    mutationFn: uploadImagesApi,
    ...options,
  });
}
