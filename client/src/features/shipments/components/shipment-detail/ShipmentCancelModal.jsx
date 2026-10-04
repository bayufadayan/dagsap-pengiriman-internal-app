import "./ShipmentCancelModal.css";

import { useState } from "react";
import { Modal } from "react-bootstrap";

export default function ShipmentCancelModal({ show = false, shipmentCode, onClose, onConfirm }) {
  const [reason, setReason] = useState("");

  function handleClose() {
    setReason("");
    onClose?.();
  }

  function handleSubmit(event) {
    event.preventDefault();
    const trimmedReason = reason.trim();
    if (!trimmedReason) {
      return;
    }

    onConfirm?.({
      reason: trimmedReason,
    });
    handleClose();
  }

  return (
    <Modal
      show={show}
      onHide={handleClose}
      centered
      className="shipment-cancel-modal"
      aria-labelledby="shipment-cancel-title"
    >
      <Modal.Header closeButton closeLabel="Tutup konfirmasi pembatalan">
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
              placeholder="Contoh: Pengiriman dibuat dua kali dan salah satu perlu dibatalkan."
              onChange={(event) => setReason(event.target.value)}
            />
          </div>
        </Modal.Body>

        <Modal.Footer>
          <button type="button" className="shipment-cancel-modal__back" onClick={handleClose}>
            Kembali
          </button>

          <button
            type="submit"
            className="shipment-cancel-modal__confirm"
            disabled={!reason.trim()}
          >
            Ya, batalkan
          </button>
        </Modal.Footer>
      </form>
    </Modal>
  );
}
