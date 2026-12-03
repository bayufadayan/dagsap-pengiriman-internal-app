import "./PrintCautionModal.css";

import { Modal } from "react-bootstrap";
import { Link } from "react-router-dom";

export default function PrintCautionModal({ show = false, onClose }) {
  return (
    <Modal
      show={show}
      onHide={onClose}
      centered
      className="print-caution-modal"
      aria-labelledby="print-caution-title"
    >
      <Modal.Header closeButton closeLabel="Tutup informasi dokumen">
        <Modal.Title id="print-caution-title" as="h2">
          Informasi dokumen pengiriman
        </Modal.Title>
      </Modal.Header>

      <Modal.Body>
        <p className="print-caution-modal__description">
          Dokumen untuk pengiriman antara Sentul dan GW tidak tersedia untuk diunduh, dilihat,
          atau dicetak. Silakan lihat pengumuman untuk informasi lebih lanjut.
        </p>
      </Modal.Body>

      <Modal.Footer>
        <Link className="print-caution-modal__updates" to="/updates" onClick={onClose}>
          Lihat Detail Pengumuman
        </Link>
        <button type="button" className="print-caution-modal__confirm" onClick={onClose}>
          Saya mengerti
        </button>
      </Modal.Footer>
    </Modal>
  );
}
