import { useEffect, useState } from "react";
import Modal from "react-bootstrap/Modal";

import { getAdminUsers } from "../api/adminMasterApi";
import { arriveAdminTrip, createAdminCancellation, runAdminTripAction } from "../api/adminOperationsApi";

export default function AdminTripActionModal({ trip, action, onClose, onSaved }) {
  const [users, setUsers] = useState([]);
  const [driverId, setDriverId] = useState(trip.driver_id ?? "");
  const [kenekId, setKenekId] = useState(trip.kenek_id ?? "");
  const [shipments, setShipments] = useState([]);
  const [reason, setReason] = useState("");
  const [notes, setNotes] = useState("");
  const [file, setFile] = useState(null);
  const [saving, setSaving] = useState(false);
  const [loadedUsersFor, setLoadedUsersFor] = useState(null);
  const loadingUsers = action === "reassign" && loadedUsersFor !== action;
  const [error, setError] = useState("");

  const labels = { reassign: "Ganti kru", depart: "Berangkat", arrive: "Tandai tiba", "request-cancel": "Ajukan pembatalan pickup" };
  const candidates = (trip.boxShipments ?? []).filter((item) => !item.removed_at && item.shipment).map((item) => item.shipment);
  const needsShipments = ["depart", "arrive"].includes(action);

  useEffect(() => {
    if (action !== "reassign") return;
    const controller = new AbortController();
    getAdminUsers({ has_role: "driver", is_active: true, limit: 100 }, { signal: controller.signal })
      .then((data) => { if (!controller.signal.aborted) setUsers(data.rows ?? []); })
      .catch((requestError) => { if (!controller.signal.aborted) setError(requestError.response?.data?.message ?? "Daftar driver gagal dimuat."); })
      .finally(() => { if (!controller.signal.aborted) setLoadedUsersFor(action); });
    return () => controller.abort();
  }, [action]);

  async function submit(event) {
    event.preventDefault();
    setSaving(true); setError("");
    try {
      if (needsShipments && !shipments.length) throw new Error("Pilih minimal satu shipment.");
      if (action === "reassign") {
        await runAdminTripAction(trip.id, "reassign", { driver_id: driverId, kenek_id: kenekId || null, reason });
      } else if (action === "depart") {
        await runAdminTripAction(trip.id, "depart", { shipment_ids: shipments, reason });
      } else if (action === "arrive") {
        if (!file) throw new Error("Foto bukti kedatangan wajib dipilih.");
        const payload = new FormData();
        payload.append("proof", file);
        payload.append("shipment_ids", JSON.stringify(shipments));
        payload.append("notes", notes);
        payload.append("reason", reason);
        await arriveAdminTrip(trip.id, payload);
      } else if (action === "request-cancel") {
        await createAdminCancellation({ driver_trip_id: trip.id, reason });
      }
      onSaved();
    } catch (requestError) {
      setError(requestError.response?.data?.message ?? requestError.message ?? "Tindakan tidak berhasil.");
    } finally { setSaving(false); }
  }

  return <Modal show centered onHide={saving ? undefined : onClose}>
    <form onSubmit={submit}>
      <Modal.Header closeButton={!saving}><Modal.Title>{labels[action]}</Modal.Title></Modal.Header>
      <Modal.Body className="admin-operations__form">
        <p>Trip <strong>{trip.code}</strong> · Status {trip.status}. Backend akan menolak tindakan yang tidak sesuai kondisi perjalanan.</p>
        {error && <div className="alert alert-danger" role="alert">{error}</div>}
        {action === "reassign" && <>
          <label>Driver<select required className="form-select" disabled={loadingUsers} value={driverId} onChange={(event) => setDriverId(event.target.value)}><option value="">Pilih driver</option>{users.map((user) => <option key={user.id} value={user.id}>{user.name}</option>)}</select></label>
          <label>Kenek (opsional)<select className="form-select" value={kenekId} onChange={(event) => setKenekId(event.target.value)}><option value="">Tanpa kenek</option>{users.filter((user) => user.id !== driverId).map((user) => <option value={user.id} key={user.id}>{user.name}</option>)}</select></label>
        </>}
        {needsShipments && <fieldset className="admin-operations__shipment-list"><legend>Shipment yang diproses ({shipments.length})</legend>
          {!candidates.length && <p className="text-muted">Tidak ada shipment aktif untuk trip ini.</p>}
          {candidates.map((shipment) => <label key={shipment.id} className="admin-operations__check"><input type="checkbox" checked={shipments.includes(shipment.id)} onChange={(event) => setShipments((old) => event.target.checked ? [...old, shipment.id] : old.filter((id) => id !== shipment.id))} /><span>{shipment.code} · {shipment.status}</span></label>)}
        </fieldset>}
        {action === "arrive" && <><label>Foto bukti kedatangan<input className="form-control" accept="image/jpeg,image/png,image/webp" type="file" required onChange={(event) => setFile(event.target.files?.[0] ?? null)} /></label><label>Catatan kedatangan (opsional)<textarea className="form-control" rows={2} value={notes} onChange={(event) => setNotes(event.target.value)} /></label></>}
        <label>Alasan tindakan admin<textarea className="form-control" rows={3} required minLength={10} maxLength={1000} value={reason} onChange={(event) => setReason(event.target.value)} /></label>
      </Modal.Body>
      <Modal.Footer><button type="button" className="btn btn-outline-secondary" disabled={saving} onClick={onClose}>Batal</button><button type="submit" className="btn btn-primary" disabled={saving || loadingUsers}>{saving ? "Memproses..." : labels[action]}</button></Modal.Footer>
    </form>
  </Modal>;
}
