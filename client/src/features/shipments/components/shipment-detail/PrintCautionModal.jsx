import "./PrintCautionModal.css";

import { CircleAlert } from "lucide-react";
import { Modal } from "react-bootstrap";
import { Link } from "react-router-dom";

export default function PrintCautionModal({ show = false, shipmentCode, onClose }) {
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
          Informasi pengiriman
        </Modal.Title>
      </Modal.Header>

      <Modal.Body>
        <div className="print-caution-modal__notice">
          <CircleAlert size={22} aria-hidden="true" />
          <div>
            <strong>Pabrik Sentul ↔ Grand Wijaya</strong>
            <p>Sesuai kebijakan terbaru, unduh, pratinjau, dan cetak PDF tidak tersedia untuk rute ini.</p>
          </div>
        </div>
        <p className="print-caution-modal__description">
          Tuliskan nomor resi dengan jelas pada map agar mudah dibaca oleh driver dan PIC.
        </p>
        {shipmentCode && (
          <div className="print-caution-modal__code">
            <span>Nomor resi</span>
            <strong>{shipmentCode}</strong>
          </div>
        )}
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
