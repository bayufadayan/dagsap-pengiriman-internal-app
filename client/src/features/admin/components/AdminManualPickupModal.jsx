import { useEffect, useState } from "react";
import Modal from "react-bootstrap/Modal";

import { getAdminLocations, getAdminUsers } from "../api/adminMasterApi";
import { createAdminManualPickup, getAdminBoxes } from "../api/adminOperationsApi";

export default function AdminManualPickupModal({ onClose, onSaved }) {
  const [drivers, setDrivers] = useState([]);
  const [locations, setLocations] = useState([]);
  const [boxes, setBoxes] = useState([]);
  const [form, setForm] = useState({ driver_id: "", box_id: "", to_location_id: "", reason: "" });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    Promise.all([
      getAdminUsers({ has_role: "driver", is_active: true, limit: 100 }, { signal: controller.signal }),
      getAdminLocations({ is_active: true, limit: 100 }, { signal: controller.signal }),
      getAdminBoxes({ limit: 100 }, { signal: controller.signal }),
    ]).then(([driverData, locationData, boxData]) => {
      if (controller.signal.aborted) return;
      setDrivers(driverData.rows ?? []);
      setLocations(locationData.rows ?? []);
      setBoxes((boxData.rows ?? []).filter((box) => ["open", "locked"].includes(box.status)));
    }).catch((requestError) => { if (!controller.signal.aborted) setError(requestError.response?.data?.message ?? "Pilihan gagal dimuat."); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, []);

  const selectedBox = boxes.find((box) => box.id === form.box_id);
  const destinations = locations.filter((location) => location.id !== selectedBox?.location_id);

  async function submit(event) {
    event.preventDefault(); setSaving(true); setError("");
    try { await createAdminManualPickup(form); onSaved(); }
    catch (requestError) { setError(requestError.response?.data?.message ?? "Pickup manual gagal dibuat."); }
    finally { setSaving(false); }
  }

  return <Modal show centered onHide={saving ? undefined : onClose}>
    <form onSubmit={submit}>
      <Modal.Header closeButton={!saving}><Modal.Title>Pickup Manual Admin</Modal.Title></Modal.Header>
      <Modal.Body className="admin-operations__form">
        <p>Admin menjalankan pickup atas nama driver yang dipilih. Box dan shipment akan diperiksa oleh workflow existing.</p>
        {error && <div className="alert alert-danger" role="alert">{error}</div>}
        <label>Driver<select required disabled={loading} className="form-select" value={form.driver_id} onChange={(event) => setForm((old) => ({ ...old, driver_id: event.target.value }))}><option value="">Pilih driver</option>{drivers.map((driver) => <option key={driver.id} value={driver.id}>{driver.name}</option>)}</select></label>
        <label>Box<select required disabled={loading} className="form-select" value={form.box_id} onChange={(event) => setForm((old) => ({ ...old, box_id: event.target.value, to_location_id: "" }))}><option value="">Pilih box</option>{boxes.map((box) => <option key={box.id} value={box.id}>{box.code} · {box.location?.name} ({box.status})</option>)}</select></label>
        <label>Tujuan<select required className="form-select" value={form.to_location_id} onChange={(event) => setForm((old) => ({ ...old, to_location_id: event.target.value }))}><option value="">Pilih tujuan</option>{destinations.map((location) => <option key={location.id} value={location.id}>{location.name}</option>)}</select></label>
        <label>Alasan tindakan admin<textarea className="form-control" required minLength={10} maxLength={1000} rows={3} value={form.reason} onChange={(event) => setForm((old) => ({ ...old, reason: event.target.value }))} /></label>
      </Modal.Body>
      <Modal.Footer><button type="button" className="btn btn-outline-secondary" disabled={saving} onClick={onClose}>Batal</button><button type="submit" className="btn btn-primary" disabled={saving || loading}>{saving ? "Memproses..." : "Buat pickup"}</button></Modal.Footer>
    </form>
  </Modal>;
}
