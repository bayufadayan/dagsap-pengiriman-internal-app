import "./PicModal.css";
import "./PicEditBoxDestinationModal.css";

import { useState } from "react";
import { Modal } from "react-bootstrap";

import PicDestinationLocationField from "./PicDestinationLocationField";

export default function PicEditBoxDestinationModal({ box, originLocationId, onClose }) {
  const [destinationLocation, setDestinationLocation] = useState(box.destination_location ?? null);

  return (
    <Modal
      show
      centered
      onHide={onClose}
      className="pic-modal pic-edit-box-destination-modal"
      aria-labelledby="pic-edit-box-destination-title"
    >
      <Modal.Header closeButton closeLabel="Tutup ubah tujuan box">
        <Modal.Title id="pic-edit-box-destination-title">Ubah Tujuan Box</Modal.Title>
      </Modal.Header>

      <Modal.Body>
        <PicDestinationLocationField
          originLocationId={originLocationId}
          value={destinationLocation}
          onChange={setDestinationLocation}
        />
      </Modal.Body>

      <Modal.Footer>
        <button type="button" className="pic-edit-box-destination-modal__close" onClick={onClose}>
          Tutup
        </button>
      </Modal.Footer>
    </Modal>
  );
}
