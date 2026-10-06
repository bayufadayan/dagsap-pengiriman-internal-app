import "./CreateShipmentModal.css";

import { useState } from "react";
import { Modal } from "react-bootstrap";
import { useNavigate } from "react-router-dom";

import { createShipment } from "@/features/shipments/api/shipmentApi";
import { uploadShipmentItemImages } from "@/features/uploads/api/uploadApi";

import useCreateShipmentDraft from "./context/useCreateShipmentDraft";
import CreateShipmentStatusStep from "./steps/CreateShipmentStatusStep";
import CreateShipmentStepOne from "./steps/CreateShipmentStepOne";
import CreateShipmentStepThree from "./steps/CreateShipmentStepThree";
import CreateShipmentStepTwo from "./steps/CreateShipmentStepTwo";

function getErrorMessage(error, fallback) {
  return error.response?.data?.message ?? error.message ?? fallback;
}

export default function CreateShipmentModal({ show = false, currentUser, onClose, onSubmit }) {
  const navigate = useNavigate();
  const form = useCreateShipmentDraft(currentUser);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStage, setSubmitStage] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [createdShipment, setCreatedShipment] = useState(null);

  const [uploadedImagesByItemId, setUploadedImagesByItemId] = useState({});

  function handleClose() {
    if (isSubmitting) {
      return;
    }

    onClose();
  }

  async function handleSubmit() {
    if (isSubmitting || !form.canSubmit) {
      return;
    }

    setIsSubmitting(true);
    setSubmitError("");
    setSubmitStage("preparing");

    try {
      const filesToUpload = form.items
        .map((item, index) => ({
          item,
          itemId: item.id,
          fieldName: `item_${index + 1}`,
          file: item.imageFile,
        }))
        .filter(({ itemId, file }) => {
          if (!file) {
            return false;
          }

          const previousUpload = uploadedImagesByItemId[itemId];

          return !previousUpload || previousUpload.file !== file;
        });

      let nextUploadedImages = {
        ...uploadedImagesByItemId,
      };

      if (filesToUpload.length > 0) {
        setSubmitStage("uploading");

        const uploadResult = await uploadShipmentItemImages(filesToUpload);

        for (const uploadFile of filesToUpload) {
          const uploadedImage = uploadResult[uploadFile.fieldName];

          if (!uploadedImage?.image_management_id) {
            throw new Error(`Hasil upload untuk ${uploadFile.item.item_name} tidak ditemukan.`);
          }

          nextUploadedImages[uploadFile.itemId] = {
            ...uploadedImage,
            file: uploadFile.file,
          };
        }

        setUploadedImagesByItemId(nextUploadedImages);
      }

      const payload = form.buildPayload(nextUploadedImages);
      setSubmitStage("creating");

      const result = await createShipment(payload);
      const shipment = result?.shipment ?? result;

      setCreatedShipment(shipment);
      setSubmitStage("success");

      try {
        onSubmit?.(shipment);
      } catch (callbackError) {
        console.error("Refresh after create shipment failed:", callbackError);
      }
    } catch (error) {
      console.error("Create shipment error:", error);

      setSubmitError(getErrorMessage(error, "Pengiriman gagal dibuat. Silakan coba lagi."));

      setSubmitStage("error");
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleBackToForm() {
    setSubmitStage("");
    setSubmitError("");
  }

  function handleCreateAnother() {
    form.resetDraft();
    setUploadedImagesByItemId({});
    setCreatedShipment(null);
    setSubmitError("");
    setSubmitStage("");
  }

  function handleViewDetail() {
    if (!createdShipment?.id) {
      return;
    }

    onClose();
    navigate(`/shipments/${createdShipment.id}`);
  }

  const isStatusView = Boolean(submitStage);

  return (
    <Modal
      show={show}
      onHide={handleClose}
      centered
      scrollable
      size="lg"
      backdrop={isSubmitting ? "static" : true}
      keyboard={!isSubmitting}
      className="create-shipment-modal"
      aria-labelledby="create-shipment-modal-title"
    >
      <Modal.Header closeButton={!isSubmitting} closeLabel="Tutup pembuatan pengiriman">
        <div className="create-shipment-modal__header">
          <div>
            <Modal.Title id="create-shipment-modal-title" as="h2">
              {isStatusView ? "Status Pengiriman" : "Buat Pengiriman Baru"}
            </Modal.Title>

            <p>
              {isStatusView
                ? "Pantau proses dan lanjutkan setelah pengiriman selesai dibuat."
                : "Lengkapi data pengiriman dalam tiga langkah."}
            </p>
          </div>

          {!isStatusView && <span>{form.step}/3</span>}
        </div>
      </Modal.Header>

      {!isStatusView && (
        <div className="create-shipment-modal__progress" aria-label={`Langkah ${form.step} dari 3`}>
          <span
            style={{
              width: `${(form.step / 3) * 100}%`,
            }}
          />
        </div>
      )}

      <Modal.Body>
        {isStatusView ? (
          <CreateShipmentStatusStep
            status={submitStage}
            shipment={createdShipment}
            errorMessage={submitError}
            onBack={handleBackToForm}
            onRetry={handleSubmit}
            onViewDetail={handleViewDetail}
            onCreateAnother={handleCreateAnother}
            onClose={handleClose}
          />
        ) : form.step === 1 ? (
          <CreateShipmentStepOne form={form} onCancel={handleClose} />
        ) : form.step === 2 ? (
          <CreateShipmentStepTwo form={form} />
        ) : (
          <CreateShipmentStepThree
            form={form}
            onSubmit={handleSubmit}
            isSubmitting={isSubmitting}
          />
        )}
      </Modal.Body>
    </Modal>
  );
}
