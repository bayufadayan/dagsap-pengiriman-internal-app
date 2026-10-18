import { useState } from "react";
import Modal from "react-bootstrap/Modal";

import { uploadDeliveryProofImage } from "@/features/uploads/api/uploadApi";

import { runAdminShipmentAction } from "../api/adminShipmentApi";

export default function AdminShipmentActionModal({ shipment, action, onClose, onSaved }) {
  const [reason, setReason] = useState("");
  const [notes, setNotes] = useState("");
  const [file, setFile] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const isForce = action === "force-confirm";
  const label = action === "cancel" ? "Batalkan" : isForce ? "Konfirmasi manual" : "Konfirmasi diterima";

  async function submit(event) {
    event.preventDefault();
    setError(""); setSaving(true);
    try {
      const payload = { reason };
      if (isForce) {
        if (!file) throw new Error("Foto bukti wajib diunggah untuk konfirmasi manual.");
        const uploaded = await uploadDeliveryProofImage(file);
        payload.image_management_id = uploaded.image_management_id;
        payload.notes = notes || null;
      }
      await runAdminShipmentAction(shipment.id, action, payload);
      onSaved();
    } catch (requestError) {
      setError(requestError.response?.data?.message ?? requestError.message ?? "Tindakan tidak dapat diproses.");
    } finally { setSaving(false); }
  }

  return <Modal show centered onHide={saving ? undefined : onClose}>
    <form onSubmit={submit}>
      <Modal.Header closeButton={!saving}><Modal.Title>{label}</Modal.Title></Modal.Header>
      <Modal.Body className="admin-shipment__form">
        <p>Shipment <strong>{shipment.code}</strong>. Sistem akan memvalidasi kondisi shipment, box, kurir, dan trip sebelum tindakan diproses.</p>
        {error && <div className="alert alert-danger" role="alert">{error}</div>}
        {isForce && <><label>Foto bukti penerimaan<input type="file" accept="image/*" className="form-control" required onChange={(event) => setFile(event.target.files?.[0] ?? null)} /></label><label>Catatan bukti<textarea className="form-control" rows={2} value={notes} onChange={(event) => setNotes(event.target.value)} /></label></>}
        <label>Alasan tindakan admin<textarea className="form-control" minLength={10} maxLength={1000} rows={3} required value={reason} onChange={(event) => setReason(event.target.value)} /></label>
      </Modal.Body>
      <Modal.Footer><button className="btn btn-outline-secondary" type="button" disabled={saving} onClick={onClose}>Batal</button><button className={`btn ${action === "cancel" ? "btn-danger" : "btn-primary"}`} type="submit" disabled={saving}>{saving ? "Memproses..." : `Ya, ${label.toLowerCase()}`}</button></Modal.Footer>
    </form>
  </Modal>;
}
