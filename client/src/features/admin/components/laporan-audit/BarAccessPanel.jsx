import "../../pages/AdminMasterPage.css";
import "../berita-acara/BaSettingsPanel.css";
import "./BarAccessPanel.css";

import { Plus, RefreshCw, UserRoundCog, UsersRound } from "lucide-react";
import { useEffect, useState } from "react";

import DeleteButton from "@/components/ui/action-button/DeleteButton";
import EditButton from "@/components/ui/action-button/EditButton";
import useToast from "@/components/ui/toast/useToast";
import { deleteBarItem, getBarRoles, getBarTypes } from "@/features/admin/api/barSettingsApi";
import AdminDataGrid from "@/features/admin/components/AdminDataGrid";

import BarRoleSettingsModal from "./BarRoleSettingsModal";

export default function BarAccessPanel() {
  const { showToast } = useToast();
  const [roles, setRoles] = useState([]);
  const [types, setTypes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refresh, setRefresh] = useState(0);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      setLoading(true);
      setError("");
      try {
        const [roleData, typeData] = await Promise.all([
          getBarRoles({ signal: controller.signal }), getBarTypes({ signal: controller.signal }),
        ]);
        if (!controller.signal.aborted) {
          setRoles(roleData);
          setTypes(typeData);
        }
      } catch (requestError) {
        if (!controller.signal.aborted)
          setError(requestError.response?.data?.message ?? "Pengaturan akses gagal dimuat.");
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
    showToast({ message: "Pengaturan role berhasil disimpan.", variant: "success" });
  }

  async function remove() {
    setSaving(true);
    setError("");
    try {
      await deleteBarItem("roles", deleting.id);
      setDeleting(null);
      setRefresh((value) => value + 1);
      showToast({ message: "Role berhasil dihapus.", variant: "success" });
    } catch (requestError) {
      setError(requestError.response?.data?.message ?? "Role gagal dihapus.");
      setDeleting(null);
    } finally {
      setSaving(false);
    }
  }

  const rows = roles.map((role) => ({
    ...role,
    sectionCount: types.flatMap((type) => type.typeSections ?? [])
      .filter((entry) => entry.response_role_id === role.id).length,
  }));
  const columns = [
    { field: "name", headerName: "Nama Role", minWidth: 200, flex: 1 },
    { field: "code", headerName: "Code", minWidth: 140 },
    { field: "sectionCount", headerName: "Section PIC", minWidth: 130 },
    { field: "user_count", headerName: "Anggota", minWidth: 110 },
    {
      headerName: "Aksi", minWidth: 170, sortable: false,
      cellRenderer: ({ data }) => data && (
        <div className="d-flex gap-2">
          <EditButton onClick={() => setEditing(data)} />
          <DeleteButton disabled={["auditor", "pic_auditor"].includes(data.code)}
            title={["auditor", "pic_auditor"].includes(data.code) ? "Role sistem tidak dapat dihapus" : "Hapus Role"}
            onClick={() => setDeleting(data)} />
        </div>
      ),
    },
  ];

  return (
    <section id="bar-settings-panel-access" role="tabpanel" aria-labelledby="bar-settings-tab-access"
      tabIndex={0} className="admin-master admin-master__panel ba-settings__panel">
      <div className="ba-settings__panel-heading">
        <div className="bar-access__heading">
          <span className="bar-access__icon"><UserRoundCog size={21} aria-hidden="true" /></span>
          <div>
            <h2>Role dan Akses</h2>
            <p>Atur section PIC, anggota per area, dan akses pantau dari setiap role.</p>
          </div>
        </div>
        <div className="ba-settings__header-actions">
          <button type="button" className="btn btn-outline-primary" title="Muat ulang"
            aria-label="Muat ulang" disabled={loading} onClick={() => setRefresh((value) => value + 1)}>
            <RefreshCw size={17} aria-hidden="true" />
          </button>
          <button type="button" className="btn btn-primary bar-access__action" disabled={loading || Boolean(error)}
            onClick={() => setEditing({})}><Plus size={17} aria-hidden="true" /> Tambah Role</button>
        </div>
      </div>
      <div className="admin-master__table-top">
        <span className="bar-access__count"><UsersRound size={15} aria-hidden="true" /> {roles.length} role</span>
      </div>
      {error && <div className="alert alert-danger" role="alert">{error}</div>}
      <AdminDataGrid rows={rows} columns={columns} isLoading={loading} />
      {editing && <BarRoleSettingsModal role={editing.id ? editing : null} roles={roles} types={types}
        onClose={() => setEditing(null)} onSaved={saved} />}
      {deleting && (
        <div className="bar-access__confirm" role="alert">
          <span>Hapus role <strong>{deleting.name}</strong>? Role yang masih digunakan tidak dapat dihapus.</span>
          <button type="button" className="btn btn-outline-secondary" disabled={saving} onClick={() => setDeleting(null)}>Batal</button>
          <button type="button" className="btn btn-danger" disabled={saving} onClick={remove}>Hapus Role</button>
        </div>
      )}
    </section>
  );
}
