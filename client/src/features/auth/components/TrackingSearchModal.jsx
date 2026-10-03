import "./TrackingSearchModal.css";

import { useState } from "react";
import { Modal } from "react-bootstrap";

import TrackingSearchForm from "./TrackingSearchForm";

export default function TrackingSearchModal({ initialCode, onClose }) {
  const [searchedCode, setSearchedCode] = useState(initialCode);

  return (
    <Modal
      show
      onHide={onClose}
      centered
      className="tracking-modal"
      aria-labelledby="tracking-modal-title"
    >
      <Modal.Header closeButton closeLabel="Tutup pencarian">
        <Modal.Title id="tracking-modal-title" as="h2">
          Lacak kiriman 
        </Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <TrackingSearchForm initialCode={initialCode} onSearch={setSearchedCode} />
        <div className="tracking-modal__feedback" role="status">
          {searchedCode ? (
            <>
              <p>
                Kode yang dicari: <strong>{searchedCode}</strong>
              </p>
              <p>Hasil pengiriman belum tersedia. Pencarian belum terhubung ke sistem.</p>
            </>
          ) : (
            <p>Pratinjau pencarian. Hasil pengiriman belum tersedia pada tahap UI ini.</p>
          )}
        </div>
      </Modal.Body>
      <Modal.Footer>
        <button className="tracking-modal__close" type="button" onClick={onClose}>
          Tutup
        </button>
      </Modal.Footer>
    </Modal>
  );
}
