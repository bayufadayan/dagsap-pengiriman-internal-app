import { uploadDeliveryProofImage } from "@/features/uploads/api/uploadApi";

import { forceConfirmShipmentReceipt } from "../api/shipmentApi";

export async function forceConfirmShipmentWithProof(shipmentId, { file, notes }) {
  const uploadedImage = await uploadDeliveryProofImage(file);

  return forceConfirmShipmentReceipt(shipmentId, {
    image_management_id: uploadedImage.image_management_id,
    notes,
  });
}
