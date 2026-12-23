import "./AdminMasterPage.css";
import "./AdminSupportPage.css";

import { useCallback, useState } from "react";
import { Link } from "react-router-dom";

import PageHeader from "@/components/shared/page-header/PageHeader";

import { getAdminSequences } from "../api/adminSupportApi";
import AdminMasterTable from "../components/AdminMasterTable";

export default function AdminCodeSequencesPage() {
  const [entityType, setEntityType] = useState("");
  const [locationId, setLocationId] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [filters, setFilters] = useState({});
  const loadData = useCallback((params, options) => getAdminSequences(params, options), []);

  const columns = [
    { field: "id", headerName: "ID", maxWidth: 100 },
    { field: "entity_type", headerName: "Jenis", minWidth: 160 },
    { headerName: "Lokasi", minWidth: 200, sortable: false, cellRenderer: (params) => params.data?.location ? <Link to={`/admin/locations/${params.data.location.id}`}>{params.data.location.name}</Link> : "-" },
    { field: "sequence_date", headerName: "Tanggal operasional", minWidth: 190 },
    { field: "last_number", headerName: "Counter terakhir", minWidth: 170 },
    { field: "updated_at", headerName: "Diubah", minWidth: 190, sortable: false, valueFormatter: (params) => params.value ? new Date(params.value).toLocaleString("id-ID") : "-" },
    { headerName: "Detail", sortable: false, minWidth: 110, cellRenderer: (params) => params.data ? <Link to={`/admin/code-sequences/${params.data.id}`} className="btn btn-sm btn-outline-primary">Buka</Link> : null },
  ];

  function search(event) {
    event.preventDefault();
    setFilters(Object.fromEntries(Object.entries({ entity_type: entityType, location_id: locationId.trim(), from, to }).filter(([, value]) => value)));
  }
  function reset() { setEntityType(""); setLocationId(""); setFrom(""); setTo(""); setFilters({}); }

  return <div className="admin-master admin-master--fill admin-support">
    <PageHeader title="Urutan Kode" description="Pantau nomor urut Shipment, Box, dan Trip. Koreksi hanya untuk menaikkan counter secara aman." breadcrumbs={[{ label: "Dashboard", to: "/admin/dashboard" }, { label: "Urutan Kode" }]} />
    <section className="admin-master__panel admin-master__panel--table">
      <form className="admin-master__filters" onSubmit={search}>
        <label>Tipe<select className="form-select" value={entityType} onChange={(event) => setEntityType(event.target.value)}><option value="">Semua tipe</option><option value="shipment">Shipment</option><option value="box">Box</option><option value="trip">Driver Trip</option></select></label>
        <label>ID lokasi<input className="form-control" placeholder="Filter lokasi tertentu" value={locationId} onChange={(event) => setLocationId(event.target.value)} /></label>
        <label>Dari<input className="form-control" type="date" value={from} onChange={(event) => setFrom(event.target.value)} /></label>
        <label>Sampai<input className="form-control" type="date" value={to} min={from || undefined} onChange={(event) => setTo(event.target.value)} /></label>
        <div className="admin-master__filter-actions"><button type="submit" className="btn btn-primary">Terapkan</button><button type="button" className="btn btn-outline-secondary" onClick={reset}>Reset</button></div>
      </form>
      <AdminMasterTable loadData={loadData} columns={columns} filters={filters} emptyMessage="Tidak ada sequence pada filter tersebut." />
    </section>
  </div>;
}
