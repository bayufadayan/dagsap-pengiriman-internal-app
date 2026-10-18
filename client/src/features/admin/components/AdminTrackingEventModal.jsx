import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Modal from "react-bootstrap/Modal";

import { annotateAdminTracking, getAdminTrackingEvent } from "../api/adminShipmentApi";

export default function AdminTrackingEventModal({ id, onClose }) {
  const [record, setRecord] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [reason, setReason] = useState("");
  const [saving, setSaving] = useState(false);
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true); setError("");
    getAdminTrackingEvent(id, { signal: controller.signal })
      .then((data) => { if (!controller.signal.aborted) setRecord(data); })
      .catch((requestError) => { if (!controller.signal.aborted) setError(requestError.response?.data?.message ?? "Event tracking gagal dimuat."); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [id, retry]);

  async function addAnnotation(event) {
    event.preventDefault();
    setSaving(true); setActionError("");
    try {
      await annotateAdminTracking(id, reason);
      setReason(""); setRetry((current) => current + 1);
    } catch (requestError) {
      setActionError(requestError.response?.data?.message ?? "Catatan koreksi gagal disimpan.");
    } finally { setSaving(false); }
  }

  const tracking = record?.event;
  return <Modal show size="lg" centered scrollable onHide={saving ? undefined : onClose}>
    <Modal.Header closeButton={!saving}><Modal.Title>Detail tracking #{id}</Modal.Title></Modal.Header>
    <Modal.Body className="admin-shipment__form">
      {loading && <p role="status">Memuat detail event...</p>}
      {error && !loading && <div className="alert alert-danger" role="alert">{error} <button type="button" className="btn btn-sm btn-outline-danger" onClick={() => setRetry((current) => current + 1)}>Coba lagi</button></div>}
      {tracking && !loading && <>
        <dl className="admin-master__detail-grid">
          <div><dt>Judul</dt><dd>{tracking.title || tracking.event_type}</dd></div>
          <div><dt>Event</dt><dd>{tracking.event_type}</dd></div>
          <div><dt>Status shipment</dt><dd>{tracking.shipment_status || "-"}</dd></div>
          <div><dt>Waktu</dt><dd>{new Date(tracking.created_at).toLocaleString("id-ID")}</dd></div>
          <div><dt>Aktor</dt><dd>{tracking.actor?.name ?? "Sistem"}</dd></div>
          <div><dt>Lokasi</dt><dd>{tracking.location?.name ?? "-"}</dd></div>
          <div><dt>Box</dt><dd>{tracking.box?.code ?? "-"}</dd></div>
          <div><dt>Trip</dt><dd>{tracking.driverTrip?.code ?? "-"}</dd></div>
          <div><dt>Shipment</dt><dd>{tracking.shipment ? <Link to={`/admin/shipments/${tracking.shipment.id}`} onClick={onClose}>{tracking.shipment.code}</Link> : "-"}</dd></div>
          <div><dt>Dari / ke lokasi</dt><dd>{tracking.fromLocation?.name ?? "-"} / {tracking.toLocation?.name ?? "-"}</dd></div>
        </dl>
        {tracking.description && <p>{tracking.description}</p>}
        <h3 className="admin-shipment__subheading">Catatan koreksi</h3>
        <p className="text-muted small">Event asli bersifat read-only. Catatan admin disimpan terpisah dan tidak mengubah status shipment.</p>
        {!record.annotations?.length ? <p className="admin-master__empty">Belum ada catatan koreksi.</p> : <div className="admin-shipment__events">{record.annotations.map((annotation) => <div className="admin-shipment__event" key={annotation.id}><strong>{annotation.actor?.name ?? "Admin"}</strong><small>{new Date(annotation.created_at).toLocaleString("id-ID")}</small><p>{annotation.reason}</p></div>)}</div>}
        <form className="admin-shipment__form" onSubmit={addAnnotation}>
          {actionError && <p className="alert alert-danger" role="alert">{actionError}</p>}
          <label>Tambahkan catatan koreksi<textarea className="form-control" required minLength={10} maxLength={1000} rows={3} value={reason} onChange={(event) => setReason(event.target.value)} /></label>
          <button type="submit" className="btn btn-primary align-self-start" disabled={saving}>{saving ? "Menyimpan..." : "Simpan catatan"}</button>
        </form>
      </>}
    </Modal.Body>
    <Modal.Footer><button type="button" className="btn btn-outline-secondary" disabled={saving} onClick={onClose}>Tutup</button></Modal.Footer>
  </Modal>;
}
