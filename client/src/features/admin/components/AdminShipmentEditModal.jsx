import { useState } from "react";
import Modal from "react-bootstrap/Modal";

import { updateAdminShipment } from "../api/adminShipmentApi";

export default function AdminShipmentEditModal({ shipment, onClose, onSaved }) {
  const [form, setForm] = useState({
    sender_name: shipment.sender_name ?? "", sender_phone: shipment.sender_phone ?? "",
    recipient_name: shipment.recipient_name ?? "", recipient_phone: shipment.recipient_phone ?? "",
    recipient_alias: shipment.recipient_alias ?? "", notes: shipment.notes ?? "", reason: "",
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const canChangeIdentity = shipment.status === "pending" && !shipment.current_box_id && !shipment.current_driver_trip_id;

  async function save(event) {
    event.preventDefault();
    setSaving(true); setError("");
    try {
      const payload = { sender_phone: form.sender_phone || null, recipient_phone: form.recipient_phone || null,
        recipient_alias: form.recipient_alias || null, notes: form.notes || null, reason: form.reason };
      if (canChangeIdentity) { payload.sender_name = form.sender_name; payload.recipient_name = form.recipient_name; }
      await updateAdminShipment(shipment.id, payload);
      onSaved();
    } catch (requestError) {
      setError(requestError.response?.data?.message ?? "Perubahan shipment gagal disimpan.");
    } finally { setSaving(false); }
  }

  return <Modal show centered onHide={saving ? undefined : onClose}>
    <form onSubmit={save}>
      <Modal.Header closeButton={!saving}><Modal.Title>Koreksi informasi shipment</Modal.Title></Modal.Header>
      <Modal.Body className="admin-shipment__form">
        <p className="text-muted small">Identitas pengirim dan penerima hanya bisa dikoreksi sebelum shipment masuk box/trip. Kode, lokasi, dan status tidak dapat diedit langsung.</p>
        {error && <div className="alert alert-danger" role="alert">{error}</div>}
        <label>Nama pengirim<input className="form-control" minLength={2} required={canChangeIdentity} disabled={!canChangeIdentity} value={form.sender_name} onChange={(event) => setForm((current) => ({ ...current, sender_name: event.target.value }))} /></label>
        <label>Telepon pengirim<input className="form-control" value={form.sender_phone} onChange={(event) => setForm((current) => ({ ...current, sender_phone: event.target.value }))} /></label>
        <label>Nama penerima<input className="form-control" minLength={2} required={canChangeIdentity} disabled={!canChangeIdentity} value={form.recipient_name} onChange={(event) => setForm((current) => ({ ...current, recipient_name: event.target.value }))} /></label>
        <label>Telepon penerima<input className="form-control" value={form.recipient_phone} onChange={(event) => setForm((current) => ({ ...current, recipient_phone: event.target.value }))} /></label>
        <label>Alias penerima<input className="form-control" value={form.recipient_alias} onChange={(event) => setForm((current) => ({ ...current, recipient_alias: event.target.value }))} /></label>
        <label>Catatan<textarea className="form-control" rows={3} value={form.notes} onChange={(event) => setForm((current) => ({ ...current, notes: event.target.value }))} /></label>
        <label>Alasan koreksi<textarea className="form-control" required minLength={10} maxLength={1000} rows={2} value={form.reason} onChange={(event) => setForm((current) => ({ ...current, reason: event.target.value }))} /></label>
      </Modal.Body>
      <Modal.Footer><button type="button" className="btn btn-outline-secondary" disabled={saving} onClick={onClose}>Batal</button><button className="btn btn-primary" disabled={saving} type="submit">{saving ? "Menyimpan..." : "Simpan koreksi"}</button></Modal.Footer>
    </form>
  </Modal>;
}
