import { useState } from "react";
import Modal from "react-bootstrap/Modal";

import { correctAdminSequence } from "../api/adminSupportApi";

export default function AdminSequenceCorrectionModal({ sequence, onClose, onSaved }) {
  const [value, setValue] = useState(String(Math.max(Number(sequence.last_number), Number(sequence.highest_issued_number ?? 0)) + 1));
  const [reason, setReason] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function submit(event) {
    event.preventDefault();
    setSaving(true); setError("");
    try {
      await correctAdminSequence(sequence.id, { last_number: Number(value), reason: reason.trim() });
      onSaved();
    } catch (requestError) {
      setError(requestError.response?.data?.message ?? "Counter gagal diperbarui. Muat ulang dan coba lagi.");
    } finally { setSaving(false); }
  }

  const minValue = Math.max(Number(sequence.last_number), Number(sequence.highest_issued_number ?? 0)) + 1;
  return <Modal show centered onHide={saving ? undefined : onClose}>
    <Modal.Header closeButton={!saving}><Modal.Title>Naikkan counter</Modal.Title></Modal.Header>
    <form onSubmit={submit}>
      <Modal.Body className="admin-support__form">
        <p className="text-muted small">Perubahan ini tidak dapat diturunkan lagi. Nomor berikutnya akan memakai counter baru + 1.</p>
        {error && <p className="alert alert-danger" role="alert">{error}</p>}
        <label>Counter saat ini<input className="form-control" value={sequence.last_number} readOnly /></label>
        <label>Nomor tertinggi sudah digunakan<input className="form-control" value={sequence.highest_issued_number ?? "Tidak dapat diperiksa"} readOnly /></label>
        <label>Counter baru<input className="form-control" type="number" required min={minValue} max={2147483647} step={1} value={value} onChange={(event) => setValue(event.target.value)} /></label>
        <label>Alasan perubahan (minimal 10 karakter)<textarea className="form-control" required rows={3} minLength={10} maxLength={1000} value={reason} onChange={(event) => setReason(event.target.value)} /></label>
      </Modal.Body>
      <Modal.Footer><button type="button" className="btn btn-outline-secondary" disabled={saving} onClick={onClose}>Batal</button><button type="submit" className="btn btn-primary" disabled={saving || Number(value) < minValue || reason.trim().length < 10}>{saving ? "Menyimpan..." : "Simpan counter"}</button></Modal.Footer>
    </form>
  </Modal>;
}
