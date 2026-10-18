import { useState } from "react";
import Modal from "react-bootstrap/Modal";

import { uploadAdminImages } from "../api/adminSupportApi";

export default function AdminImageUploadModal({ onClose, onSaved }) {
  const [files, setFiles] = useState([]);
  const [sourceType, setSourceType] = useState("shipment_item");
  const [reason, setReason] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function upload(event) {
    event.preventDefault();
    setSaving(true); setError("");
    try {
      const payload = new FormData();
      payload.append("source_type", sourceType);
      if (reason.trim()) payload.append("reason", reason.trim());
      files.forEach((file, index) => payload.append(`image_${index + 1}`, file));
      await uploadAdminImages(payload);
      onSaved();
    } catch (requestError) {
      setError(requestError.response?.data?.message ?? "Upload gambar gagal. Coba lagi.");
    } finally {
      setSaving(false);
    }
  }

  return <Modal show centered onHide={saving ? undefined : onClose}>
    <Modal.Header closeButton={!saving}><Modal.Title>Upload ke galeri</Modal.Title></Modal.Header>
    <form onSubmit={upload}>
      <Modal.Body className="admin-support__form">
        <p className="text-muted small">Gambar disimpan sebagai arsip belum terhubung. Untuk bukti koreksi, gunakan tindakan dari halaman Detail Delivery Proof.</p>
        {error && <p className="alert alert-danger" role="alert">{error}</p>}
        <label>Tujuan gambar<select className="form-select" value={sourceType} onChange={(event) => setSourceType(event.target.value)}><option value="shipment_item">Shipment item</option><option value="delivery_proof">Delivery proof</option><option value="executive_pickup_proof">Executive pickup proof</option></select></label>
        <label>Foto (maksimal 10 file, masing-masing 5 MB)<input type="file" className="form-control" accept="image/jpeg,image/png,image/webp" multiple required onChange={(event) => setFiles(Array.from(event.target.files ?? []))} /></label>
        <label>Catatan (opsional)<textarea className="form-control" rows={2} maxLength={1000} value={reason} onChange={(event) => setReason(event.target.value)} /></label>
      </Modal.Body>
      <Modal.Footer><button type="button" className="btn btn-outline-secondary" disabled={saving} onClick={onClose}>Batal</button><button type="submit" className="btn btn-primary" disabled={saving || files.length === 0 || files.length > 10}>{saving ? "Mengunggah..." : "Upload"}</button></Modal.Footer>
    </form>
  </Modal>;
}
