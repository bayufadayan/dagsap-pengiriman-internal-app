import "./DriverExecutiveModal.css";

import { ArrowLeft, ClipboardCheck, Crown, Info, PackageCheck } from "lucide-react";
import { useState } from "react";
import { Modal } from "react-bootstrap";

import DriverExecutivePhotoField from "./DriverExecutivePhotoField";

export default function DriverExecutiveDeliverModal({ onClose, trip = null }) {
  const [stage, setStage] = useState("form");
  const [photo, setPhoto] = useState(null);
  const [notes, setNotes] = useState("");
  const hasTrip = Boolean(trip?.id);

  function handleReview(event) {
    event.preventDefault();
    setStage("review");
  }

  return (
    <Modal show onHide={onClose} centered size="lg" scrollable backdrop="static" className="driver-executive-modal">
      <Modal.Header closeButton>
        <div className="driver-executive-modal__heading">
          <span className="driver-executive-modal__heading-icon"><PackageCheck size={21} /></span>
          <div>
            <span className="driver-executive-modal__eyebrow"><Crown size={13} /> Executive Delivery</span>
            <Modal.Title as="h2">Serahkan Kiriman</Modal.Title>
            <small>{stage === "review" ? "Tinjau bukti penyerahan" : "Foto penerimaan & catatan"}</small>
          </div>
        </div>
      </Modal.Header>
      <Modal.Body>
        {!hasTrip && (
          <div className="driver-executive-modal__notice mb-3" role="status"><Info size={17} /> Daftar pengiriman Executive aktif akan ditampilkan pada TASK 12. Belum ada trip yang dipilih.</div>
        )}
        <div className="driver-executive-modal__panel">
          <div className="driver-executive-modal__section-title"><PackageCheck size={17} /> Pengiriman yang diserahkan</div>
          <dl className="driver-executive-modal__review mb-0">
            <div><dt>Trip Executive</dt><dd>{trip?.code ?? "Belum dipilih"}</dd></div>
            <div><dt>Kode shipment</dt><dd>{trip?.shipment?.code ?? "Belum tersedia"}</dd></div>
            <div><dt>Tujuan</dt><dd>{trip?.destination_location?.name ?? "Belum tersedia"}</dd></div>
          </dl>
        </div>
        {stage === "form" ? (
          <form id="driver-executive-deliver-form" onSubmit={handleReview}>
            <div className="driver-executive-modal__panel">
              <div className="driver-executive-modal__section-title">Bukti penyerahan</div>
              <DriverExecutivePhotoField photo={photo} onChange={setPhoto} label="Foto bukti penyerahan" />
              <label className="form-label fw-semibold mt-3" htmlFor="executive-deliver-notes">Catatan (opsional)</label>
              <textarea id="executive-deliver-notes" className="form-control" rows={3} maxLength={1000} value={notes} onChange={(event) => setNotes(event.target.value)} placeholder="Catatan saat menyerahkan kiriman..." />
            </div>
          </form>
        ) : (
          <div className="driver-executive-modal__panel">
            <div className="driver-executive-modal__section-title"><ClipboardCheck size={17} /> Tinjau bukti penyerahan</div>
            <dl className="driver-executive-modal__review mb-0">
              <div><dt>Foto bukti</dt><dd>{photo?.name ?? "Belum dipilih"}</dd></div>
              {notes && <div><dt>Catatan</dt><dd>{notes}</dd></div>}
            </dl>
          </div>
        )}
      </Modal.Body>
      <Modal.Footer>
        {stage === "review" ? <button type="button" className="btn btn-outline-secondary me-auto" onClick={() => setStage("form")}><ArrowLeft size={16} /> Kembali edit</button> : <button type="button" className="btn btn-outline-secondary me-auto" onClick={onClose}>Batal</button>}
        {stage === "form" ? <button type="submit" form="driver-executive-deliver-form" className="btn driver-executive-modal__primary" disabled={!photo}>Tinjau penyerahan</button> : <button type="button" className="btn driver-executive-modal__primary" disabled title="Akan diaktifkan pada TASK 12">Konfirmasi penyerahan</button>}
      </Modal.Footer>
    </Modal>
  );
}
