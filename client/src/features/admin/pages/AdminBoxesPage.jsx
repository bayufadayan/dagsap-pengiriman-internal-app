import "./AdminMasterPage.css";
import "./AdminOperationsPage.css";

import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";

import PageHeader from "@/components/shared/page-header/PageHeader";

import { getAdminLocations } from "../api/adminMasterApi";
import { getAdminBoxes } from "../api/adminOperationsApi";
import AdminBoxCreateModal from "../components/AdminBoxCreateModal";
import AdminMasterTable from "../components/AdminMasterTable";

export default function AdminBoxesPage() {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("");
  const [locationId, setLocationId] = useState("");
  const [locations, setLocations] = useState([]);
  const [lookupError, setLookupError] = useState("");
  const [filters, setFilters] = useState({});
  const [refresh, setRefresh] = useState(0);
  const [creating, setCreating] = useState(false);
  const loadData = useCallback((params, options) => getAdminBoxes(params, options), []);
  useEffect(() => {
    const controller = new AbortController();
    getAdminLocations({ limit: 100 }, { signal: controller.signal })
      .then((data) => { if (!controller.signal.aborted) setLocations(data.rows ?? []); })
      .catch(() => { if (!controller.signal.aborted) setLookupError("Pilihan filter lokasi gagal dimuat. Filter lain tetap bisa digunakan."); });
    return () => controller.abort();
  }, []);
  const columns = [
    { field: "code", headerName: "Kode Box", minWidth: 190 },
    { field: "name", headerName: "Nama", minWidth: 150, sortable: false },
    { field: "status", headerName: "Status" },
    { headerName: "Lokasi", field: "location", valueGetter: (params) => params.data?.location?.name ?? "-", sortable: false, minWidth: 160 },
    { headerName: "Tujuan", field: "destination", valueGetter: (params) => params.data?.destinationLocation?.name ?? "-", sortable: false, minWidth: 160 },
    { field: "box_date", headerName: "Tanggal" },
    { headerName: "Detail", sortable: false, cellRenderer: (params) => params.data ? <Link className="btn btn-sm btn-outline-primary" to={`/admin/boxes/${params.data.id}`}>Lihat</Link> : null },
  ];
  function search(event) { event.preventDefault(); setFilters({ ...(query.trim() && { q: query.trim() }), ...(status && { status }), ...(locationId && { location_id: locationId }) }); }
  function reset() { setQuery(""); setStatus(""); setLocationId(""); setFilters({}); }

  return <div className="admin-master admin-master--fill">
    <PageHeader title="Manajemen Box" description="Lihat seluruh box, isi, penugasan, serta workflow operasional lintas lokasi." breadcrumbs={[{ label: "Dashboard", to: "/admin/dashboard" }, { label: "Box" }]} action={<button type="button" className="btn btn-primary" onClick={() => setCreating(true)}>Buat Box</button>} />
    <section className="admin-master__panel admin-master__panel--table">
      {lookupError && <p className="alert alert-warning" role="status">{lookupError}</p>}
      <form className="admin-master__filters" onSubmit={search}>
        <label>Cari box<input className="form-control" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Kode atau nama box" /></label>
        <label>Status<select className="form-select" value={status} onChange={(event) => setStatus(event.target.value)}><option value="">Semua status</option>{["open", "locked", "assigned", "picked_up", "arrived", "completed", "cancelled"].map((item) => <option key={item}>{item}</option>)}</select></label>
        <label>Lokasi asal<select className="form-select" value={locationId} onChange={(event) => setLocationId(event.target.value)}><option value="">Semua lokasi</option>{locations.map((item) => <option value={item.id} key={item.id}>{item.name}</option>)}</select></label>
        <div className="admin-master__filter-actions"><button type="submit" className="btn btn-primary">Cari</button><button type="button" className="btn btn-outline-secondary" onClick={reset}>Reset</button></div>
      </form>
      <AdminMasterTable loadData={loadData} columns={columns} filters={filters} refreshKey={refresh} emptyMessage="Belum ada box sesuai filter. Coba ubah pencarian atau buat box untuk lokasi standard." />
    </section>
    {creating && <AdminBoxCreateModal onClose={() => setCreating(false)} onSaved={() => { setCreating(false); setRefresh((value) => value + 1); }} />}
  </div>;
}
