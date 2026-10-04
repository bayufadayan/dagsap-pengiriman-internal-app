import "./ShipmentConfirmModal.css";

import { useState } from "react";
import { Modal } from "react-bootstrap";

const DEFAULT_NOTES = "Dokumen / barang sudah diterima lengkap.";

export default function ShipmentConfirmModal({ show = false, shipmentCode, onClose, onConfirm }) {
  const [notes, setNotes] = useState(DEFAULT_NOTES);

  function handleClose() {
    setNotes(DEFAULT_NOTES);
    onClose?.();
  }

  function handleSubmit(event) {
    event.preventDefault();

    onConfirm?.({
      notes: notes.trim(),
    });

    handleClose();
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
              onChange={(event) => setNotes(event.target.value)}
            />
          </div>
        </Modal.Body>

        <Modal.Footer>
          <button type="button" className="shipment-confirm-modal__back" onClick={handleClose}>
            Kembali
          </button>

          <button type="submit" className="shipment-confirm-modal__confirm">
            Ya, konfirmasi
          </button>
        </Modal.Footer>
      </form>
    </Modal>
  );
}
