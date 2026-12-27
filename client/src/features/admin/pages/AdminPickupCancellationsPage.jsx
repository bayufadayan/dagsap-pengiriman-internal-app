import "./AdminMasterPage.css";

import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";

import PageHeader from "@/components/shared/page-header/PageHeader";

import { getAdminLocations } from "../api/adminMasterApi";
import { getAdminCancellations } from "../api/adminOperationsApi";
import AdminMasterTable from "../components/AdminMasterTable";

export default function AdminPickupCancellationsPage() {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("pending");
  const [locationId, setLocationId] = useState("");
  const [locations, setLocations] = useState([]);
  const [lookupError, setLookupError] = useState("");
  const [filters, setFilters] = useState({ status: "pending" });
  const loadData = useCallback((params, options) => getAdminCancellations(params, options), []);
  useEffect(() => {
    const controller = new AbortController();
    getAdminLocations({ limit: 100 }, { signal: controller.signal })
      .then((data) => { if (!controller.signal.aborted) setLocations(data.rows ?? []); })
      .catch(() => { if (!controller.signal.aborted) setLookupError("Pilihan filter lokasi gagal dimuat. Filter lain tetap bisa digunakan."); });
    return () => controller.abort();
  }, []);
  const columns = [
    { field: "trip_code", headerName: "Kode Trip", minWidth: 180 },
    { headerName: "Box", valueGetter: (params) => params.data?.box?.code ?? "-", sortable: false },
    { headerName: "Driver", valueGetter: (params) => params.data?.driver?.name ?? "-", sortable: false },
    { field: "reason", headerName: "Alasan", minWidth: 230, sortable: false },
    { field: "status", headerName: "Status" },
    { field: "requested_at", headerName: "Diajukan", valueFormatter: (params) => params.value ? new Date(params.value).toLocaleString("id-ID") : "-" },
    { headerName: "Tinjau", sortable: false, cellRenderer: (params) => params.data ? <Link to={`/admin/pickup-cancellations/${params.data.id}`} className="btn btn-sm btn-outline-primary">Detail</Link> : null },
  ];
  function search(event) { event.preventDefault(); setFilters({ ...(query.trim() && { q: query.trim() }), ...(status && { status }), ...(locationId && { origin_location_id: locationId }) }); }
  function reset() { setQuery(""); setStatus(""); setLocationId(""); setFilters({}); }

  return <div className="admin-master admin-master--fill">
    <PageHeader title="Pembatalan Pickup" description="Tinjau permintaan pembatalan assignment dan periksa kondisi trip sebelum mengambil keputusan." breadcrumbs={[{ label: "Dashboard", to: "/admin/dashboard" }, { label: "Pembatalan Pickup" }]} />
    <section className="admin-master__panel admin-master__panel--table">
      {lookupError && <p className="alert alert-warning" role="status">{lookupError}</p>}
      <form className="admin-master__filters" onSubmit={search}>
        <label>Kode trip<input className="form-control" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Cari kode trip" /></label>
        <label>Status<select className="form-select" value={status} onChange={(event) => setStatus(event.target.value)}><option value="">Semua status</option>{["pending", "approved", "rejected"].map((item) => <option key={item}>{item}</option>)}</select></label>
        <label>Lokasi asal<select className="form-select" value={locationId} onChange={(event) => setLocationId(event.target.value)}><option value="">Semua lokasi</option>{locations.map((item) => <option value={item.id} key={item.id}>{item.name}</option>)}</select></label>
        <div className="admin-master__filter-actions"><button className="btn btn-primary" type="submit">Cari</button><button type="button" className="btn btn-outline-secondary" onClick={reset}>Reset</button></div>
      </form>
      <AdminMasterTable loadData={loadData} columns={columns} filters={filters} emptyMessage="Tidak ada permintaan pembatalan sesuai filter." />
    </section>
  </div>;
}
