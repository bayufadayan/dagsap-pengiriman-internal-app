import "../DashboardModal.css";
import "./DriverExecutiveModal.css";

import { ArrowLeft, ClipboardCheck, Info, PackageCheck } from "lucide-react";
import { useState } from "react";
import { Modal } from "react-bootstrap";

import { executiveDeliver } from "../../api/driverExecutiveApi";
import DriverExecutivePhotoField from "./DriverExecutivePhotoField";

export default function DriverExecutiveDeliverModal({ onClose, trip = null, onSuccess }) {
  const [stage, setStage] = useState("form");
  const [photo, setPhoto] = useState(null);
  const [notes, setNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const hasTrip = Boolean(trip?.id);

  async function handleSubmit() {
    if (!hasTrip || !photo || isSubmitting) return;
    try {
      setIsSubmitting(true);
      setSubmitError("");
      const result = await executiveDeliver(trip.id, photo, notes);
      onSuccess(result);
    } catch (error) {
      setSubmitError(error.response?.data?.message ?? error.message ?? "Penyerahan Executive gagal diproses.");
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleReview(event) {
    event.preventDefault();
    setStage("review");
  }

  return (
    <Modal
      show
      onHide={isSubmitting ? undefined : onClose}
      centered
      size="lg"
      scrollable
      backdrop="static"
      keyboard={!isSubmitting}
      className="dashboard-modal driver-executive-modal"
      aria-labelledby="driver-executive-deliver-title"
    >
      <Modal.Header closeButton={!isSubmitting} closeLabel="Tutup penyerahan Executive">
        <div className="driver-executive-modal__heading">
          <span className="driver-executive-modal__heading-icon" aria-hidden="true"><PackageCheck size={21} /></span>
          <div>
            <span className="driver-executive-modal__context">Penyerahan Executive</span>
            <Modal.Title id="driver-executive-deliver-title" as="h2">Serahkan Kiriman</Modal.Title>
            <small>{stage === "review" ? "Tinjau bukti penyerahan" : "Foto penerimaan & catatan"}</small>
          </div>
        </div>
      </Modal.Header>
      <Modal.Body>
        {!hasTrip && (
          <div className="driver-executive-modal__notice mb-3" role="status"><Info size={17} /> Belum ada trip Executive dari pickup yang tercatat pada browser ini. Silakan lakukan pickup terlebih dahulu.</div>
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
      {submitError && <div className="alert alert-danger mx-3 mb-0" role="alert">{submitError}</div>}
      <Modal.Footer>
        {stage === "review" ? <button type="button" className="btn btn-outline-secondary me-auto" disabled={isSubmitting} onClick={() => setStage("form")}><ArrowLeft size={16} /> Kembali edit</button> : <button type="button" className="btn btn-outline-secondary me-auto" onClick={onClose} disabled={isSubmitting}>Batal</button>}
        {stage === "form" ? <button type="submit" form="driver-executive-deliver-form" className="btn driver-executive-modal__primary" disabled={!photo || !hasTrip}>Tinjau penyerahan</button> : <button type="button" className="btn driver-executive-modal__primary" disabled={!hasTrip || isSubmitting} onClick={handleSubmit}>{isSubmitting ? "Memproses penyerahan..." : "Konfirmasi penyerahan"}</button>}
      </Modal.Footer>
    </Modal>
  );
}
