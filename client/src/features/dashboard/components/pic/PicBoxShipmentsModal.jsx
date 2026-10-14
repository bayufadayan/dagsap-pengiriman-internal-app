import "./PicModal.css";
import "./PicBoxShipmentsModal.css";

import { Box, CircleAlert, LoaderCircle, MapPin, RefreshCw, Trash2 } from "lucide-react";
import { useState } from "react";
import { Modal } from "react-bootstrap";

export default function PicBoxShipmentsModal({
  box,
  data,
  isLoading,
  errorMessage,
  onRemoveShipment,
  onRetry,
  onClose,
  incomingTrip,
}) {
  const [removingShipmentId, setRemovingShipmentId] = useState(null);
  const [removeError, setRemoveError] = useState("");
  const displayedBox = data?.box ?? box;
  const shipments = data?.shipments ?? [];
  const isIncoming = Boolean(incomingTrip);

  async function handleRemoveShipment(shipment) {
    const confirmed = window.confirm(
      "Keluarkan shipment " + shipment.code + " dari box ini?",
    );

    if (!confirmed) {
      return;
    }

    try {
      setRemoveError("");
      setRemovingShipmentId(shipment.id);
      await onRemoveShipment({
        boxId: displayedBox.id,
        shipmentId: shipment.id,
      });
    } catch (error) {
      setRemoveError(
        error.response?.data?.message ??
          error.message ??
          "Shipment gagal dikeluarkan dari box. Coba lagi.",
      );
    } finally {
      setRemovingShipmentId(null);
    }
  }

  return (
    <Modal show centered size="lg" onHide={onClose} className="pic-modal pic-box-shipments-modal">
      <Modal.Header closeButton>
        <Modal.Title>Daftar isi Box</Modal.Title>
      </Modal.Header>

      <Modal.Body>
        {isLoading ? (
          <div className="pic-box-shipments-modal__state" role="status" aria-live="polite">
            <Box size={22} aria-hidden="true" />
            <strong>Memuat isi box</strong>
            <span>Daftar shipment sedang diambil.</span>
          </div>
        ) : errorMessage ? (
          <div
            className="pic-box-shipments-modal__state pic-box-shipments-modal__state--error"
            role="alert"
          >
            <CircleAlert size={22} aria-hidden="true" />
            <strong>Isi box tidak dapat dimuat</strong>
            <span>{errorMessage}</span>
            <button type="button" onClick={onRetry}>
              <RefreshCw size={15} aria-hidden="true" />
              Coba lagi
            </button>
          </div>
        ) : (
          <>
            <dl className="pic-box-shipments-modal__summary">
              <div className="pic-box-shipments-modal__summary-card pic-box-shipments-modal__summary-card--box">
                <dt>Detail box</dt>
                <dd>
                  <strong>{displayedBox?.name || "Box belum diberi nama"}</strong>
                  <span>{displayedBox?.code ?? "-"}</span>
                </dd>
              </div>
              <div className="pic-box-shipments-modal__summary-card pic-box-shipments-modal__summary-card--destination">
                <dt>Tujuan</dt>
                <dd>
                  <strong>{displayedBox?.destination_location?.name ?? "Belum ditentukan"}</strong>
                </dd>
              </div>
              <div className="pic-box-shipments-modal__summary-card pic-box-shipments-modal__summary-card--shipment">
                <dt>Jumlah shipment</dt>
                <dd>
                  <strong>{shipments.length}</strong>
                  <span>shipment di dalam box</span>
                </dd>
              </div>
            </dl>

            {removeError && (
              <p className="pic-box-shipments-modal__remove-error" role="alert">
                {removeError}
              </p>
            )}

            {shipments.length > 0 ? (
              <div className="pic-box-shipments-modal__list">
                {shipments.map((shipment) => (
                  <article key={shipment.id} className="pic-box-shipments-modal__item">
                    <div className={`pic-box-shipments-modal__item-main${isIncoming ? " pic-box-shipments-modal__item-main--incoming" : ""}`}>
                      <span className="pic-box-shipments-modal__category">
                        {shipment.category === "document" ? "Dokumen" : "Barang"}
                      </span>

                      <div className="pic-box-shipments-modal__identity">
                        <strong>{shipment.code}</strong>
                        <span>
                          {shipment.items
                            ?.map((item) => item.name ?? item.item_name)
                            .filter(Boolean)
                            .join(", ") || "Isi shipment belum tersedia"}
                        </span>
                      </div>

                      <div className="pic-box-shipments-modal__route">
                        <div className="pic-box-shipments-modal__route-point pic-box-shipments-modal__route-point--origin">
                          <span>Dari</span>
                          <strong>{shipment.sender?.name ?? "Pengirim tidak tersedia"}</strong>
                          <small>
                            <MapPin size={13} aria-hidden="true" />
                            Asal:{" "}
                            {shipment.origin_location?.name ??
                              shipment.current_location?.name ??
                              "-"}
                          </small>
                        </div>

                        <div className="pic-box-shipments-modal__route-point pic-box-shipments-modal__route-point--destination">
                          <span>Ke</span>
                          <strong>{shipment.recipient?.name ?? "Penerima tidak tersedia"}</strong>
                          <small>
                            <MapPin size={13} aria-hidden="true" />
                            Tujuan: {shipment.destination_location?.name ?? "-"}
                          </small>
                        </div>
                      </div>

                      {!isIncoming && (
                        <button
                        type="button"
                        className="pic-box-shipments-modal__remove"
                        disabled={Boolean(removingShipmentId)}
                        title="Keluarkan shipment dari box"
                        aria-label={"Keluarkan shipment " + shipment.code + " dari box"}
                        aria-busy={removingShipmentId === shipment.id}
                        onClick={() => handleRemoveShipment(shipment)}
                      >
                        {removingShipmentId === shipment.id ? (
                          <LoaderCircle
                            className="pic-box-shipments-modal__remove-spinner"
                            size={18}
                            aria-hidden="true"
                          />
                        ) : (
                          <Trash2 size={18} aria-hidden="true" />
                        )}
                        </button>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <div className="pic-box-shipments-modal__state" role="status">
                <Box size={22} aria-hidden="true" />
                <strong>Box belum berisi shipment</strong>
                <span>Shipment yang dimasukkan ke box akan tampil di sini.</span>
              </div>
            )}
          </>
        )}
      </Modal.Body>

    </Modal>
  );
}
