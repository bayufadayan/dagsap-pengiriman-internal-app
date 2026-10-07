import "./PicModal.css";
import "./PicBoxShipmentsModal.css";

import { Box, CircleAlert, RefreshCw } from "lucide-react";
import { Modal } from "react-bootstrap";

export default function PicBoxShipmentsModal({
  box,
  data,
  isLoading,
  errorMessage,
  onRetry,
  onClose,
}) {
  const displayedBox = data?.box ?? box;

  return (
    <Modal show centered size="lg" onHide={onClose} className="pic-modal pic-box-shipments-modal">
      <Modal.Header closeButton>
        <Modal.Title>{displayedBox?.name || displayedBox?.code || "Isi Box"}</Modal.Title>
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
                <strong>{data.shipments.length}</strong>
              </div>
            </div>

            {data.shipments.length > 0 ? (
              <div className="pic-box-shipments-modal__list">
                {data.shipments.map((shipment) => (
                  <article key={shipment.id} className="pic-box-shipments-modal__item">
                    <div className="pic-box-shipments-modal__heading">
                      <div>
                        <strong>{shipment.code}</strong>
                        <span>{shipment.recipient?.name ?? "Penerima tidak tersedia"}</span>
                      </div>
                      <span>{shipment.item_count} item</span>
                    </div>
                    <small>
                      {shipment.items.map((item) => item.name).join(", ") || "Tidak ada item"}
                    </small>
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
