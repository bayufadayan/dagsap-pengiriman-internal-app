import "./BaUserRoleModal.css";

import { UserRoundCog } from "lucide-react";
import { useEffect, useState } from "react";
import Modal from "react-bootstrap/Modal";

import MySearchSelectField from "@/components/ui/MySearchSelectField";
import { getAdminUsers } from "@/features/admin/api/adminMasterApi";
import { replaceBaUserRoles } from "@/features/admin/api/berita-acara/adminBaUserRoleApi";

export default function BaUserRoleModal({ entry, registeredUserIds, onClose, onSaved }) {
  const [selectedUser, setSelectedUser] = useState(
    entry
      ? { value: entry.userId, label: `${entry.name} (${entry.employeeId ?? entry.userId})` }
      : null,
  );
  const [roles, setRoles] = useState(entry?.roles ?? []);
  const [query, setQuery] = useState("");
  const [users, setUsers] = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [lookupError, setLookupError] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (entry) return undefined;

    const controller = new AbortController();
    const timeout = window.setTimeout(async () => {
      setLoadingUsers(true);
      setLookupError("");
      try {
        const data = await getAdminUsers(
          { q: query.trim(), is_active: true, limit: 100, sort_by: "name", sort_order: "ASC" },
          { signal: controller.signal },
        );
        if (!controller.signal.aborted) setUsers(data.rows ?? []);
      } catch (requestError) {
        if (!controller.signal.aborted) {
          setLookupError(requestError.response?.data?.message ?? "Daftar pengguna gagal dimuat.");
        }
      } finally {
        if (!controller.signal.aborted) setLoadingUsers(false);
      }
    }, 250);

    return () => {
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, [entry, query]);

  function toggleRole(role) {
    setRoles((current) =>
      current.includes(role) ? current.filter((item) => item !== role) : [...current, role],
    );
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (!selectedUser) {
      setError("Pilih pengguna terlebih dahulu.");
      return;
    }
    if (roles.length === 0) {
      setError("Pilih setidaknya satu role.");
      return;
    }

    setSaving(true);
    setError("");
    try {
      await replaceBaUserRoles(selectedUser.value, roles, entry?.roles ?? []);
      onSaved();
    } catch (requestError) {
      setError(requestError.response?.data?.message ?? "Role pengguna gagal disimpan.");
    } finally {
      setSaving(false);
    }
  }

  const options = users.map((user) => ({
    value: user.id,
    label: `${user.name} (${user.employee_id ?? user.id})`,
  }));

  return (
    <Modal show centered backdrop="static" onHide={saving ? undefined : onClose}>
      <form onSubmit={handleSubmit}>
        <Modal.Header closeButton={!saving}>
          <Modal.Title className="ba-user-role-modal__title">
            <UserRoundCog size={22} aria-hidden="true" />
            {entry ? "Edit Role Pengguna" : "Daftarkan Pengguna"}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {error && (
            <div className="alert alert-danger" role="alert">
              {error}
            </div>
          )}
          {lookupError && (
            <div className="alert alert-danger" role="alert">
              {lookupError}
            </div>
          )}
          <div className="d-flex flex-column gap-3">
            <MySearchSelectField
              label="Pengguna"
              placeholder="Cari nama atau NIK pengguna"
              options={options}
              value={selectedUser}
              onChange={setSelectedUser}
              onInputChange={(value, action) => {
                if (action.action === "input-change") setQuery(value);
              }}
              filterOption={null}
              isLoading={loadingUsers}
              isDisabled={Boolean(entry) || saving}
              isOptionDisabled={(option) => registeredUserIds.includes(option.value)}
              noOptionsText={loadingUsers ? "Memuat pengguna..." : "Pengguna tidak ditemukan."}
            />

            <fieldset>
              <legend className="fs-6 fw-semibold">Role</legend>
              <div className="ba-user-role-modal__roles">
                {["creator", "verificator"].map((role) => (
                  <label className="form-check ba-user-role-modal__role" key={role}>
                    <input
                      type="checkbox"
                      className="form-check-input mt-0"
                      checked={roles.includes(role)}
                      disabled={saving}
                      onChange={() => toggleRole(role)}
                    />
                    <span>{role === "creator" ? "Creator" : "Verificator"}</span>
                  </label>
                ))}
              </div>
            </fieldset>
          </div>
        </Modal.Body>
        <Modal.Footer>
          <button
            type="button"
            className="btn btn-outline-secondary"
            onClick={onClose}
            disabled={saving}
          >
            Batal
          </button>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? "Menyimpan..." : "Simpan"}
          </button>
        </Modal.Footer>
      </form>
    </Modal>
  );
}
