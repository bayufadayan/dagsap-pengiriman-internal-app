import "./AdminMasterPage.css";

import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import PageHeader from "@/components/shared/page-header/PageHeader";

import { deleteAdminLocation, getAdminLocation, updateAdminLocation } from "../api/adminMasterApi";
import AdminDeleteModal from "../components/AdminDeleteModal";
import AdminLocationFormModal from "../components/AdminLocationFormModal";
import AdminRelatedSection from "../components/AdminRelatedSection";

export default function AdminLocationDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [location, setLocation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [editing, setEditing] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [relation, setRelation] = useState("users");
  const [retry, setRetry] = useState(0);
  const relations = [
    ["users", "User / PIC"], ["boxes", "Box"],
    ["origin_shipments", "Kiriman asal"], ["destination_shipments", "Kiriman tujuan"],
    ["current_shipments", "Kiriman saat ini"], ["outgoing_trips", "Trip berangkat"], ["incoming_trips", "Trip masuk"],
  ];

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError("");
    getAdminLocation(id, { signal: controller.signal })
      .then((data) => { if (!controller.signal.aborted) setLocation(data); })
      .catch((requestError) => { if (!controller.signal.aborted) setError(requestError.response?.data?.message ?? "Lokasi gagal dimuat."); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [id, retry]);

  async function toggleActive() {
    setSaving(true);
    setActionError("");
    try {
      await updateAdminLocation(id, { is_active: !location.is_active });
      setRetry((value) => value + 1);
    } catch (requestError) {
      setActionError(requestError.response?.data?.message ?? "Status gagal diubah.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="admin-master">
      <PageHeader title={location?.name ?? "Detail Lokasi"} description="Informasi dan relasi operasional lokasi di seluruh SPID." breadcrumbs={[{ label: "Lokasi", to: "/admin/locations" }, { label: "Detail Lokasi" }]} />
      {loading && <section className="admin-master__panel" role="status">Memuat detail lokasi...</section>}
      {error && !loading && <section className="admin-master__panel" role="alert">{error} <button type="button" className="btn btn-outline-primary btn-sm" onClick={() => setRetry((value) => value + 1)}>Coba lagi</button></section>}
      {!loading && !error && location && <>
        <section className="admin-master__panel">
          <div className="admin-master__table-top">
            <h2>Informasi Lokasi</h2>
            <div className="d-flex flex-wrap gap-2">
              <button type="button" className="btn btn-outline-primary btn-sm" onClick={() => setEditing(true)}>Edit</button>
              <button type="button" className="btn btn-outline-secondary btn-sm" disabled={saving} onClick={toggleActive}>{location.is_active ? "Nonaktifkan" : "Aktifkan"}</button>
              <button type="button" className="btn btn-outline-danger btn-sm" onClick={() => setDeleting(true)}>Hapus</button>
            </div>
          </div>
          {actionError && <p className="alert alert-danger" role="alert">{actionError}</p>}
          <dl className="admin-master__detail-grid">
            {[
              ["Kode", location.code], ["Nama", location.name], ["Tipe", location.type],
              ["Akses", location.access_type], ["Mode", location.operation_mode],
              ["Pickup", location.pickup_method], ["Alamat", location.address || "-"],
              ["Telepon", location.phone || "-"], ["Status", location.is_active ? "Aktif" : "Nonaktif"],
            ].map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
          </dl>
        </section>
        <div className="admin-master__tabs" role="group" aria-label="Data terkait lokasi">
          {relations.map(([key, label]) => <button key={key} type="button" aria-pressed={relation === key} className={`btn btn-sm ${relation === key ? "btn-primary" : "btn-outline-secondary"}`} onClick={() => setRelation(key)}>{label}</button>)}
        </div>
        <AdminRelatedSection key={relation} kind="location" id={id} relation={relation} label={relations.find(([key]) => key === relation)?.[1] ?? "Data terkait"} />
      </>}
      {editing && location && <AdminLocationFormModal location={location} onClose={() => setEditing(false)} onSaved={() => { setEditing(false); setRetry((value) => value + 1); }} />}
      {deleting && location && <AdminDeleteModal label={location.name} onDelete={() => deleteAdminLocation(id)} onClose={() => setDeleting(false)} onDeleted={() => navigate("/admin/locations", { replace: true })} />}
    </div>
  );
}
