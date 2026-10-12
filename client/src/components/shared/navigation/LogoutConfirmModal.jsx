import "./LogoutConfirmModal.css";

import { Alert, Button, Modal } from "react-bootstrap";

export default function LogoutConfirmModal({ show, isSubmitting, errorMessage, onClose, onConfirm }) {
  return (
    <Modal
      show={show}
      onHide={onClose}
      backdrop={isSubmitting ? "static" : true}
      keyboard={!isSubmitting}
      centered
      className="logout-confirm-modal"
      aria-labelledby="logout-confirm-title"
      aria-describedby="logout-confirm-description"
    >
      <Modal.Header closeButton={!isSubmitting} closeLabel="Tutup konfirmasi logout">
        <Modal.Title id="logout-confirm-title" as="h2">
          Keluar dari akun?
        </Modal.Title>
      </Modal.Header>

      <Modal.Body>
        <p id="logout-confirm-description" className="logout-confirm-modal__description">
          Kamu akan keluar dari akun SPID dan perlu masuk kembali untuk melanjutkan.
        </p>

        {errorMessage && (
          <Alert variant="danger" className="logout-confirm-modal__error" role="alert">
            {errorMessage}
          </Alert>
        )}
      </Modal.Body>

      <Modal.Footer>
        <Button type="button" variant="outline-secondary" disabled={isSubmitting} onClick={onClose}>
          Kembali
        </Button>
        <Button type="button" variant="danger" disabled={isSubmitting} onClick={onConfirm}>
          {isSubmitting ? "Sedang keluar..." : "Ya, keluar"}
        </Button>
      </Modal.Footer>
    </Modal>
  );
}
