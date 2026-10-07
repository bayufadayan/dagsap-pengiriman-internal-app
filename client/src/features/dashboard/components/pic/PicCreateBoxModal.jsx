import "./PicModal.css";
import "./PicCreateBoxModal.css";

import { Info, MapPin, PackageCheck } from "lucide-react";
import { useState } from "react";
import { Modal } from "react-bootstrap";

import MyTextField from "@/components/ui/MyTextField";

import PicDestinationLocationField from "./PicDestinationLocationField";

export default function PicCreateBoxModal({
  originLocationId,
  pickupMethod,
  onClose,
  onSubmit,
}) {
  const [name, setName] = useState("");
  const [destinationLocation, setDestinationLocation] = useState(null);
  const [destinationError, setDestinationError] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const requiresDestination = pickupMethod === "pic_assigned";

  async function handleSubmit(event) {
    event.preventDefault();

    if (isSubmitting) {
      return;
    }

    if (requiresDestination && !destinationLocation) {
      setDestinationError("Tujuan box wajib dipilih.");
      return;
    }

    try {
      setIsSubmitting(true);
      setSubmitError("");

      await onSubmit({
        name: name.trim() || null,
        destinationLocationId: requiresDestination ? destinationLocation.id : null,
      });
    } catch (error) {
      setSubmitError(error.response?.data?.message ?? error.message ?? "Box baru gagal dibuat.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Modal
      show
      centered
      onHide={onClose}
      className="pic-modal pic-create-box-modal"
      aria-labelledby="pic-create-box-title"
    >
      <form onSubmit={handleSubmit}>
        <Modal.Header closeButton>
          <Modal.Title id="pic-create-box-title">Buat Box Baru</Modal.Title>
        </Modal.Header>

        <Modal.Body>
          <div className="pic-create-box-modal__fields">
            <MyTextField
              autoFocus
              label={
                <>
                  Nama box <small>(opsional)</small>
                </>
              }
              value={name}
              onChange={(event) => {
                setName(event.target.value);
                setSubmitError("");
              }}
              placeholder="Contoh: Box Operasional Pagi"
              maxLength={120}
              helperText={
                <>
                  <Info size={15} aria-hidden="true" />
                  <span>Jika dikosongkan, nama box akan dibuat otomatis oleh sistem.</span>
                </>
              }
            />

            {requiresDestination && (
              <PicDestinationLocationField
                originLocationId={originLocationId}
                value={destinationLocation}
                required
                error={destinationError}
                onChange={(location) => {
                  setDestinationLocation(location);
                  setDestinationError("");
                  setSubmitError("");
                }}
                helperText={
                  <>
                    <MapPin size={15} aria-hidden="true" />
                    <span>Tujuan ini digunakan saat box ditugaskan kepada driver.</span>
                  </>
                }
              />
            )}
          </div>

          {submitError && (
            <p className="pic-create-box-modal__submit-error" role="alert">
              {submitError}
            </p>
          )}
        </Modal.Body>

        <Modal.Footer>
          <button type="button" className="pic-create-box-modal__cancel-button" onClick={onClose}>
            Batal
          </button>
          <button
            type="submit"
            className="pic-create-box-modal__submit-button"
            disabled={isSubmitting}
          >
            <PackageCheck size={19} aria-hidden="true" />
            {isSubmitting ? "Membuat..." : "Buat Box"}
          </button>
        </Modal.Footer>
      </form>
    </Modal>
  );
}
