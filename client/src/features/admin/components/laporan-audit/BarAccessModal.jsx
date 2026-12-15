import { useEffect, useState } from "react";
import Modal from "react-bootstrap/Modal";

import MySearchSelectField from "@/components/ui/MySearchSelectField";
import { getAdminUsers } from "@/features/admin/api/adminMasterApi";
import {
  getBarRoleUsers,
  saveBarItem,
  saveBarRoleUsers,
  saveBarUserRoles,
} from "@/features/admin/api/barSettingsApi";

export default function BarAccessModal({ mode, item, roles, registeredUsers, onClose, onSaved }) {
  const [code, setCode] = useState(item?.code ?? "");
  const [name, setName] = useState(item?.name ?? "");
  const [selectedUser, setSelectedUser] = useState(
    item && mode === "userRoles"
      ? { value: item.id, label: `${item.name} (${item.employee_id ?? item.id})` }
      : null,
  );
  const [roleIds, setRoleIds] = useState(item?.roles?.map((role) => role.id) ?? []);
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [query, setQuery] = useState("");
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(mode === "roleUsers");
  const [loadFailed, setLoadFailed] = useState(false);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (mode !== "roleUsers") return undefined;
    let active = true;
    getBarRoleUsers(item.id)
      .then((data) => {
        if (active)
          setSelectedUsers(
            data.users.map((user) => ({
              value: user.id,
              label: `${user.name} (${user.employee_id ?? user.id})`,
            })),
          );
      })
      .catch((requestError) => {
        if (active) {
          setLoadFailed(true);
          setError(requestError.response?.data?.message ?? "User role gagal dimuat.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [item, mode]);

  useEffect(() => {
    if (mode === "role" || (mode === "userRoles" && item)) return undefined;
    const controller = new AbortController();
    const timeout = window.setTimeout(async () => {
      try {
        const data = await getAdminUsers(
          { q: query.trim(), is_active: true, limit: 100, sort_by: "name", sort_order: "ASC" },
          { signal: controller.signal },
        );
        if (!controller.signal.aborted) setUsers(data.rows ?? []);
      } catch (requestError) {
        if (!controller.signal.aborted)
          setError(requestError.response?.data?.message ?? "Daftar user gagal dimuat.");
      }
    }, 250);
    return () => {
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, [item, mode, query]);

  async function save(event) {
    event.preventDefault();
    setError("");
    if (mode === "userRoles" && (!selectedUser || roleIds.length === 0)) {
      setError("Pilih user dan setidaknya satu role.");
      return;
    }
    setSaving(true);
    try {
      if (mode === "role")
        await saveBarItem("roles", item?.id, { code: code.trim(), name: name.trim() });
      if (mode === "userRoles") await saveBarUserRoles(selectedUser.value, roleIds);
      if (mode === "roleUsers")
        await saveBarRoleUsers(
          item.id,
          selectedUsers.map((user) => user.value),
        );
      onSaved();
    } catch (requestError) {
      setError(requestError.response?.data?.message ?? "Pengaturan akses gagal disimpan.");
    } finally {
      setSaving(false);
    }
  }

  const options = users.map((user) => ({
    value: user.id,
    label: `${user.name} (${user.employee_id ?? user.id})`,
  }));
  const title =
    mode === "role"
      ? item
        ? "Edit Role"
        : "Tambah Role"
      : mode === "roleUsers"
        ? `User untuk ${item.name}`
        : item
          ? "Edit Role Pengguna"
          : "Daftarkan Pengguna";

  return (
    <Modal show centered scrollable backdrop="static" onHide={saving ? undefined : onClose}>
      <form onSubmit={save}>
        <Modal.Header closeButton={!saving}>
          <Modal.Title>{title}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {error && (
            <div className="alert alert-danger" role="alert">
              {error}
            </div>
          )}
          {mode === "role" && (
            <div className="d-flex flex-column gap-3">
              <div>
                <label htmlFor="bar-role-code" className="form-label">
                  Code
                </label>
                <input
                  id="bar-role-code"
                  className="form-control"
                  value={code}
                  onChange={(event) => setCode(event.target.value)}
                  required
                  maxLength={50}
                  placeholder="Contoh: pic_stock"
                />
              </div>
              <div>
                <label htmlFor="bar-role-name" className="form-label">
                  Nama Role
                </label>
                <input
                  id="bar-role-name"
                  className="form-control"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  required
                  maxLength={100}
                  placeholder="Contoh: PIC Stock"
                />
              </div>
            </div>
          )}
          {mode === "userRoles" && (
            <div className="d-flex flex-column gap-3">
              <MySearchSelectField
                label="Pengguna"
                placeholder="Cari nama atau NIK"
                options={options}
                value={selectedUser}
                onChange={setSelectedUser}
                onInputChange={(value, action) => {
                  if (action.action === "input-change") setQuery(value);
                }}
                filterOption={null}
                isDisabled={Boolean(item) || saving}
                isOptionDisabled={(option) =>
                  registeredUsers.some((user) => user.id === option.value)
                }
              />
              <fieldset>
                <legend className="fs-6 fw-semibold">Role</legend>
                {roles.map((role) => (
                  <label className="form-check" key={role.id}>
                    <input
                      className="form-check-input"
                      type="checkbox"
                      checked={roleIds.includes(role.id)}
                      onChange={() =>
                        setRoleIds((current) =>
                          current.includes(role.id)
                            ? current.filter((id) => id !== role.id)
                            : [...current, role.id],
                        )
                      }
                    />
                    <span className="form-check-label">{role.name}</span>
                  </label>
                ))}
              </fieldset>
            </div>
          )}
          {mode === "roleUsers" && (
            <>
              <MySearchSelectField
                label="Tambah pengguna"
                placeholder="Cari nama atau NIK"
                options={options}
                value={null}
                onChange={(user) => {
                  if (user && !selectedUsers.some((entry) => entry.value === user.value))
                    setSelectedUsers((current) => [...current, user]);
                }}
                onInputChange={(value, action) => {
                  if (action.action === "input-change") setQuery(value);
                }}
                filterOption={null}
                isDisabled={loading || saving}
                isOptionDisabled={(option) =>
                  selectedUsers.some((user) => user.value === option.value)
                }
              />
              <div className="mt-3">
                {loading
                  ? "Memuat pengguna..."
                  : selectedUsers.length === 0
                    ? "Belum ada pengguna."
                    : selectedUsers.map((user) => (
                        <div
                          key={user.value}
                          className="d-flex justify-content-between align-items-center gap-2 border-bottom py-2"
                        >
                          <span>{user.label}</span>
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-danger"
                            onClick={() =>
                              setSelectedUsers((current) =>
                                current.filter((entry) => entry.value !== user.value),
                              )
                            }
                          >
                            Hapus
                          </button>
                        </div>
                      ))}
              </div>
            </>
          )}
        </Modal.Body>
        <Modal.Footer>
          <button
            type="button"
            className="btn btn-outline-secondary"
            disabled={saving}
            onClick={onClose}
          >
            Batal
          </button>
          <button
            type="submit"
            className="btn btn-primary"
            disabled={saving || loading || loadFailed}
          >
            {saving ? "Menyimpan..." : "Simpan"}
          </button>
        </Modal.Footer>
      </form>
    </Modal>
  );
}
