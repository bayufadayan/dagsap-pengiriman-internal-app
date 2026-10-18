import { useState } from "react";
import Modal from "react-bootstrap/Modal";

import { correctAdminProof, reviewAdminProof, uploadAdminImages } from "../api/adminSupportApi";

export default function AdminProofActionModal({ proof, action, onClose, onSaved }) {
  const [reason, setReason] = useState("");
  const [notes, setNotes] = useState("");
  const [file, setFile] = useState(null);
  const [uploadedImageId, setUploadedImageId] = useState(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const isCorrection = action === "correct";

  async function save(event) {
    event.preventDefault();
    setSaving(true); setError("");
    try {
      if (isCorrection) {
        let imageId = uploadedImageId;
        if (!imageId) {
          const payload = new FormData();
          payload.append("source_type", "delivery_proof");
          payload.append("image", file);
          const images = await uploadAdminImages(payload);
          imageId = images.image?.image_management_id;
          if (!imageId) throw new Error("Upload tidak mengembalikan ID gambar");
          setUploadedImageId(imageId);
        }
        await correctAdminProof(proof.id, { image_management_id: imageId, reason: reason.trim(), notes: notes.trim() || null });
      } else {
        await reviewAdminProof(proof.id, { decision: action, reason: reason.trim() });
      }
      onSaved();
    } catch (requestError) {
      setError(requestError.response?.data?.message ?? requestError.message ?? "Tindakan bukti gagal disimpan. Coba lagi.");
    } finally { setSaving(false); }
  }

  return <Modal show centered onHide={saving ? undefined : onClose}>
    <Modal.Header closeButton={!saving}><Modal.Title>{isCorrection ? "Koreksi bukti" : action === "approved" ? "Setujui bukti" : "Tandai bukti bermasalah"}</Modal.Title></Modal.Header>
    <form onSubmit={save}>
      <Modal.Body className="admin-support__form">
        <p className="text-muted small">Bukti #{proof.id} tidak akan ditimpa. Pemeriksaan ini tidak otomatis mengubah status shipment.</p>
        {error && <p className="alert alert-danger" role="alert">{error}</p>}
        {isCorrection && <>
          <label>Foto pengganti (JPG, PNG, WEBP; maksimal 5 MB)<input className="form-control" type="file" required={!uploadedImageId} accept="image/jpeg,image/png,image/webp" onChange={(event) => { setFile(event.target.files?.[0] ?? null); setUploadedImageId(null); }} /></label>
          <label>Catatan pengganti<textarea className="form-control" maxLength={1000} rows={2} value={notes} onChange={(event) => setNotes(event.target.value)} /></label>
          {uploadedImageId && <p className="alert alert-info">Foto berhasil diunggah (ID {uploadedImageId}). Jika koreksi gagal, foto ini dapat digunakan ulang saat mencoba lagi.</p>}
        </>}
        <label>Alasan (minimal 10 karakter)<textarea className="form-control" required minLength={10} maxLength={1000} rows={3} value={reason} onChange={(event) => setReason(event.target.value)} /></label>
      </Modal.Body>
      <Modal.Footer><button type="button" className="btn btn-outline-secondary" disabled={saving} onClick={onClose}>Batal</button><button type="submit" className="btn btn-primary" disabled={saving || reason.trim().length < 10 || (isCorrection && !file && !uploadedImageId)}>{saving ? "Menyimpan..." : "Simpan tindakan"}</button></Modal.Footer>
    </form>
  </Modal>;
}
