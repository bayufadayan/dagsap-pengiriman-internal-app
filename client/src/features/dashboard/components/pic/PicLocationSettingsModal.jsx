import "./PicModal.css";
import "./PicLocationSettingsModal.css";

import { MapPin } from "lucide-react";
import { Modal } from "react-bootstrap";

export default function PicLocationSettingsModal({ location, onClose }) {
  return (
    <Modal show centered onHide={onClose} className="pic-modal pic-location-settings-modal">
      <Modal.Header closeButton>
        <Modal.Title>Pengaturan Lokasi</Modal.Title>
      </Modal.Header>

      <Modal.Body>
        <div className="pic-location-settings-modal__heading">
          <span aria-hidden="true">
            <MapPin size={21} />
          </span>
          <div>
            <strong>{location.name}</strong>
            <p>Lokasi aktif untuk pengelolaan box dan shipment.</p>
          </div>
        </div>

        <dl className="pic-location-settings-modal__details">
          <div>
            <dt>Nama lokasi</dt>
            <dd>{location.name}</dd>
          </div>
          <div>
            <dt>Kode lokasi</dt>
            <dd>{location.code}</dd>
          </div>
          <div className="pic-location-settings-modal__location-id">
            <dt>ID lokasi</dt>
            <dd>{location.id}</dd>
          </div>
        </dl>
      </Modal.Body>

      <Modal.Footer>
        <button type="button" onClick={onClose}>
          Tutup
        </button>
      </Modal.Footer>
    </Modal>
  );
}
