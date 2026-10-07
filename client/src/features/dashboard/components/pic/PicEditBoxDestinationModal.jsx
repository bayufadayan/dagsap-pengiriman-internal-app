import "./PicModal.css";
import "./PicEditBoxDestinationModal.css";
import "./PicBoxMutationModal.css";

import { MapPin } from "lucide-react";
import { useState } from "react";
import { Modal } from "react-bootstrap";

import PicDestinationLocationField from "./PicDestinationLocationField";

export default function PicEditBoxDestinationModal({
  box,
  originLocationId,
  onClose,
  onSubmit,
}) {
  const [destinationLocation, setDestinationLocation] = useState(box.destination_location ?? null);
  const [destinationError, setDestinationError] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isDirty = destinationLocation?.id !== box.destination_location?.id;

  async function handleSubmit(event) {
    event.preventDefault();

    if (!destinationLocation) {
      setDestinationError("Tujuan box wajib dipilih.");
      return;
    }

    if (!isDirty || isSubmitting) {
      return;
    }

    try {
      setIsSubmitting(true);
      setSubmitError("");
      await onSubmit(box.id, { destinationLocationId: destinationLocation.id });
    } catch (error) {
      setSubmitError(
        error.response?.data?.message ?? error.message ?? "Tujuan box gagal diperbarui.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Modal
      show
      centered
      backdrop={isSubmitting ? "static" : true}
      keyboard={!isSubmitting}
      onHide={onClose}
      className="pic-modal pic-edit-box-destination-modal pic-box-mutation-modal"
      aria-labelledby="pic-edit-box-destination-title"
    >
      <form onSubmit={handleSubmit}>
        <Modal.Header closeButton={!isSubmitting} closeLabel="Tutup ubah tujuan box">
          <Modal.Title id="pic-edit-box-destination-title">Ubah Tujuan Box</Modal.Title>
        </Modal.Header>

        <Modal.Body>
          <div className="pic-edit-box-destination-modal__box-context">
            <span>Box yang diubah</span>
            <div>
              <strong>{box.name || "Box belum diberi nama"}</strong>
              <code>{box.code}</code>
            </div>
          </div>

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
          />

          {submitError && (
            <p className="pic-box-mutation-modal__error" role="alert">
              {submitError}
            </p>
          )}
        </Modal.Body>

        <Modal.Footer>
          <button
            type="button"
            className="pic-box-mutation-modal__cancel"
            disabled={isSubmitting}
            onClick={onClose}
          >
            Batal
          </button>
          <button
            type="submit"
            className="pic-box-mutation-modal__submit"
            disabled={!destinationLocation || !isDirty || isSubmitting}
          >
            <MapPin size={18} aria-hidden="true" />
            {isSubmitting ? "Menyimpan..." : "Simpan Tujuan"}
          </button>
        </Modal.Footer>
      </form>
    </Modal>
  );
}
