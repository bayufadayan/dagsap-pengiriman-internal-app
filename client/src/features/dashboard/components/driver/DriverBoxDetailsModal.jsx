import "./DriverBoxDetailsModal.css";

import { Camera, MapPin, Package } from "lucide-react";
import { Modal } from "react-bootstrap";

export default function DriverBoxDetailsModal({ box, mode, onClose }) {
  if (!box) {
    return null;
  }

  const showsProof = mode === "proof";

  return (
    <Modal
      show
      centered
      scrollable
      onHide={onClose}
      className="driver-box-details-modal"
      aria-labelledby="driver-box-details-title"
    >
      <Modal.Header closeButton closeLabel="Tutup detail box">
        <div>
          <Modal.Title id="driver-box-details-title" as="h2">
            {showsProof ? "Bukti foto" : "Daftar kiriman"}
          </Modal.Title>
          <p>
            {box.name} · {box.code}
          </p>
        </div>
      </Modal.Header>

      <Modal.Body>
        {showsProof ? (
          <div className="driver-box-details-modal__empty">
            <Camera size={28} aria-hidden="true" />
            <strong>Bukti foto belum tersedia</strong>
            <span>{box.proofLabel ?? "Data simulasi ini belum memiliki bukti foto."}</span>
          </div>
        ) : (
          <>
            <div className="driver-box-details-modal__route">
              <span>
                <MapPin size={15} aria-hidden="true" />
                Asal: <strong>{box.origin.name}</strong>
              </span>
              <span>
                <MapPin size={15} aria-hidden="true" />
                Tujuan: <strong>{box.destination.name}</strong>
              </span>
            </div>

            <ul className="driver-box-details-modal__list">
              {box.shipments.map((shipment) => (
                <li key={shipment.id}>
                  <span aria-hidden="true">
                    <Package size={17} />
                  </span>
                  <div>
                    <strong>{shipment.code}</strong>
                    <small>Kiriman simulasi</small>
                  </div>
                </li>
              ))}
            </ul>
          </>
        )}
      </Modal.Body>

      <Modal.Footer>
        <button type="button" onClick={onClose}>
          Tutup
        </button>
      </Modal.Footer>
    </Modal>
  );
}
