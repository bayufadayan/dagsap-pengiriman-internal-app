import { useEffect, useState } from "react";
import Modal from "react-bootstrap/Modal";

import { getAdminLocations } from "../api/adminMasterApi";
import { createAdminBox } from "../api/adminOperationsApi";

export default function AdminBoxCreateModal({ onClose, onSaved }) {
  const [locations, setLocations] = useState([]);
  const [form, setForm] = useState({ origin_location_id: "", destination_location_id: "", name: "", reason: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    getAdminLocations({ is_active: true, limit: 100 }, { signal: controller.signal })
      .then((data) => { if (!controller.signal.aborted) setLocations(data.rows ?? []); })
      .catch((requestError) => { if (!controller.signal.aborted) setError(requestError.response?.data?.message ?? "Daftar lokasi gagal dimuat."); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, []);

  async function submit(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      await createAdminBox({ origin_location_id: form.origin_location_id, destination_location_id: form.destination_location_id || null, name: form.name.trim() || null, reason: form.reason });
      onSaved();
    } catch (requestError) {
      setError(requestError.response?.data?.message ?? "Box gagal dibuat.");
    } finally { setSaving(false); }
  }

  return <Modal show centered onHide={saving ? undefined : onClose}>
    <form onSubmit={submit}>
      <Modal.Header closeButton={!saving}><Modal.Title>Buat Box Manual</Modal.Title></Modal.Header>
      <Modal.Body className="admin-operations__form">
        <p className="text-muted small">Box manual hanya untuk lokasi ber-mode standard. Lokasi admin sendiri tidak membatasi pilihan.</p>
        {error && <div className="alert alert-danger" role="alert">{error}</div>}
        <label>Lokasi asal<select className="form-select" required disabled={loading} value={form.origin_location_id} onChange={(event) => setForm((old) => ({ ...old, origin_location_id: event.target.value }))}><option value="">Pilih lokasi standard</option>{locations.filter((item) => item.operation_mode === "standard").map((item) => <option value={item.id} key={item.id}>{item.code} - {item.name}</option>)}</select></label>
        <label>Lokasi tujuan<select className="form-select" value={form.destination_location_id} onChange={(event) => setForm((old) => ({ ...old, destination_location_id: event.target.value }))}><option value="">Belum ditentukan</option>{locations.filter((item) => item.id !== form.origin_location_id).map((item) => <option value={item.id} key={item.id}>{item.code} - {item.name}</option>)}</select></label>
        <label>Nama box (opsional)<input className="form-control" maxLength={120} value={form.name} onChange={(event) => setForm((old) => ({ ...old, name: event.target.value }))} /></label>
        <label>Alasan tindakan admin<textarea className="form-control" required minLength={10} maxLength={1000} rows={3} value={form.reason} onChange={(event) => setForm((old) => ({ ...old, reason: event.target.value }))} /></label>
      </Modal.Body>
      <Modal.Footer><button type="button" className="btn btn-outline-secondary" disabled={saving} onClick={onClose}>Batal</button><button type="submit" disabled={saving || loading} className="btn btn-primary">{saving ? "Membuat..." : "Buat box"}</button></Modal.Footer>
    </form>
  </Modal>;
}
