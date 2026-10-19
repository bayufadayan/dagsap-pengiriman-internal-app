import { useEffect, useState } from "react";
import Modal from "react-bootstrap/Modal";

import { createAdminUser, getAdminLocations, updateAdminUser } from "../api/adminMasterApi";

export default function AdminUserFormModal({ user, onClose, onSaved }) {
  const [form, setForm] = useState({
    employee_id: user?.employee_id ?? "",
    name: user?.name ?? "",
    email: user?.email ?? "",
    phone: user?.phone ?? "",
    position: user?.position ?? "",
    default_location_id: user?.default_location_id ?? "",
    is_active: user?.is_active ?? true,
    password: "",
    primary_role: "user",
  });
  const [locations, setLocations] = useState([]);
  const [loadingLocations, setLoadingLocations] = useState(true);
  const [locationError, setLocationError] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    getAdminLocations({ page: 1, limit: 100, is_active: true, sort_by: "name", sort_order: "ASC" }, { signal: controller.signal })
      .then((data) => { if (!controller.signal.aborted) setLocations(data.rows ?? []); })
      .catch((requestError) => { if (!controller.signal.aborted) setLocationError(requestError.response?.data?.message ?? "Daftar lokasi gagal dimuat."); })
      .finally(() => { if (!controller.signal.aborted) setLoadingLocations(false); });
    return () => controller.abort();
  }, []);

  function setField(name, value) {
    setForm((previous) => ({ ...previous, [name]: value }));
  }

  async function save(event) {
    event.preventDefault();
    setIsSaving(true);
    setError("");
    try {
      const payload = {
        employee_id: form.employee_id.trim(),
        name: form.name.trim(),
        email: form.email.trim() || null,
        phone: form.phone.trim() || null,
        position: form.position.trim() || null,
        default_location_id: form.default_location_id || null,
        is_active: form.is_active,
      };
      if (user) await updateAdminUser(user.id, payload);
      else await createAdminUser({ ...payload, password: form.password, primary_role: form.primary_role, roles: [form.primary_role] });
      onSaved();
    } catch (requestError) {
      setError(requestError.response?.data?.message ?? "User gagal disimpan.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <Modal show onHide={onClose} size="lg" centered backdrop="static">
      <form onSubmit={save}>
        <Modal.Header closeButton><Modal.Title>{user ? "Edit User" : "Tambah User"}</Modal.Title></Modal.Header>
        <Modal.Body>
          {error && <div className="alert alert-danger" role="alert">{error}</div>}
          {locationError && <p className="text-danger" role="alert">{locationError}</p>}
          <div className="row g-3">
            <div className="col-md-5">
              <label className="form-label" htmlFor="admin-user-id">NIK karyawan *</label>
              <input className="form-control" id="admin-user-id" required maxLength={50} value={form.employee_id} onChange={(event) => setField("employee_id", event.target.value)} />
            </div>
            <div className="col-md-7">
              <label className="form-label" htmlFor="admin-user-name">Nama lengkap *</label>
              <input className="form-control" id="admin-user-name" required minLength={3} maxLength={150} value={form.name} onChange={(event) => setField("name", event.target.value)} />
            </div>
            <div className="col-md-6">
              <label className="form-label" htmlFor="admin-user-email">Email</label>
              <input className="form-control" id="admin-user-email" type="email" value={form.email} onChange={(event) => setField("email", event.target.value)} />
            </div>
            <div className="col-md-6">
              <label className="form-label" htmlFor="admin-user-phone">Nomor telepon</label>
              <input className="form-control" id="admin-user-phone" maxLength={30} value={form.phone} onChange={(event) => setField("phone", event.target.value)} />
            </div>
            <div className="col-md-6">
              <label className="form-label" htmlFor="admin-user-position">Jabatan</label>
              <input className="form-control" id="admin-user-position" maxLength={100} value={form.position} onChange={(event) => setField("position", event.target.value)} />
            </div>
            <div className="col-md-6">
              <label className="form-label" htmlFor="admin-user-location">Lokasi default</label>
              <select id="admin-user-location" className="form-select" disabled={loadingLocations} value={form.default_location_id} onChange={(event) => setField("default_location_id", event.target.value)}>
                <option value="">Tanpa lokasi</option>
                {locations.map((location) => <option key={location.id} value={location.id}>{location.code} - {location.name}</option>)}
                {form.default_location_id && !locations.some((location) => location.id === form.default_location_id) && <option value={form.default_location_id}>Lokasi sebelumnya (nonaktif)</option>}
              </select>
            </div>
            {!user && <>
              <div className="col-md-6">
                <label className="form-label" htmlFor="admin-user-role">Role utama awal</label>
                <select id="admin-user-role" className="form-select" value={form.primary_role} onChange={(event) => setField("primary_role", event.target.value)}>
                  {['user', 'pic', 'driver', 'courier', 'super_admin'].map((role) => <option key={role} value={role}>{role}</option>)}
                </select>
              </div>
              <div className="col-md-6">
                <label className="form-label" htmlFor="admin-user-password">Password awal *</label>
                <input id="admin-user-password" className="form-control" type="password" autoComplete="new-password" required minLength={6} maxLength={100} value={form.password} onChange={(event) => setField("password", event.target.value)} />
              </div>
            </>}
            <div className="col-12">
              <label className="form-check-label d-flex align-items-center gap-2">
                <input className="form-check-input m-0" type="checkbox" checked={form.is_active} onChange={(event) => setField("is_active", event.target.checked)} /> Akun aktif
              </label>
            </div>
          </div>
        </Modal.Body>
        <Modal.Footer>
          <button type="button" className="btn btn-outline-secondary" disabled={isSaving} onClick={onClose}>Batal</button>
          <button type="submit" className="btn btn-primary" disabled={isSaving || loadingLocations || Boolean(locationError)}>{isSaving ? "Menyimpan..." : "Simpan user"}</button>
        </Modal.Footer>
      </form>
    </Modal>
  );
}
