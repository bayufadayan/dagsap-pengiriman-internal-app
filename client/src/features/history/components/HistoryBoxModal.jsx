import "@/features/dashboard/components/DashboardModal.css";
import "@/features/dashboard/components/pic/PicBoxShipmentsModal.css";
import "./HistoryBoxModal.css";

import { useEffect, useState } from "react";
import { Modal } from "react-bootstrap";

import { getStatusDetails } from "@/features/dashboard/helper/userDashboardHelper";
import formatDateTime from "@/utils/formatDateTime";

import { getHistoryBoxShipments } from "../api/historyApi";
import HistoryState from "./HistoryState";

export default function HistoryBoxModal({ box, onClose }) {
  const [result, setResult] = useState(null);
  const [retryCount, setRetryCount] = useState(0);
  const key = `${box.id}:${retryCount}`;
  const loading = result?.key !== key;
  const data = result?.key === key ? result.data : null;
  const error = result?.key === key ? result.error : "";
  const displayedBox = data?.box ?? box;

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        const data = await getHistoryBoxShipments(box.id, { signal: controller.signal });
        if (!controller.signal.aborted) setResult({ key, data });
      } catch (error) {
        if (!controller.signal.aborted)
          setResult({
            key,
            error:
              error.response?.status === 403
                ? "Akun Anda tidak memiliki akses ke isi box ini."
                : "Isi box gagal dimuat. Coba lagi.",
          });
      }
    }
    load();
    return () => controller.abort();
  }, [box.id, key]);

  return (
    <Modal
      show
      centered
      scrollable
      size="lg"
      onHide={onClose}
      className="dashboard-modal history-modal history-box-modal pic-box-shipments-modal"
      aria-labelledby="history-box-title"
    >
      <Modal.Header closeButton closeLabel="Tutup isi box">
        <div>
          <Modal.Title id="history-box-title" as="h2">
            Daftar isi box
          </Modal.Title>
          <p>
            {displayedBox.name || "Box belum diberi nama"} · {displayedBox.code}
          </p>
        </div>
      </Modal.Header>
      <Modal.Body>
        <dl className="history-detail-summary">
          <div>
            <dt>Asal</dt>
            <dd>{displayedBox.location?.name ?? "Tidak tersedia"}</dd>
          </div>
          <div>
            <dt>Tujuan</dt>
            <dd>{displayedBox.destination_location?.name ?? "Tidak tersedia"}</dd>
          </div>
          <div>
            <dt>Shipment historis</dt>
            <dd>{loading || error ? "Belum tersedia" : (data?.shipments?.length ?? 0)}</dd>
          </div>
        </dl>
        {loading || error ? (
          <HistoryState
            isLoading={loading}
            error={error}
            onRetry={() => setRetryCount((value) => value + 1)}
          />
        ) : data?.shipments?.length ? (
          <div className="pic-box-shipments-modal__list">
            {data.shipments.map((shipment, index) => (
              <article
                key={`${shipment.id}-${index}`}
                className="pic-box-shipments-modal__item history-shipment"
              >
                <span className="pic-box-shipments-modal__category">
                  {shipment.category === "document" ? "Dokumen" : "Barang"}
                </span>
                <h3>{shipment.code}</h3>
                <p>
                  Pengirim: <strong>{shipment.sender?.name ?? "Tidak tersedia"}</strong>
                </p>
                <p>
                  Penerima: <strong>{shipment.recipient?.name ?? "Tidak tersedia"}</strong>
                  {shipment.recipient?.alias ? ` (${shipment.recipient.alias})` : ""}
                </p>
                <p>
                  Status saat ini: <strong>{getStatusDetails(shipment.status).label}</strong>
                </p>
                <ul>
                  {(shipment.items ?? []).map((item) => (
                    <li key={item.id}>
                      {item.name} · {item.quantity}
                    </li>
                  ))}
                </ul>
                {shipment.notes && <p>Catatan: {shipment.notes}</p>}
                <small>Masuk box: {formatDateTime(shipment.added_at)}</small>
                <small>
                  {shipment.removed_at
                    ? `Dikeluarkan: ${formatDateTime(shipment.removed_at)}`
                    : "Relasi shipment masih aktif"}
                </small>
              </article>
            ))}
          </div>
        ) : (
          <HistoryState emptyMessage="Tidak ada shipment historis yang tersimpan." />
        )}
      </Modal.Body>
      <Modal.Footer>
        <button type="button" className="history-button" onClick={onClose}>
          Tutup
        </button>
      </Modal.Footer>
    </Modal>
  );
}
