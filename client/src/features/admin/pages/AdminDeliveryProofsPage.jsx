import "./AdminMasterPage.css";
import "./AdminSupportPage.css";

import { useCallback, useState } from "react";
import { Link } from "react-router-dom";

import PageHeader from "@/components/shared/page-header/PageHeader";

import { getAdminProofs } from "../api/adminSupportApi";
import AdminMasterTable from "../components/AdminMasterTable";

export default function AdminDeliveryProofsPage() {
  const [query, setQuery] = useState("");
  const [shipmentId, setShipmentId] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [filters, setFilters] = useState({});
  const loadData = useCallback((params, options) => getAdminProofs(params, options), []);

  const columns = [
    { field: "id", headerName: "ID Proof", maxWidth: 125 },
    { headerName: "Shipment", minWidth: 190, sortable: false, cellRenderer: (params) => params.data?.shipment ? <Link to={`/admin/shipments/${params.data.shipment.id}`}>{params.data.shipment.code}</Link> : "-" },
    { headerName: "Uploader", sortable: false, minWidth: 170, valueGetter: (params) => params.data?.uploadedBy?.name ?? "Sistem" },
    { headerName: "Review terakhir", minWidth: 150, sortable: false, valueGetter: (params) => params.data?.latest_review?.decision ?? "Belum ditinjau" },
    { field: "notes", headerName: "Catatan", sortable: false, minWidth: 240 },
    { field: "created_at", headerName: "Diunggah", minWidth: 190, valueFormatter: (params) => params.value ? new Date(params.value).toLocaleString("id-ID") : "-" },
    { headerName: "Detail", sortable: false, minWidth: 110, cellRenderer: (params) => params.data ? <Link to={`/admin/delivery-proofs/${params.data.id}`} className="btn btn-sm btn-outline-primary">Buka</Link> : null },
  ];

  function search(event) {
    event.preventDefault();
    setFilters(Object.fromEntries(Object.entries({ q: query.trim(), shipment_id: shipmentId.trim(), from, to }).filter(([, value]) => value)));
  }
  function reset() {
    setQuery(""); setShipmentId(""); setFrom(""); setTo(""); setFilters({});
  }

  return <div className="admin-master admin-master--fill admin-support">
    <PageHeader title="Bukti Pengiriman" description="Arsip bukti serah, pemeriksaan, dan koreksi tanpa mengubah bukti asli." breadcrumbs={[{ label: "Dashboard", to: "/admin/dashboard" }, { label: "Bukti Pengiriman" }]} />
    <section className="admin-master__panel admin-master__panel--table">
      <form className="admin-master__filters" onSubmit={search}>
        <label>Kode shipment<input className="form-control" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Cari kode kiriman" /></label>
        <label>ID shipment<input className="form-control" value={shipmentId} onChange={(event) => setShipmentId(event.target.value)} placeholder="Filter shipment tertentu" /></label>
        <label>Dari<input className="form-control" type="date" value={from} onChange={(event) => setFrom(event.target.value)} /></label>
        <label>Sampai<input className="form-control" type="date" value={to} min={from || undefined} onChange={(event) => setTo(event.target.value)} /></label>
        <div className="admin-master__filter-actions"><button className="btn btn-primary" type="submit">Terapkan</button><button className="btn btn-outline-secondary" type="button" onClick={reset}>Reset</button></div>
      </form>
      <AdminMasterTable loadData={loadData} filters={filters} columns={columns} emptyMessage="Bukti pengiriman tidak ditemukan." />
    </section>
  </div>;
}
