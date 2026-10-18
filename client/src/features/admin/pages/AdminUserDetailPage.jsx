import "./AdminMasterPage.css";

import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

import PageHeader from "@/components/shared/page-header/PageHeader";

import { deleteAdminUser, getAdminUser, updateAdminUser } from "../api/adminMasterApi";
import AdminDeleteModal from "../components/AdminDeleteModal";
import AdminRelatedSection from "../components/AdminRelatedSection";
import AdminUserFormModal from "../components/AdminUserFormModal";
import AdminUserRolesModal from "../components/AdminUserRolesModal";

export default function AdminUserDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [editing, setEditing] = useState(false);
  const [editingRoles, setEditingRoles] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [retry, setRetry] = useState(0);
  const [relation, setRelation] = useState("created_shipments");
  const relations = [
    ["created_shipments", "Kiriman dibuat"], ["sent_shipments", "Sebagai pengirim"],
    ["received_shipments", "Sebagai penerima"], ["driver_trips", "Trip Driver"],
    ["helper_trips", "Trip Kenek"], ["box_actions", "Aksi Box"],
    ["tracking", "Tracking"], ["delivery_proofs", "Bukti pengiriman"],
  ];

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError("");
    getAdminUser(id, { signal: controller.signal })
      .then((data) => { if (!controller.signal.aborted) setUser(data); })
      .catch((requestError) => { if (!controller.signal.aborted) setError(requestError.response?.data?.message ?? "User gagal dimuat."); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [id, retry]);

  async function toggleActive() {
    setSaving(true);
    setActionError("");
    try {
      await updateAdminUser(id, { is_active: !user.is_active });
      setRetry((value) => value + 1);
    } catch (requestError) {
      setActionError(requestError.response?.data?.message ?? "Status user gagal diubah.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="admin-master">
      <PageHeader title={user?.name ?? "Detail User"} description="Identitas, role, riwayat, dan data terkait pengguna." breadcrumbs={[{ label: "User", to: "/admin/users" }, { label: "Detail User" }]} />
      {loading && <section className="admin-master__panel" role="status">Memuat detail user...</section>}
      {error && !loading && <section className="admin-master__panel" role="alert">{error} <button type="button" className="btn btn-outline-primary btn-sm" onClick={() => setRetry((value) => value + 1)}>Coba lagi</button></section>}
      {!loading && !error && user && <>
        <section className="admin-master__panel">
          <div className="admin-master__table-top">
            <h2>Profil User</h2>
            <div className="d-flex flex-wrap gap-2">
              <button className="btn btn-outline-primary btn-sm" type="button" onClick={() => setEditing(true)}>Edit</button>
              <button className="btn btn-outline-primary btn-sm" type="button" onClick={() => setEditingRoles(true)}>Kelola Role</button>
              <button className="btn btn-outline-secondary btn-sm" type="button" disabled={saving} onClick={toggleActive}>{user.is_active ? "Nonaktifkan" : "Aktifkan"}</button>
              <button className="btn btn-outline-danger btn-sm" type="button" onClick={() => setDeleting(true)}>Hapus</button>
            </div>
          </div>
          {actionError && <p className="alert alert-danger" role="alert">{actionError}</p>}
          <dl className="admin-master__detail-grid">
            {[
              ["NIK", user.employee_id], ["Nama", user.name], ["Email", user.email || "-"],
              ["Telepon", user.phone || "-"], ["Jabatan", user.position || "-"],
              ["Status", user.is_active ? "Aktif" : "Nonaktif"], ["Role utama", user.role],
              ["Semua role", [...new Set([user.role, ...(user.userRoles ?? []).map((item) => item.role)])].join(", ")],
              ["Akses Driver", user.driver_access?.join(", ") || "-"],
            ].map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
            <div><dt>Lokasi default</dt><dd>{user.defaultLocation ? <Link to={`/admin/locations/${user.defaultLocation.id}`}>{user.defaultLocation.name}</Link> : "-"}</dd></div>
          </dl>
        </section>
        <div className="admin-master__tabs" role="group" aria-label="Data terkait user">
          {relations.map(([key, label]) => <button key={key} type="button" aria-pressed={relation === key} className={`btn btn-sm ${relation === key ? "btn-primary" : "btn-outline-secondary"}`} onClick={() => setRelation(key)}>{label}</button>)}
        </div>
        <AdminRelatedSection key={relation} kind="user" id={id} relation={relation} label={relations.find(([key]) => key === relation)?.[1] ?? "Data terkait"} />
      </>}
      {editing && user && <AdminUserFormModal user={user} onClose={() => setEditing(false)} onSaved={() => { setEditing(false); setRetry((value) => value + 1); }} />}
      {editingRoles && user && <AdminUserRolesModal user={user} onClose={() => setEditingRoles(false)} onSaved={() => { setEditingRoles(false); setRetry((value) => value + 1); }} />}
      {deleting && user && <AdminDeleteModal label={user.name} onDelete={() => deleteAdminUser(id)} onClose={() => setDeleting(false)} onDeleted={() => navigate("/admin/users", { replace: true })} />}
    </div>
  );
}
