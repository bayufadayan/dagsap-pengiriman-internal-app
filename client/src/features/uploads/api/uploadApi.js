import api from "@/lib/api/client";

export async function uploadShipmentItemImages(files) {
  const formData = new FormData();

  formData.append("source_type", "shipment_item");

  files.forEach(({ fieldName, file }) => {
    formData.append(fieldName, file);
  });

  const response = await api.post("/uploads", formData);

  return response.data.data;
}

export async function uploadDeliveryProofImage(file) {
  const now = new Date();
  const timestamp = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, "0"),
    String(now.getDate()).padStart(2, "0"),
    String(now.getHours()).padStart(2, "0"),
    String(now.getMinutes()).padStart(2, "0"),
    String(now.getSeconds()).padStart(2, "0"),
  ].join("");
  const uniqueCode = crypto
    .getRandomValues(new Uint32Array(1))[0]
    .toString(36)
    .slice(-4)
    .toUpperCase()
    .padStart(4, "0");
  const extension = file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
  const fileName = `delivery-proof-${timestamp}-${uniqueCode}.${extension}`;
  const renamedFile = new File([file], fileName, { type: file.type });
  const formData = new FormData();

  formData.append("source_type", "delivery_proof");
  formData.append(fileName, renamedFile);

  const response = await api.post("/uploads", formData);
  const uploadedImages = response.data.data;
  const uploadedImage = uploadedImages?.[fileName] ?? Object.values(uploadedImages ?? {})[0];

  if (!uploadedImage?.image_management_id) {
    throw new Error("Upload foto berhasil, tetapi ID bukti penerimaan tidak ditemukan.");
  }

  return uploadedImage;
}
