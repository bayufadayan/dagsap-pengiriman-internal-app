import { useState } from "react";
import Modal from "react-bootstrap/Modal";

import { updateAdminUserRoles } from "../api/adminMasterApi";

export default function AdminUserRolesModal({ user, onClose, onSaved }) {
  const roles = ['user', 'pic', 'driver', 'courier', 'super_admin'];
  const [selected, setSelected] = useState(() => [...new Set([user.role, ...(user.userRoles ?? []).map((item) => item.role)])]);
  const [primaryRole, setPrimaryRole] = useState(user.role);
  const [executiveAccess, setExecutiveAccess] = useState(user.driver_access?.includes('executive_driver') ?? false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  function toggleRole(role, checked) {
    if (!checked && role === primaryRole) return;
    setSelected((previous) => checked ? [...previous, role] : previous.filter((item) => item !== role));
    if (!checked && role === 'driver') setExecutiveAccess(false);
  }

  async function save(event) {
    event.preventDefault();
    if (selected.length === 0 || !selected.includes(primaryRole)) {
      setError('Role utama wajib menjadi bagian dari role yang dimiliki.');
      return;
    }
    setSaving(true);
    setError("");
    try {
      await updateAdminUserRoles(user.id, {
        primary_role: primaryRole,
        roles: [...new Set(selected)],
        driver_access: executiveAccess ? 'executive_driver' : null,
      });
      onSaved();
    } catch (requestError) {
      setError(requestError.response?.data?.message ?? 'Role gagal diperbarui.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal show onHide={onClose} centered backdrop="static">
      <form onSubmit={save}>
        <Modal.Header closeButton><Modal.Title>Kelola Role User</Modal.Title></Modal.Header>
        <Modal.Body>
          <p>Atur role untuk <strong>{user.name}</strong>. Role utama harus selalu ada di dalam daftar role.</p>
          {error && <div className="alert alert-danger" role="alert">{error}</div>}
          <fieldset className="admin-master__roles">
            <legend>Role yang dimiliki</legend>
            {roles.map((role) => <label key={role} className="form-check-label d-flex align-items-center gap-2">
              <input className="form-check-input m-0" type="checkbox" checked={selected.includes(role)} disabled={role === primaryRole} onChange={(event) => toggleRole(role, event.target.checked)} /> {role}
            </label>)}
          </fieldset>
          <label className="form-label mt-3" htmlFor="admin-primary-role">Role utama</label>
          <select id="admin-primary-role" className="form-select" value={primaryRole} onChange={(event) => setPrimaryRole(event.target.value)}>
            {selected.map((role) => <option key={role} value={role}>{role}</option>)}
          </select>
          {selected.includes('driver') && <label className="form-check-label d-flex align-items-center gap-2 mt-3">
            <input type="checkbox" className="form-check-input m-0" checked={executiveAccess} onChange={(event) => setExecutiveAccess(event.target.checked)} /> Akses Executive Driver
          </label>}
        </Modal.Body>
        <Modal.Footer>
          <button className="btn btn-outline-secondary" type="button" disabled={saving} onClick={onClose}>Batal</button>
          <button className="btn btn-primary" type="submit" disabled={saving}>{saving ? 'Menyimpan...' : 'Simpan role'}</button>
        </Modal.Footer>
      </form>
    </Modal>
  );
}
