import "./CourierModalBase.css";
import "./CourierStartDeliveryModal.css";

import { FileText, MapPin, Package, UserRound } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Modal } from "react-bootstrap";

export default function CourierStartDeliveryModal({ group, onClose, onStart }) {
  const [selectedIds, setSelectedIds] = useState(() =>
    group.shipments.map((shipment) => shipment.id),
  );
  const selectAllRef = useRef(null);
  const allSelected = selectedIds.length === group.shipments.length;
  const partlySelected = selectedIds.length > 0 && !allSelected;

  useEffect(() => {
    if (selectAllRef.current) {
      selectAllRef.current.indeterminate = partlySelected;
    }
  }, [partlySelected]);

  function toggleShipment(shipmentId) {
    setSelectedIds((current) =>
      current.includes(shipmentId)
        ? current.filter((id) => id !== shipmentId)
        : [...current, shipmentId],
    );
  }

  function toggleAll() {
    setSelectedIds(allSelected ? [] : group.shipments.map((shipment) => shipment.id));
  }

  return (
    <Modal
      show
      centered
      scrollable
      size="lg"
      onHide={onClose}
      className="courier-modal"
      aria-labelledby="courier-start-title"
    >
      <Modal.Header closeButton closeLabel="Tutup pilihan shipment">
        <div>
          <Modal.Title id="courier-start-title" as="h2">
            Mulai pengantaran
          </Modal.Title>
          <p>Pilih shipment yang akan dibawa pada pengantaran ini.</p>
        </div>
      </Modal.Header>

      <Modal.Body>
        <div className="courier-modal__recipient">
          <span aria-hidden="true">
            <UserRound size={22} />
          </span>
          <div>
            <strong>{group.recipient?.name ?? "Penerima tanpa akun"}</strong>
            <span>
              <MapPin size={13} aria-hidden="true" />
              {group.destinationLocation?.name ?? "-"}
            </span>
          </div>
        </div>

        <label className="courier-modal__select-all">
          <input
            ref={selectAllRef}
            type="checkbox"
            checked={allSelected}
            onChange={toggleAll}
          />
          <span>
            <strong>Pilih semua shipment</strong>
            <small>{group.shipments.length} shipment untuk penerima ini</small>
          </span>
        </label>

        <div className="courier-modal__shipment-list">
          {group.shipments.map((shipment) => {
            const selected = selectedIds.includes(shipment.id);

            return (
              <label
                className={
                  "courier-modal__shipment" +
                  (selected ? " courier-modal__shipment--selected" : "")
                }
                key={shipment.id}
              >
                <input
                  type="checkbox"
                  checked={selected}
                  onChange={() => toggleShipment(shipment.id)}
                />
                <span className="courier-modal__shipment-icon" aria-hidden="true">
                  {shipment.category === "document" ? (
                    <FileText size={18} />
                  ) : (
                    <Package size={18} />
                  )}
                </span>
                <span className="courier-modal__shipment-copy">
                  <strong>{shipment.code}</strong>
                  <small>
                    Dari {shipment.sender.name} ·{" "}
                    {shipment.category === "document" ? "Dokumen" : "Barang"}
                  </small>
                </span>
              </label>
            );
          })}
        </div>
      </Modal.Body>

      <Modal.Footer>
        <span className="courier-modal__selection-summary">
          {selectedIds.length} dari {group.shipments.length} dipilih
        </span>
        <button type="button" className="courier-modal__secondary" onClick={onClose}>
          Batal
        </button>
        <button
          type="button"
          className="courier-modal__primary"
          disabled={selectedIds.length === 0}
          onClick={() => onStart(selectedIds)}
        >
          Mulai mengantarkan
        </button>
      </Modal.Footer>
    </Modal>
  );
}
