import "../../pages/AdminMasterPage.css";
import "../berita-acara/BaSettingsPanel.css";

import { useEffect, useState } from "react";
import Modal from "react-bootstrap/Modal";

import useToast from "@/components/ui/toast/useToast";
import {
  deleteBarItem,
  getBarRoles,
  getBarUserRoles,
  saveBarUserRoles,
} from "@/features/admin/api/barSettingsApi";
import AdminDataGrid from "@/features/admin/components/AdminDataGrid";

import BarAccessModal from "./BarAccessModal";

export default function BarAccessPanel() {
  const { showToast } = useToast();
  const [view, setView] = useState("roles");
  const [roles, setRoles] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refresh, setRefresh] = useState(0);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [deleteError, setDeleteError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      setLoading(true);
      setError("");
      try {
        const [roleData, userData] = await Promise.all([
          getBarRoles({ signal: controller.signal }),
          getBarUserRoles({ signal: controller.signal }),
        ]);
        if (!controller.signal.aborted) {
          setRoles(roleData);
          setUsers(userData);
        }
      } catch (requestError) {
        if (!controller.signal.aborted)
          setError(requestError.response?.data?.message ?? "Data akses gagal dimuat.");
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    load();
    return () => controller.abort();
  }, [refresh]);

  function saved() {
    setEditing(null);
    setRefresh((value) => value + 1);
    showToast({ message: "Pengaturan akses berhasil disimpan.", variant: "success" });
  }

  async function remove() {
    setSaving(true);
    setDeleteError("");
    try {
      if (view === "roles") await deleteBarItem("roles", deleting.id);
      else await saveBarUserRoles(deleting.id, []);
      setDeleting(null);
      setRefresh((value) => value + 1);
      showToast({ message: "Data berhasil dihapus.", variant: "success" });
    } catch (requestError) {
      setDeleteError(requestError.response?.data?.message ?? "Data gagal dihapus.");
    } finally {
      setSaving(false);
    }
  }

  const columns =
    view === "roles"
      ? [
          { field: "code", headerName: "Code", minWidth: 160 },
          { field: "name", headerName: "Nama Role", minWidth: 200 },
          { field: "user_count", headerName: "Jumlah User", minWidth: 140 },
          {
            headerName: "Aksi",
            minWidth: 260,
            sortable: false,
            cellRenderer: ({ data }) =>
              data && (
                <div className="d-flex gap-2">
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-primary"
                    onClick={() => setEditing({ mode: "role", item: data })}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-primary"
                    onClick={() => setEditing({ mode: "roleUsers", item: data })}
                  >
                    User
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-danger"
                    onClick={() => {
                      setDeleteError("");
                      setDeleting(data);
                    }}
                  >
                    Hapus
                  </button>
                </div>
              ),
          },
        ]
      : [
          { field: "employee_id", headerName: "NIK", minWidth: 150 },
          { field: "name", headerName: "Nama User", minWidth: 200 },
          {
            headerName: "Role",
            minWidth: 220,
            valueGetter: ({ data }) => data?.roles?.map((role) => role.name).join(", ") ?? "",
          },
          {
            headerName: "Aksi",
            minWidth: 180,
            sortable: false,
            cellRenderer: ({ data }) =>
              data && (
                <div className="d-flex gap-2">
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-primary"
                    onClick={() => setEditing({ mode: "userRoles", item: data })}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-danger"
                    onClick={() => {
                      setDeleteError("");
                      setDeleting(data);
                    }}
                  >
                    Hapus
                  </button>
                </div>
              ),
          },
        ];

  return (
    <section id="bar-settings-panel-access" role="tabpanel" aria-labelledby="bar-settings-tab-access" tabIndex={0} className="admin-master admin-master__panel ba-settings__panel">
      <div className="ba-settings__panel-heading">
        <div>
          <h2>Kelola Akses Laporan Audit</h2>
          <p>Atur role dan pengguna aplikasi laporan audit.</p>
        </div>
        <button
          type="button"
          className="btn btn-primary"
          disabled={loading || Boolean(error)}
          onClick={() => setEditing({ mode: view === "roles" ? "role" : "userRoles", item: null })}
        >
          {view === "roles" ? "Tambah Role" : "Daftarkan Pengguna"}
        </button>
      </div>
      <div className="ba-settings__filters">
        <label htmlFor="bar-access-view">Tampilkan berdasarkan
          <select id="bar-access-view" className="form-select" value={view} onChange={(event) => setView(event.target.value)}>
            <option value="roles">Role</option>
            <option value="users">User</option>
          </select>
        </label>
      </div>
      <div className="admin-master__table-top">
        <span>{view === "roles" ? `${roles.length} role` : `${users.length} pengguna`}</span>
        <button
          type="button"
          className="btn btn-sm btn-outline-primary"
          disabled={loading}
          onClick={() => setRefresh((value) => value + 1)}
        >
          Muat ulang
        </button>
      </div>
      {error ? (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      ) : (
        <AdminDataGrid
          key={view}
          rows={view === "roles" ? roles : users}
          columns={columns}
          isLoading={loading}
        />
      )}
      {editing && (
        <BarAccessModal
          mode={editing.mode}
          item={editing.item}
          roles={roles}
          registeredUsers={users}
          onClose={() => setEditing(null)}
          onSaved={saved}
        />
      )}
      {deleting && (
        <Modal show centered onHide={saving ? undefined : () => setDeleting(null)}>
          <Modal.Header closeButton={!saving}>
            <Modal.Title>Hapus {view === "roles" ? "Role" : "Akses Pengguna"}</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            {deleteError && (
              <div className="alert alert-danger" role="alert">
                {deleteError}
              </div>
            )}
            Hapus {view === "roles" ? "role" : "semua role pengguna"}{" "}
            <strong>{deleting.name}</strong>?
          </Modal.Body>
          <Modal.Footer>
            <button
              type="button"
              className="btn btn-outline-secondary"
              disabled={saving}
              onClick={() => setDeleting(null)}
            >
              Batal
            </button>
            <button type="button" className="btn btn-danger" disabled={saving} onClick={remove}>
              {saving ? "Menghapus..." : "Hapus"}
            </button>
          </Modal.Footer>
        </Modal>
      )}
    </section>
  );
}
