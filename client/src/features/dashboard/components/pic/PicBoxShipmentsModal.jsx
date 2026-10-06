import "./PicModal.css";
import "./PicBoxShipmentsModal.css";

import { Modal } from "react-bootstrap";

export default function PicBoxShipmentsModal({ data, onClose }) {
  return (
    <Modal show centered size="lg" onHide={onClose} className="pic-modal pic-box-shipments-modal">
      <Modal.Header closeButton>
        <Modal.Title>{data.box.name}</Modal.Title>
      </Modal.Header>

      <Modal.Body>
        <div className="pic-box-shipments-modal__summary">
          <div>
            <span>Kode box</span>
            <strong>{data.box.code}</strong>
          </div>
          <div>
            <span>Tujuan</span>
            <strong>{data.box.destination_location?.name ?? "-"}</strong>
          </div>
          <div>
            <span>Shipment</span>
            <strong>{data.box.shipment_count}</strong>
          </div>
        </div>

        <div className="pic-box-shipments-modal__list">
          {data.shipments.map((shipment) => (
            <article key={shipment.id} className="pic-box-shipments-modal__item">
              <div className="pic-box-shipments-modal__heading">
                <div>
                  <strong>{shipment.code}</strong>
                  <span>{shipment.recipient.name}</span>
                </div>
                <span>{shipment.item_count} item</span>
              </div>
              <small>{shipment.items.map((item) => item.name).join(", ")}</small>
            </article>
          ))}
        </div>
      </Modal.Body>
    </Modal>
  );
}
