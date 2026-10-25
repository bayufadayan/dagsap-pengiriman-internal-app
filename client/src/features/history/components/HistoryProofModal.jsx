import "@/features/dashboard/components/DashboardModal.css";
import "./HistoryProofModal.css";

import { Modal } from "react-bootstrap";

import HistoryProof from "./HistoryProof";

export default function HistoryProofModal({ entry, onClose }) {
  return (
    <Modal
      show
      centered
      scrollable
      onHide={onClose}
      className="dashboard-modal history-modal history-proof-modal"
      aria-labelledby="history-proof-title"
    >
      <Modal.Header closeButton closeLabel="Tutup bukti foto">
        <div>
          <Modal.Title id="history-proof-title" as="h2">
            Bukti kedatangan trip
          </Modal.Title>
          <p>{entry.trip.code}</p>
        </div>
      </Modal.Header>
      <Modal.Body>
        <HistoryProof proof={entry.delivery_proof} label={`kedatangan ${entry.trip.code}`} />
      </Modal.Body>
      <Modal.Footer>
        <button className="history-button" type="button" onClick={onClose}>
          Tutup
        </button>
      </Modal.Footer>
    </Modal>
  );
}
