import "./AdminMasterPage.css";
import "./AdminOperationsPage.css";

import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";

import PageHeader from "@/components/shared/page-header/PageHeader";

import { getAdminLocations } from "../api/adminMasterApi";
import { getAdminTrips } from "../api/adminOperationsApi";
import AdminManualPickupModal from "../components/AdminManualPickupModal";
import AdminMasterTable from "../components/AdminMasterTable";

export default function AdminTripsPage() {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("");
  const [locationId, setLocationId] = useState("");
  const [locations, setLocations] = useState([]);
  const [lookupError, setLookupError] = useState("");
  const [filters, setFilters] = useState({});
  const [creating, setCreating] = useState(false);
  const [refresh, setRefresh] = useState(0);
  const loadData = useCallback((params, options) => getAdminTrips(params, options), []);
  useEffect(() => {
    const controller = new AbortController();
    getAdminLocations({ limit: 100 }, { signal: controller.signal })
      .then((data) => { if (!controller.signal.aborted) setLocations(data.rows ?? []); })
      .catch(() => { if (!controller.signal.aborted) setLookupError("Pilihan filter lokasi gagal dimuat. Filter lain tetap bisa digunakan."); });
    return () => controller.abort();
  }, []);
  const columns = [
    { field: "code", headerName: "Kode Trip", minWidth: 195 },
    { field: "trip_type", headerName: "Tipe", sortable: false },
    { field: "status", headerName: "Status" },
    { headerName: "Driver", valueGetter: (params) => params.data?.driver?.name ?? "-", sortable: false },
    { headerName: "Kenek", valueGetter: (params) => params.data?.kenek?.name ?? "-", sortable: false },
    { headerName: "Asal", valueGetter: (params) => params.data?.fromLocation?.name ?? "-", sortable: false },
    { headerName: "Tujuan", valueGetter: (params) => params.data?.toLocation?.name ?? "-", sortable: false },
    { headerName: "Detail", sortable: false, cellRenderer: (params) => params.data ? <Link to={`/admin/driver-trips/${params.data.id}`} className="btn btn-sm btn-outline-primary">Lihat</Link> : null },
  ];
  function search(event) { event.preventDefault(); setFilters({ ...(query.trim() && { q: query.trim() }), ...(status && { status }), ...(locationId && { from_location_id: locationId }) }); }
  function reset() { setQuery(""); setStatus(""); setLocationId(""); setFilters({}); }

  return <div className="admin-master admin-master--fill">
    <PageHeader title="Driver Trips" description="Pantau seluruh perjalanan driver, kru, bukti kedatangan, dan histori pengiriman." breadcrumbs={[{ label: "Dashboard", to: "/admin/dashboard" }, { label: "Driver Trips" }]} action={<button type="button" className="btn btn-primary" onClick={() => setCreating(true)}>Pickup manual</button>} />
    <section className="admin-master__panel admin-master__panel--table">
      {lookupError && <p className="alert alert-warning" role="status">{lookupError}</p>}
      <form className="admin-master__filters" onSubmit={search}>
        <label>Cari trip<input className="form-control" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Kode trip" /></label>
        <label>Status<select className="form-select" value={status} onChange={(event) => setStatus(event.target.value)}><option value="">Semua status</option>{["assigned", "departed", "completed", "cancelled"].map((item) => <option key={item}>{item}</option>)}</select></label>
        <label>Lokasi asal<select className="form-select" value={locationId} onChange={(event) => setLocationId(event.target.value)}><option value="">Semua lokasi</option>{locations.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
        <div className="admin-master__filter-actions"><button className="btn btn-primary" type="submit">Cari</button><button className="btn btn-outline-secondary" type="button" onClick={reset}>Reset</button></div>
      </form>
      <AdminMasterTable loadData={loadData} columns={columns} filters={filters} refreshKey={refresh} emptyMessage="Belum ada trip sesuai filter." />
    </section>
    {creating && <AdminManualPickupModal onClose={() => setCreating(false)} onSaved={() => { setCreating(false); setRefresh((value) => value + 1); }} />}
  </div>;
}
