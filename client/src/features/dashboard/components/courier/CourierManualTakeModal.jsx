import "../DashboardModal.css";
import "./CourierModalBase.css";
import "./CourierStartDeliveryModal.css";
import "./CourierManualTakeModal.css";

import { FileText, Package, Search } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Modal } from "react-bootstrap";

import { getCourierManualTakeOptions } from "../../api/courierWorkflowApi";

export default function CourierManualTakeModal({ onClose, onSubmit, isSubmitting, errorMessage }) {
  const [shipments, setShipments] = useState([]);
  const [selectedIds, setSelectedIds] = useState([]);
  const [query, setQuery] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [retryCount, setRetryCount] = useState(0);
  const selectAllRef = useRef(null);

  useEffect(() => {
    const controller = new AbortController();

    async function loadOptions() {
      try {
        setIsLoading(true);
        setLoadError("");
        const data = await getCourierManualTakeOptions({ signal: controller.signal });
        if (!controller.signal.aborted) setShipments(data?.shipments ?? []);
      } catch (error) {
        if (!controller.signal.aborted) {
          setLoadError(error.response?.data?.message ?? "Daftar kiriman tersedia gagal dimuat.");
        }
      } finally {
        if (!controller.signal.aborted) setIsLoading(false);
      }
    }

    loadOptions();
    return () => controller.abort();
  }, [retryCount]);

  const normalizedQuery = query.trim().toLowerCase();
  const visibleShipments = shipments.filter((shipment) =>
    [shipment.code, shipment.sender?.name, shipment.recipient?.name, shipment.recipient?.alias]
      .filter(Boolean)
      .some((value) => value.toLowerCase().includes(normalizedQuery)),
  );
  const visibleIds = visibleShipments.map((shipment) => shipment.id);
  const allVisibleSelected = visibleIds.length > 0 && visibleIds.every((id) => selectedIds.includes(id));
  const partiallyVisibleSelected = !allVisibleSelected && visibleIds.some((id) => selectedIds.includes(id));

  useEffect(() => {
    if (selectAllRef.current) selectAllRef.current.indeterminate = partiallyVisibleSelected;
  }, [partiallyVisibleSelected]);

  function toggleShipment(id) {
    setSelectedIds((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : current.length < 100 ? [...current, id] : current,
    );
  }

  function toggleVisible() {
    if (allVisibleSelected) {
      setSelectedIds((current) => current.filter((id) => !visibleIds.includes(id)));
    } else {
      setSelectedIds((current) => [...new Set([...current, ...visibleIds])].slice(0, 100));
    }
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
      aria-labelledby="courier-manual-take-title"
    >
      <Modal.Header closeButton={!isSubmitting}>
        <div>
          <Modal.Title id="courier-manual-take-title" as="h2">Ambil manual</Modal.Title>
          <p>Pilih kiriman yang sudah berada di lokasi kurir dan belum ditugaskan.</p>
        </div>
      </Modal.Header>
      <Modal.Body>
        <label className="courier-manual__search">
          <Search size={18} aria-hidden="true" />
          <span className="visually-hidden">Cari kiriman yang tersedia</span>
          <input
            type="search"
            placeholder="Cari kode, pengirim, atau penerima..."
            value={query}
            disabled={isSubmitting}
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>
        {isLoading ? (
          <p role="status">Memuat daftar kiriman tersedia...</p>
        ) : loadError ? (
          <div className="courier-proof__error" role="alert">
            {loadError}
            <button type="button" onClick={() => setRetryCount((count) => count + 1)}>Coba lagi</button>
          </div>
        ) : (
          <>
            <label className="courier-modal__select-all">
              <input
                ref={selectAllRef}
                type="checkbox"
                checked={allVisibleSelected}
                disabled={isSubmitting || visibleIds.length === 0}
                onChange={toggleVisible}
              />
              <span>
                <strong>Pilih semua hasil pencarian</strong>
                <small>{visibleShipments.length} dari {shipments.length} tersedia · maks. 100 sekali ambil</small>
              </span>
            </label>
            <div className="courier-modal__shipment-list">
              {visibleShipments.map((shipment) => {
                const selected = selectedIds.includes(shipment.id);
                return (
                  <label
                    key={shipment.id}
                    className={"courier-modal__shipment" + (selected ? " courier-modal__shipment--selected" : "")}
                  >
                    <input
                      type="checkbox"
                      checked={selected}
                      disabled={isSubmitting || (!selected && selectedIds.length >= 100)}
                      onChange={() => toggleShipment(shipment.id)}
                    />
                    <span className="courier-modal__shipment-icon" aria-hidden="true">
                      {shipment.category === "document" ? <FileText size={18} /> : <Package size={18} />}
                    </span>
                    <span className="courier-modal__shipment-copy">
                      <strong>{shipment.code}</strong>
                      <small>{shipment.sender?.name ?? "-"} → {shipment.recipient?.name ?? "Penerima tanpa akun"}</small>
                    </span>
                  </label>
                );
              })}
              {visibleShipments.length === 0 && <p>Tidak ada kiriman yang sesuai pencarian.</p>}
            </div>
          </>
        )}
        {errorMessage && <div className="courier-proof__error" role="alert">{errorMessage}</div>}
      </Modal.Body>
      <Modal.Footer>
        <span className="courier-modal__selection-summary">{selectedIds.length} dipilih</span>
        <button type="button" className="courier-modal__secondary" disabled={isSubmitting} onClick={onClose}>Batal</button>
        <button
          type="button"
          className="courier-modal__primary"
          disabled={isSubmitting || isLoading || Boolean(loadError) || selectedIds.length === 0}
          onClick={() => onSubmit(selectedIds)}
        >
          {isSubmitting ? "Memproses..." : "Ambil kiriman"}
        </button>
      </Modal.Footer>
    </Modal>
  );
}
