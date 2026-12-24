import "../../pages/AdminMasterPage.css";
import "./BaSettingsPanel.css";
import "./BaUserRolePanel.css";

import { Plus, RefreshCw, UserRoundCog, UsersRound } from "lucide-react";
import { useEffect, useState } from "react";
import Modal from "react-bootstrap/Modal";

import useToast from "@/components/ui/toast/useToast";
import {
  getBaUserRoles,
  replaceBaUserRoles,
} from "@/features/admin/api/berita-acara/adminBaUserRoleApi";
import AdminDataGrid from "@/features/admin/components/AdminDataGrid";

import BaPanelError from "./BaPanelError";
import BaUserRoleModal from "./BaUserRoleModal";

export default function BaUserRolePanel() {
  const { showToast } = useToast();
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refresh, setRefresh] = useState(0);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [deleteError, setDeleteError] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    async function loadRoles() {
      setLoading(true);
      setError("");
      try {
        const data = await getBaUserRoles({ signal: controller.signal });
        if (!controller.signal.aborted) setEntries(data);
      } catch (requestError) {
        if (!controller.signal.aborted) {
          setError(requestError.response?.data?.message ?? "Role pengguna gagal dimuat.");
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    loadRoles();
    return () => controller.abort();
  }, [refresh]);

  const grouped = new Map();
  for (const entry of entries) {
    if (!grouped.has(entry.user_id)) {
      grouped.set(entry.user_id, {
        userId: entry.user_id,
        name: entry.user?.name ?? entry.user_id,
        employeeId: entry.user?.employee_id ?? null,
        roles: [],
      });
    }
    grouped.get(entry.user_id).roles.push(entry.role);
  }
  const rows = [...grouped.values()];
  const columns = [
    {
      headerName: "No.",
      width: 80,
      minWidth: 80,
      sortable: false,
      filter: false,
      valueGetter: (params) => (params.node?.rowIndex == null ? "" : params.node.rowIndex + 1),
    },
    {
      field: "employeeId",
      headerName: "NIK",
      minWidth: 150,
      valueFormatter: (params) => params.value ?? "-",
    },
    { field: "name", headerName: "Nama Pengguna", minWidth: 220, flex: 1 },
    {
      headerName: "Role",
      minWidth: 210,
      valueGetter: (params) => params.data?.roles?.join(", ") ?? "",
      cellRenderer: (params) => (
        <div className="d-flex flex-wrap gap-1">
          {params.data?.roles?.map((role) => (
            <span className="badge text-bg-light border text-dark" key={role}>
              {role === "creator" ? "Creator" : "Verificator"}
            </span>
          ))}
        </div>
      ),
    },
    {
      headerName: "Aksi",
      minWidth: 180,
      sortable: false,
      cellRenderer: (params) =>
        params.data && (
          <div className="d-flex gap-2">
            <button
              type="button"
              className="btn btn-sm btn-outline-primary"
              onClick={() => setEditing(params.data)}
            >
              Edit
            </button>
            <button
              type="button"
              className="btn btn-sm btn-outline-danger"
              onClick={() => {
                setDeleteError("");
                setDeleting(params.data);
              }}
            >
              Hapus
            </button>
          </div>
        ),
    },
  ];

  async function handleDelete() {
    setIsDeleting(true);
    setDeleteError("");
    try {
      await replaceBaUserRoles(deleting.userId, [], deleting.roles);
      setDeleting(null);
      setRefresh((value) => value + 1);
      showToast({ message: "Role pengguna berhasil dihapus.", variant: "success" });
    } catch (requestError) {
      setDeleteError(requestError.response?.data?.message ?? "Role pengguna gagal dihapus.");
    } finally {
      setIsDeleting(false);
    }
  }

  function handleSaved() {
    setEditing(null);
    setRefresh((value) => value + 1);
    showToast({ message: "Role pengguna berhasil disimpan.", variant: "success" });
  }

  return (
    <section
      id="ba-settings-panel-role"
      className="admin-master__panel ba-settings__panel ba-user-role-panel"
      role="tabpanel"
      aria-labelledby="ba-settings-tab-role"
      tabIndex={0}
    >
      <div className="ba-settings__panel-heading">
        <div className="ba-user-role-panel__heading-info">
          <span className="ba-user-role-panel__icon">
            <UserRoundCog size={20} aria-hidden="true" />
          </span>
          <div>
            <h2>Role Pengguna</h2>
            <p>Atur akses creator dan verificator untuk Berita Acara.</p>
          </div>
        </div>
        <div className="ba-settings__header-actions">
          <button
            type="button"
            className="btn btn-outline-primary ba-settings__refresh"
            aria-label="Muat ulang"
            title="Muat ulang"
            disabled={loading}
            onClick={() => setRefresh((value) => value + 1)}
          >
            <RefreshCw size={17} aria-hidden="true" />
          </button>
          <button
            type="button"
            className="btn btn-primary ba-settings__add-button"
            disabled={loading || Boolean(error)}
            onClick={() => setEditing({})}
          >
            <Plus size={17} aria-hidden="true" />
            Daftarkan Pengguna
          </button>
        </div>
      </div>

      <div className="admin-master__table-top">
        <span className="badge rounded-pill text-bg-light border text-dark ba-settings__count mb-1">
          <span className="ba-settings__count-icon"><UsersRound size={13} aria-hidden="true" /></span>
          {loading ? "Memuat pengguna..." : `${rows.length} pengguna`}
        </span>
      </div>
      {error ? (
        <BaPanelError message={error} onRetry={() => setRefresh((value) => value + 1)} />
      ) : (
        <AdminDataGrid rows={rows} columns={columns} isLoading={loading}/>
      )}

      {editing && (
        <BaUserRoleModal
          entry={editing.userId ? editing : null}
          registeredUserIds={rows.map((item) => item.userId)}
          onClose={() => setEditing(null)}
          onSaved={handleSaved}
        />
      )}
      {deleting && (
        <Modal show centered onHide={isDeleting ? undefined : () => setDeleting(null)}>
          <Modal.Header closeButton={!isDeleting}>
            <Modal.Title>Hapus Role Pengguna</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            {deleteError && (
              <div className="alert alert-danger" role="alert">
                {deleteError}
              </div>
            )}
            Hapus semua role Berita Acara untuk <strong>{deleting.name}</strong>?
          </Modal.Body>
          <Modal.Footer>
            <button
              type="button"
              className="btn btn-outline-secondary"
              disabled={isDeleting}
              onClick={() => setDeleting(null)}
            >
              Batal
            </button>
            <button
              type="button"
              className="btn btn-danger"
              disabled={isDeleting}
              onClick={handleDelete}
            >
              {isDeleting ? "Menghapus..." : "Hapus"}
            </button>
          </Modal.Footer>
        </Modal>
      )}
    </section>
  );
}
