import { useEffect, useState } from "react";
import Modal from "react-bootstrap/Modal";

import { getAdminUsers, getAdminLocations } from "../api/adminMasterApi";
import { getAdminShipments } from "../api/adminShipmentApi";
import { getAdminBoxes, runAdminBoxAction } from "../api/adminOperationsApi";

export default function AdminBoxActionModal({ box, action, onClose, onSaved }) {
  const [form, setForm] = useState({ name: box.name ?? "", destination_location_id: box.destination_location_id ?? "", driver_id: "", kenek_id: "", to_location_id: box.destination_location_id ?? "", target_box_id: "", courier_id: "", reason: "" });
  const [selectedShipments, setSelectedShipments] = useState([]);
  const [users, setUsers] = useState([]);
  const [locations, setLocations] = useState([]);
  const [candidateShipments, setCandidateShipments] = useState([]);
  const [targetBoxes, setTargetBoxes] = useState([]);
  const [optionsLoadedFor, setOptionsLoadedFor] = useState(null);
  const optionsKey = [action, box.id, box.location_id, box.driverTrip?.to_location_id ?? ""].join(":");
  const loadingOptions = optionsLoadedFor !== optionsKey;
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const labels = {
    update: "Edit box", lock: "Kunci box", unlock: "Buka kembali box", delete: "Hapus box",
    clear: "Kosongkan box", "add-shipments": "Masukkan shipment", "remove-shipments": "Keluarkan shipment",
    "assign-driver": "Tugaskan driver", "cancel-assignment": "Batalkan assignment",
    unload: "Keluarkan di tujuan", forward: "Teruskan shipment", entrust: "Titipkan ke kurir",
  };
  const needsShipments = ["add-shipments", "remove-shipments", "unload", "forward", "entrust"].includes(action);
  const activeShipments = (box.boxShipments ?? []).filter((item) => !item.removed_at);

  useEffect(() => {
    const controller = new AbortController();
    const requests = [];
    if (["update", "assign-driver"].includes(action)) {
      requests.push(getAdminLocations({ is_active: true, limit: 100 }, { signal: controller.signal }).then((data) => { if (!controller.signal.aborted) setLocations(data.rows ?? []); }));
    }
    if (["assign-driver", "entrust"].includes(action)) {
      requests.push(getAdminUsers({ is_active: true, has_role: action === "entrust" ? "courier" : "driver", limit: 100 }, { signal: controller.signal }).then((data) => { if (!controller.signal.aborted) setUsers(data.rows ?? []); }));
    }
    if (action === "add-shipments") {
      requests.push(getAdminShipments({ origin_location_id: box.location_id, status: "pending", limit: 100 }, { signal: controller.signal }).then((data) => { if (!controller.signal.aborted) setCandidateShipments(data.rows ?? []); }));
    }
    if (action === "forward" && box.driverTrip?.to_location_id) {
      requests.push(getAdminBoxes({ location_id: box.driverTrip.to_location_id, status: "open", limit: 100 }, { signal: controller.signal }).then((data) => { if (!controller.signal.aborted) setTargetBoxes(data.rows?.filter((item) => item.id !== box.id) ?? []); }));
    }
    Promise.all(requests)
      .catch((requestError) => { if (!controller.signal.aborted) setError(requestError.response?.data?.message ?? "Pilihan gagal dimuat. Tutup dan coba lagi."); })
      .finally(() => { if (!controller.signal.aborted) setOptionsLoadedFor(optionsKey); });
    return () => controller.abort();
  }, [action, box.id, box.location_id, box.driverTrip?.to_location_id, optionsKey]);

  function change(key, value) { setForm((old) => ({ ...old, [key]: value })); }
  function toggleShipment(id, checked) { setSelectedShipments((old) => checked ? [...old, id] : old.filter((item) => item !== id)); }

  async function submit(event) {
    event.preventDefault();
    setError("");
    setSaving(true);
    try {
      const payload = { reason: form.reason };
      if (action === "update") { payload.name = form.name.trim() || null; payload.destination_location_id = form.destination_location_id || null; }
      if (needsShipments) {
        if (!selectedShipments.length) throw new Error("Pilih minimal satu shipment.");
        payload.shipment_ids = selectedShipments;
      }
      if (action === "assign-driver") {
        payload.driver_id = form.driver_id; payload.kenek_id = form.kenek_id || null; payload.to_location_id = form.to_location_id;
      }
      if (action === "forward") payload.target_box_id = form.target_box_id;
      if (action === "entrust") payload.courier_id = form.courier_id;
      await runAdminBoxAction(box.id, action, payload);
      onSaved();
    } catch (requestError) {
      setError(requestError.response?.data?.message ?? requestError.message ?? "Tindakan gagal diproses.");
    } finally { setSaving(false); }
  }

  const candidates = action === "add-shipments"
    ? candidateShipments.filter((item) => !item.current_box_id)
    : activeShipments.map((item) => item.shipment).filter(Boolean);

  return <Modal show centered size="lg" onHide={saving ? undefined : onClose}>
    <form onSubmit={submit}>
      <Modal.Header closeButton={!saving}><Modal.Title>{labels[action] ?? "Aksi Box"}</Modal.Title></Modal.Header>
      <Modal.Body className="admin-operations__form">
        <p>Box <strong>{box.code}</strong> · Status {box.status}. Perubahan operasional divalidasi ulang oleh server.</p>
        {error && <div className="alert alert-danger" role="alert">{error}</div>}
        {action === "update" && <>
          <label>Nama box<input className="form-control" value={form.name} maxLength={120} onChange={(event) => change("name", event.target.value)} /></label>
          <label>Tujuan<select className="form-select" value={form.destination_location_id} onChange={(event) => change("destination_location_id", event.target.value)}><option value="">Tanpa tujuan</option>{locations.filter((item) => item.id !== box.location_id).map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
        </>}
        {action === "assign-driver" && <>
          <label>Driver<select required className="form-select" value={form.driver_id} onChange={(event) => change("driver_id", event.target.value)}><option value="">Pilih driver</option>{users.map((user) => <option key={user.id} value={user.id}>{user.name}</option>)}</select></label>
          <label>Kenek (opsional)<select className="form-select" value={form.kenek_id} onChange={(event) => change("kenek_id", event.target.value)}><option value="">Tanpa kenek</option>{users.filter((user) => user.id !== form.driver_id).map((user) => <option key={user.id} value={user.id}>{user.name}</option>)}</select></label>
          <label>Tujuan perjalanan<select required className="form-select" value={form.to_location_id} onChange={(event) => change("to_location_id", event.target.value)}><option value="">Pilih tujuan</option>{locations.filter((item) => item.id !== box.location_id).map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
        </>}
        {needsShipments && <fieldset className="admin-operations__shipment-list"><legend>Pilih shipment ({selectedShipments.length})</legend>
          {!candidates.length && <p className="text-muted">Tidak ada shipment tersedia untuk aksi ini.</p>}
          {candidates.map((shipment) => <label className="admin-operations__check" key={shipment.id}><input type="checkbox" checked={selectedShipments.includes(shipment.id)} onChange={(event) => toggleShipment(shipment.id, event.target.checked)} /><span>{shipment.code} · {shipment.status}</span></label>)}
        </fieldset>}
        {action === "forward" && <label>Box tujuan<select className="form-select" required value={form.target_box_id} onChange={(event) => change("target_box_id", event.target.value)}><option value="">Pilih box tujuan</option>{targetBoxes.map((item) => <option key={item.id} value={item.id}>{item.code} · {item.location?.name}</option>)}</select></label>}
        {action === "entrust" && <label>Kurir<select className="form-select" required value={form.courier_id} onChange={(event) => change("courier_id", event.target.value)}><option value="">Pilih kurir</option>{users.map((user) => <option key={user.id} value={user.id}>{user.name}</option>)}</select></label>}
        <label>Alasan tindakan admin<textarea className="form-control" rows={3} minLength={10} maxLength={1000} required value={form.reason} onChange={(event) => change("reason", event.target.value)} /></label>
      </Modal.Body>
      <Modal.Footer><button type="button" className="btn btn-outline-secondary" disabled={saving} onClick={onClose}>Batal</button><button type="submit" disabled={saving || loadingOptions} className={`btn ${["delete", "clear", "cancel-assignment"].includes(action) ? "btn-danger" : "btn-primary"}`}>{saving ? "Memproses..." : labels[action]}</button></Modal.Footer>
    </form>
  </Modal>;
}
