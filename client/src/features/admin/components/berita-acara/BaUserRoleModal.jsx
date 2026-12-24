import "./BaUserRoleModal.css";

import { FilePlus2, ShieldCheck, UserRound, UserRoundCog } from "lucide-react";
import { useEffect, useState } from "react";
import Modal from "react-bootstrap/Modal";

import MySearchSelectField from "@/components/ui/MySearchSelectField";
import { getAdminUsers } from "@/features/admin/api/adminMasterApi";
import { replaceBaUserRoles } from "@/features/admin/api/berita-acara/adminBaUserRoleApi";

const roleOptions = [
  { value: "creator", label: "Creator", Icon: FilePlus2 },
  { value: "verificator", label: "Verificator", Icon: ShieldCheck },
];

export default function BaUserRoleModal({ entry, registeredUserIds, onClose, onSaved }) {
  const [selectedUser, setSelectedUser] = useState(
    entry
      ? {
          value: entry.userId,
          label: `${entry.name} (${entry.employeeId ?? entry.userId})`,
          name: entry.name,
          identifier: entry.employeeId ? `NIK ${entry.employeeId}` : `ID ${entry.userId}`,
        }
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
    name: user.name,
    identifier: user.employee_id ? `NIK ${user.employee_id}` : `ID ${user.id}`,
  }));

  return (
    <Modal
      show
      centered
      backdrop="static"
      dialogClassName="ba-user-role-modal__dialog"
      onHide={saving ? undefined : onClose}
    >
      <form onSubmit={handleSubmit}>
        <Modal.Header closeButton={!saving}>
          <Modal.Title className="ba-user-role-modal__title">
            <UserRoundCog size={22} aria-hidden="true" />
            {entry ? "Edit Role Pengguna" : "Daftarkan Pengguna"}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body className="ba-user-role-modal__body">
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
          <div className="ba-user-role-modal__fields">
            {entry ? (
              <div className="my-field">
                <span className="my-field__label">Pengguna</span>
                <div className="ba-user-role-modal__user-summary">
                  <UserRound size={18} aria-hidden="true" />
                  <div className="ba-user-role-modal__user-identity">
                    <strong>{entry.name}</strong>
                    <span>{entry.employeeId ? `NIK ${entry.employeeId}` : `ID ${entry.userId}`}</span>
                  </div>
                </div>
              </div>
            ) : (
              <MySearchSelectField
                label="Pengguna"
                placeholder="Cari nama atau NIK pengguna"
                className="ba-user-role-modal__user-field"
                options={options}
                value={selectedUser}
                onChange={(user) => {
                  setSelectedUser(user);
                  if (!user) setQuery("");
                }}
                onInputChange={(value, action) => {
                  if (action.action === "input-change") setQuery(value);
                  else setQuery("");
                }}
                formatOptionLabel={(option, { context }) =>
                  context === "menu" ? (
                    <span className="ba-user-role-modal__user-option">
                      <strong>{option.name ?? option.label}</strong>
                      <small>{option.identifier}</small>
                    </span>
                  ) : (
                    option.label
                  )
                }
                filterOption={null}
                isLoading={loadingUsers}
                isDisabled={saving}
                isOptionDisabled={(option) => registeredUserIds.includes(option.value)}
                noOptionsText={loadingUsers ? "Memuat pengguna..." : "Pengguna tidak ditemukan."}
              />
            )}

            <fieldset className="ba-user-role-modal__role-fieldset">
              <legend className="ba-user-role-modal__section-title">Role</legend>
              <div className="ba-user-role-modal__roles">
                {roleOptions.map(({ value, label, Icon }) => {
                  const isSelected = roles.includes(value);
                  return (
                    <label
                      className={[
                        "ba-user-role-modal__role",
                        isSelected && "ba-user-role-modal__role--selected",
                        saving && "ba-user-role-modal__role--disabled",
                      ]
                        .filter(Boolean)
                        .join(" ")}
                      key={value}
                    >
                      <input
                        type="checkbox"
                        className="ba-user-role-modal__checkbox"
                        checked={isSelected}
                        disabled={saving}
                        onChange={() => toggleRole(value)}
                      />
                      <Icon className="ba-user-role-modal__role-icon" size={21} strokeWidth={1.8} aria-hidden="true" />
                      <span className="ba-user-role-modal__role-label">{label}</span>
                    </label>
                  );
                })}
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
