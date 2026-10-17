import "../DashboardModal.css";
import "./CourierModalBase.css";
import "./CourierStartDeliveryModal.css";

import { FileText, MapPin, Package, UserRound } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Modal } from "react-bootstrap";

export default function CourierStartDeliveryModal({
  group,
  onClose,
  onSubmit,
  isSubmitting,
  errorMessage,
}) {
  const [selectedIds, setSelectedIds] = useState([]);
  const selectAllRef = useRef(null);
  const eligibleShipments = group.shipments.filter(
    (shipment) => shipment.bagStatus === "assigned",
  );
  const allSelected =
    eligibleShipments.length > 0 && selectedIds.length === eligibleShipments.length;
  const partlySelected = selectedIds.length > 0 && !allSelected;

  useEffect(() => {
    if (selectAllRef.current) selectAllRef.current.indeterminate = partlySelected;
  }, [partlySelected]);

  function toggleShipment(id) {
    setSelectedIds((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
    );
  }

  return (
    <Modal
      show
      centered
      scrollable
      size="lg"
      onHide={() => !isSubmitting && onClose()}
      backdrop={isSubmitting ? "static" : true}
      keyboard={!isSubmitting}
      className="dashboard-modal courier-modal"
      aria-labelledby="courier-start-title"
    >
      <Modal.Header closeButton={!isSubmitting}>
        <div>
          <Modal.Title id="courier-start-title" as="h2">
            Periksa kiriman
          </Modal.Title>
          <p>Centang kiriman yang ingin diproses untuk penerima ini.</p>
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
            disabled={isSubmitting || eligibleShipments.length === 0}
            onChange={() =>
              setSelectedIds(allSelected ? [] : eligibleShipments.map((item) => item.id))
            }
          />
          <span>
            <strong>Pilih semua kiriman yang bisa diproses</strong>
            <small>
              {eligibleShipments.length} kiriman belum diterima
            </small>
          </span>
        </label>

        <div className="courier-modal__shipment-list">
          {eligibleShipments.map((shipment) => {
            const selected = selectedIds.includes(shipment.id);
            return (
              <label
                key={shipment.id}
                className={
                  "courier-modal__shipment" + (selected ? " courier-modal__shipment--selected" : "")
                }
              >
                <input
                  type="checkbox"
                  checked={selected}
                  disabled={isSubmitting}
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
                    Dari {shipment.sender?.name ?? "-"} · Menunggu diterima
                  </small>
                </span>
              </label>
            );
          })}
        </div>
        {errorMessage && (
          <div className="courier-proof__error" role="alert">
            {errorMessage}
          </div>
        )}
      </Modal.Body>
      <Modal.Footer>
        <span className="courier-modal__selection-summary">{selectedIds.length} dipilih</span>
        <button
          type="button"
          className="courier-modal__secondary"
          disabled={isSubmitting}
          onClick={onClose}
        >
          Batal
        </button>
        <button
          type="button"
          className="courier-modal__primary"
          disabled={isSubmitting || selectedIds.length === 0}
          onClick={() => onSubmit(selectedIds)}
        >
          {isSubmitting ? "Memproses..." : "Terima & mulai antar"}
        </button>
      </Modal.Footer>
    </Modal>
  );
}
