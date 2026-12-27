import "./AdminMasterPage.css";

import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";

import PageHeader from "@/components/shared/page-header/PageHeader";

import { getAdminLocations,getAdminLocationSummary } from "../api/adminMasterApi";
import AdminLocationFormModal from "../components/AdminLocationFormModal";
import AdminMasterTable from "../components/AdminMasterTable";

export default function AdminLocationsPage() {
  const [query, setQuery] = useState("");
  const [type, setType] = useState("");
  const [status, setStatus] = useState("");
  const [filters, setFilters] = useState({});
  const [refresh, setRefresh] = useState(0);
  const [editing, setEditing] = useState(false);
  const [summary, setSummary] = useState(null);
  const [summaryError, setSummaryError] = useState("");
  const loadData = useCallback((params, options) => getAdminLocations(params, options), []);

  useEffect(() => {
    const controller = new AbortController();
    getAdminLocationSummary({ signal: controller.signal })
      .then((data) => {
        if (controller.signal.aborted) return;
        setSummary(data);
        setSummaryError("");
      })
      .catch((error) => { if (!controller.signal.aborted) setSummaryError(error.response?.data?.message ?? "Statistik gagal dimuat."); });
    return () => controller.abort();
  }, [refresh]);

  const columns = [
    { field: "code", headerName: "Kode", minWidth: 115 },
    { field: "name", headerName: "Nama lokasi", minWidth: 200 },
    { field: "type", headerName: "Tipe", minWidth: 115 },
    { field: "access_type", headerName: "Jenis akses", minWidth: 135, sortable: false },
    { field: "operation_mode", headerName: "Mode", minWidth: 140 },
    { field: "pickup_method", headerName: "Pickup", minWidth: 180 },
    { field: "is_active", headerName: "Status", minWidth: 115, valueFormatter: (params) => params.value ? "Aktif" : "Nonaktif" },
    { headerName: "Detail", minWidth: 120, maxWidth: 125, sortable: false, cellRenderer: (params) => params.data ? <Link to={`/admin/locations/${params.data.id}`} className="btn btn-sm btn-outline-primary">Lihat</Link> : null },
  ];

  function search(event) {
    event.preventDefault();
    setFilters({ ...(query.trim() && { q: query.trim() }), ...(type && { type }), ...(status && { is_active: status }) });
  }

  function reset() {
    setQuery("");
    setType("");
    setStatus("");
    setFilters({});
  }

  return (
    <div className="admin-master admin-master--fill">
      <PageHeader title="Manajemen Lokasi" description="Kelola seluruh lokasi SPID, konfigurasi operasional, dan data terkait." breadcrumbs={[{ label: "Dashboard", to: "/admin/dashboard" }, { label: "Lokasi" }]} action={<button type="button" className="btn btn-primary" onClick={() => setEditing(true)}>Tambah Lokasi</button>} />
      {summaryError && <p className="text-danger" role="alert">{summaryError}</p>}
      {summary && <div className="admin-master__metrics" aria-label="Statistik lokasi">
        <div><strong>{summary.total}</strong><span>Semua lokasi</span></div>
        <div><strong>{summary.active}</strong><span>Aktif</span></div>
        <div><strong>{summary.by_type?.office ?? 0}</strong><span>Office</span></div>
        <div><strong>{summary.by_type?.factory ?? 0}</strong><span>Factory</span></div>
        <div><strong>{summary.by_type?.other ?? 0}</strong><span>Other</span></div>
        <div><strong>{summary.by_access_type?.standard ?? 0}</strong><span>Akses Standard</span></div>
        <div><strong>{summary.by_access_type?.executive ?? 0}</strong><span>Akses Executive</span></div>
      </div>}
      <section className="admin-master__panel admin-master__panel--table" aria-label="Daftar lokasi">
        <form className="admin-master__filters" onSubmit={search}>
          <label>Cari lokasi<input className="form-control" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Kode, nama, alamat..." /></label>
          <label>Tipe<select className="form-select" value={type} onChange={(event) => setType(event.target.value)}><option value="">Semua tipe</option><option value="office">Office</option><option value="factory">Factory</option><option value="other">Other</option></select></label>
          <label>Status<select className="form-select" value={status} onChange={(event) => setStatus(event.target.value)}><option value="">Semua status</option><option value="true">Aktif</option><option value="false">Nonaktif</option></select></label>
          <div className="admin-master__filter-actions"><button className="btn btn-primary" type="submit">Cari</button><button className="btn btn-outline-secondary" type="button" onClick={reset}>Reset</button></div>
        </form>
        <AdminMasterTable loadData={loadData} columns={columns} filters={filters} refreshKey={refresh} emptyMessage="Belum ada lokasi yang cocok. Periksa filter atau tambahkan lokasi baru." />
      </section>
      {editing && <AdminLocationFormModal onClose={() => setEditing(false)} onSaved={() => { setEditing(false); setRefresh((value) => value + 1); }} />}
    </div>
  );
}
