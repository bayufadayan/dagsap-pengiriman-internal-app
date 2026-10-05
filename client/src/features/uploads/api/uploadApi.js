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
