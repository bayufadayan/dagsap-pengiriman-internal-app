import { useState } from "react";
import Modal from "react-bootstrap/Modal";

export default function AdminDeleteModal({ label, onDelete, onClose, onDeleted }) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function remove() {
    setSaving(true);
    setError("");
    try {
      await onDelete();
      onDeleted();
    } catch (requestError) {
      setError(requestError.response?.data?.message ?? 'Penghapusan gagal.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal show onHide={onClose} centered>
      <Modal.Header closeButton><Modal.Title>Hapus permanen?</Modal.Title></Modal.Header>
      <Modal.Body>
        <p>Hapus <strong>{label}</strong> secara permanen? Tindakan ini hanya akan berhasil jika belum ada relasi atau riwayat penting.</p>
        {error && <div className="alert alert-danger" role="alert">{error} Gunakan Nonaktifkan bila data sudah memiliki riwayat.</div>}
      </Modal.Body>
      <Modal.Footer>
        <button type="button" className="btn btn-outline-secondary" disabled={saving} onClick={onClose}>Batal</button>
        <button type="button" className="btn btn-danger" disabled={saving} onClick={remove}>{saving ? 'Menghapus...' : 'Ya, hapus permanen'}</button>
      </Modal.Footer>
    </Modal>
  );
}
