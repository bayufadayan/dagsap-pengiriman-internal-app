import "./ShipmentConfirmModal.css";

import { useState } from "react";
import { Modal } from "react-bootstrap";

const DEFAULT_NOTES = "Dokumen / barang sudah diterima lengkap.";

export default function ShipmentConfirmModal({
  show = false,
  shipmentCode,
  onClose,
  onConfirm,
  onSuccess,
}) {
  const [notes, setNotes] = useState(DEFAULT_NOTES);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  function closeModal() {
    setNotes(DEFAULT_NOTES);
    setErrorMessage("");
    onClose?.();
  }

  function handleClose() {
    if (!isSubmitting) {
      closeModal();
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (isSubmitting) {
      return;
    }

    setIsSubmitting(true);
    setErrorMessage("");

    try {
      await onConfirm?.({
        notes: notes.trim(),
      });
    } catch (error) {
      setErrorMessage(
        error.response?.data?.message ?? "Penerimaan gagal dikonfirmasi. Silakan coba lagi.",
      );
      setIsSubmitting(false);
      return;
    }

    setIsSubmitting(false);
    closeModal();
    onSuccess?.();
  }

  return (
    <Modal
      show={show}
      onHide={handleClose}
      centered
      className="shipment-confirm-modal"
      aria-labelledby="shipment-confirm-title"
    >
      <Modal.Header closeButton closeLabel="Tutup konfirmasi penerimaan">
        <Modal.Title id="shipment-confirm-title" as="h2">
          Konfirmasi penerimaan?
        </Modal.Title>
      </Modal.Header>

      <form onSubmit={handleSubmit}>
        <Modal.Body>
          <p className="shipment-confirm-modal__description">
            Pastikan pengiriman <strong>{shipmentCode}</strong> sudah Anda terima dengan baik
            sebelum melakukan konfirmasi.
          </p>

          <div className="shipment-confirm-modal__field">
            <label htmlFor="shipment-confirm-notes">Catatan penerimaan</label>

            <textarea
              id="shipment-confirm-notes"
              value={notes}
              rows={4}
              disabled={isSubmitting}
              onChange={(event) => setNotes(event.target.value)}
            />
          </div>

          {errorMessage && (
            <p className="shipment-confirm-modal__error" role="alert">
              {errorMessage}
            </p>
          )}
        </Modal.Body>

        <Modal.Footer>
          <button
            type="button"
            className="shipment-confirm-modal__back"
            disabled={isSubmitting}
            onClick={handleClose}
          >
            Kembali
          </button>

          <button
            type="submit"
            className="shipment-confirm-modal__confirm"
            disabled={isSubmitting}
            aria-busy={isSubmitting}
          >
            {isSubmitting ? "Mengonfirmasi..." : "Ya, konfirmasi"}
          </button>
        </Modal.Footer>
      </form>
    </Modal>
  );
}
