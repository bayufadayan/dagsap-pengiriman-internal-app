import "./ShipmentCancelModal.css";

import { useState } from "react";
import { Modal } from "react-bootstrap";

import useToast from "@/components/ui/toast/useToast";

export default function ShipmentCancelModal({
  show = false,
  shipmentCode,
  onClose,
  onConfirm,
  onSuccess,
}) {
  const { showToast } = useToast();
  const [reason, setReason] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  function handleClose() {
    if (isSubmitting) {
      return;
    }

    setReason("");
    setErrorMessage("");
    onClose?.();
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const trimmedReason = reason.trim();
    if (!trimmedReason || isSubmitting) {
      return;
    }

    setIsSubmitting(true);
    setErrorMessage("");

    try {
      await onConfirm({ notes: trimmedReason });
      showToast({ message: "Pengiriman berhasil dibatalkan.", variant: "success" });
      setIsSubmitting(false);
      handleClose();
      onSuccess?.();
    } catch (error) {
      const message =
        error.response?.data?.message ??
        error.message ??
        "Pengiriman gagal dibatalkan. Silakan coba lagi.";
      setErrorMessage(message);
      showToast({ message, variant: "error" });
      setIsSubmitting(false);
    }
  }

  return (
    <Modal
      show={show}
      onHide={handleClose}
      backdrop={isSubmitting ? "static" : true}
      keyboard={!isSubmitting}
      centered
      className="shipment-cancel-modal"
      aria-labelledby="shipment-cancel-title"
    >
      <Modal.Header closeButton={!isSubmitting} closeLabel="Tutup konfirmasi pembatalan">
        <Modal.Title id="shipment-cancel-title" as="h2">
          Batalkan pengiriman?
        </Modal.Title>
      </Modal.Header>

      <form onSubmit={handleSubmit}>
        <Modal.Body>
          <p className="shipment-cancel-modal__description">
            Pengiriman <strong>{shipmentCode}</strong> akan dihentikan. Tindakan ini tidak dapat
            dibatalkan.
          </p>

          <div className="shipment-cancel-modal__field">
            <label htmlFor="shipment-cancel-reason">
              Alasan pembatalan
              <span aria-hidden="true"> *</span>
            </label>

            <textarea
              autoFocus
              id="shipment-cancel-reason"
              value={reason}
              rows={4}
              required
              disabled={isSubmitting}
              placeholder="Contoh: Pengiriman dibuat dua kali dan salah satu perlu dibatalkan."
              onChange={(event) => setReason(event.target.value)}
            />
          </div>

          {errorMessage && (
            <p className="shipment-cancel-modal__error" role="alert">
              {errorMessage}
            </p>
          )}
        </Modal.Body>

        <Modal.Footer>
          <button
            type="button"
            className="shipment-cancel-modal__back"
            disabled={isSubmitting}
            onClick={handleClose}
          >
            Kembali
          </button>

          <button
            type="submit"
            className="shipment-cancel-modal__confirm"
            disabled={!reason.trim() || isSubmitting}
            aria-busy={isSubmitting}
          >
            {isSubmitting ? "Membatalkan..." : "Ya, batalkan"}
          </button>
        </Modal.Footer>
      </form>
    </Modal>
  );
}
