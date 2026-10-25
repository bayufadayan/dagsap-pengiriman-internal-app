import "@/features/dashboard/components/DashboardModal.css";
import "./CourierHistoryModal.css";

import { Modal } from "react-bootstrap";

import { getStatusDetails } from "@/features/dashboard/helper/userDashboardHelper";
import formatDateTime from "@/utils/formatDateTime";

import HistoryProof from "./HistoryProof";

export default function CourierHistoryModal({ row, onClose }) {
  return (
    <Modal
      show
      centered
      scrollable
      size="lg"
      onHide={onClose}
      className="dashboard-modal history-modal courier-history-modal"
      aria-labelledby="courier-history-title"
    >
      <Modal.Header closeButton closeLabel="Tutup detail pengantaran">
        <div>
          <Modal.Title id="courier-history-title" as="h2">
            Detail pengantaran
          </Modal.Title>
          <p>{row.code}</p>
        </div>
      </Modal.Header>
      <Modal.Body>
        <dl className="history-detail-summary">
          <div>
            <dt>Kategori</dt>
            <dd>{row.category === "document" ? "Dokumen" : "Barang"}</dd>
          </div>
          <div>
            <dt>Pengirim</dt>
            <dd>{row.sender?.name ?? "Tidak tersedia"}</dd>
          </div>
          <div>
            <dt>Penerima</dt>
            <dd>
              {row.recipient?.name ?? "Tidak tersedia"}
              {row.recipient?.alias ? ` (${row.recipient.alias})` : ""}
            </dd>
          </div>
          <div>
            <dt>Tujuan</dt>
            <dd>{row.destination_location?.name ?? "Tidak tersedia"}</dd>
          </div>
          <div>
            <dt>Mulai diantar</dt>
            <dd>{formatDateTime(row.delivering_at)}</dd>
          </div>
          <div>
            <dt>Diserahkan</dt>
            <dd>{formatDateTime(row.delivered_at)}</dd>
          </div>
          <div>
            <dt>Status penyerahan</dt>
            <dd>Selesai diserahkan oleh kurir</dd>
          </div>
          <div>
            <dt>Status shipment saat ini</dt>
            <dd>{getStatusDetails(row.shipment_status).label}</dd>
          </div>
        </dl>
        <p className="history-note">
          Penyerahan kurir dan konfirmasi penerimaan adalah dua tahap terpisah.
        </p>
        <h3>Isi kiriman</h3>
        {row.items?.length ? (
          <ul className="history-items">
            {row.items.map((item) => (
              <li key={item.id}>
                <strong>{item.name}</strong> · {item.quantity}
                {item.description && <p>{item.description}</p>}
              </li>
            ))}
          </ul>
        ) : (
          <p>Informasi item tidak tersedia.</p>
        )}
        <p>Catatan kiriman: {row.notes || "Tidak ada catatan"}</p>
        <h3>Bukti penyerahan</h3>
        <HistoryProof proof={row.delivery_proof} label={`penyerahan ${row.code}`} />
        {row.delivery_proof?.notes && <p>Catatan penyerahan: {row.delivery_proof.notes}</p>}
      </Modal.Body>
      <Modal.Footer>
        <button type="button" className="history-button" onClick={onClose}>
          Tutup
        </button>
      </Modal.Footer>
    </Modal>
  );
}
