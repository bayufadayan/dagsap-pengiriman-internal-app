import "./ShipmentConfirmModal.css";

import { useState } from "react";
import { Modal } from "react-bootstrap";

import useToast from "@/components/ui/toast/useToast";

export default function ShipmentConfirmModal({
  show = false,
  shipmentCode,
  onClose,
  onConfirm,
  onForceConfirm,
  onSuccess,
}) {
  const { showToast } = useToast();
  const [notes, setNotes] = useState("Dokumen / barang sudah diterima lengkap.");
  const [forceConfirmAllowed, setForceConfirmAllowed] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  function closeModal() {
    setNotes("Dokumen / barang sudah diterima lengkap.");
    setForceConfirmAllowed(false);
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
    setForceConfirmAllowed(false);

    try {
      await onConfirm?.({
        notes: notes.trim(),
      });
    } catch (error) {
      const message =
        error.response?.data?.message ?? "Penerimaan gagal dikonfirmasi. Silakan coba lagi.";

      setErrorMessage(message);
      setForceConfirmAllowed(error.response?.data?.data?.force_confirm_allowed === true);
      showToast({ message, variant: "error" });
      setIsSubmitting(false);
      return;
    }

    setIsSubmitting(false);
    showToast({ message: "Penerimaan pengiriman berhasil dikonfirmasi.", variant: "success" });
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

          {forceConfirmAllowed && onForceConfirm && (
            <div className="shipment-confirm-modal__force-option">
              <p>
                Kiriman sudah diterima, tetapi status pengirimannya belum sesuai? Anda dapat
                mengonfirmasi dengan menyertakan bukti foto.
              </p>
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => onForceConfirm(notes.trim())}
              >
                Konfirmasi dengan bukti foto
              </button>
            </div>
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
