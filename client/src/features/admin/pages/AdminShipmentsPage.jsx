import "./AdminShipmentPage.css";
import "./AdminMasterPage.css";

import { useCallback, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";

import PageHeader from "@/components/shared/page-header/PageHeader";

import { getAdminShipments } from "../api/adminShipmentApi";
import AdminMasterTable from "../components/AdminMasterTable";
import AdminShipmentCreateModal from "../components/AdminShipmentCreateModal";

export default function AdminShipmentsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery] = useState(searchParams.get("q") ?? "");
  const [status, setStatus] = useState(searchParams.get("status") ?? "");
  const [originId, setOriginId] = useState(searchParams.get("origin_location_id") ?? "");
  const [destinationId, setDestinationId] = useState(searchParams.get("destination_location_id") ?? "");
  const [creatorId, setCreatorId] = useState(searchParams.get("created_by_id") ?? "");
  const [from, setFrom] = useState(searchParams.get("from") ?? "");
  const [to, setTo] = useState(searchParams.get("to") ?? "");
  const [openCreate, setOpenCreate] = useState(false);
  const [refresh, setRefresh] = useState(0);

  const filters = useMemo(() => Object.fromEntries(searchParams.entries()), [searchParams]);
  const loadData = useCallback((params, options) => getAdminShipments(params, options), []);
  const columns = [
    { field: "code", headerName: "Kode kiriman", minWidth: 180 },
    { field: "status", headerName: "Status", minWidth: 150 },
    { field: "sender_name", headerName: "Pengirim", minWidth: 175, sortable: false },
    { field: "recipient_name", headerName: "Penerima", minWidth: 175, sortable: false },
    { headerName: "Asal", minWidth: 155, sortable: false, valueGetter: (params) => params.data?.originLocation?.name ?? "-" },
    { headerName: "Tujuan", minWidth: 155, sortable: false, valueGetter: (params) => params.data?.destinationLocation?.name ?? "-" },
    { field: "shipment_category", headerName: "Kategori", minWidth: 120 },
    { field: "created_at", headerName: "Dibuat", minWidth: 185, valueFormatter: (params) => params.value ? new Date(params.value).toLocaleString("id-ID") : "-", sortable: true },
    { headerName: "Detail", minWidth: 105, maxWidth: 120, sortable: false, cellRenderer: (params) => params.data ? <Link to={`/admin/shipments/${params.data.id}`} className="btn btn-sm btn-outline-primary">Lihat</Link> : null },
  ];

  function search(event) {
    event.preventDefault();
    const selected = { q: query.trim(), status, origin_location_id: originId.trim(), destination_location_id: destinationId.trim(), created_by_id: creatorId.trim(), from, to };
    setSearchParams(Object.fromEntries(Object.entries(selected).filter(([, value]) => value)));
  }

  function reset() {
    setQuery(""); setStatus(""); setOriginId(""); setDestinationId(""); setCreatorId(""); setFrom(""); setTo("");
    setSearchParams({});
  }

  return (
    <div className="admin-master admin-master--fill">
      <PageHeader title="Manajemen Shipment" description="Seluruh kiriman SPID, termasuk riwayat dan status operasional di setiap lokasi." breadcrumbs={[{ label: "Dashboard", to: "/admin/dashboard" }, { label: "Shipments" }]} action={<button type="button" className="btn btn-primary" onClick={() => setOpenCreate(true)}>Buat Shipment</button>} />
      <section className="admin-master__panel admin-master__panel--table">
        <form className="admin-master__filters" onSubmit={search}>
          <label>Cari kiriman<input className="form-control" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Kode / pengirim / penerima" /></label>
          <label>Status<select className="form-select" value={status} onChange={(event) => setStatus(event.target.value)}>{["", "pending", "boxed", "ready_for_pickup", "on_the_way", "at_transit", "at_destination", "delivered", "cancelled"].map((value) => <option key={value} value={value}>{value || "Semua status"}</option>)}</select></label>
          <label>ID Lokasi asal<input className="form-control" value={originId} onChange={(event) => setOriginId(event.target.value)} placeholder="ID lokasi (opsional)" /></label>
          <label>ID Lokasi tujuan<input className="form-control" value={destinationId} onChange={(event) => setDestinationId(event.target.value)} placeholder="ID lokasi (opsional)" /></label>
          <label>ID Pembuat<input className="form-control" value={creatorId} onChange={(event) => setCreatorId(event.target.value)} placeholder="ID user (opsional)" /></label>
          <label>Dari tanggal<input type="date" className="form-control" value={from} onChange={(event) => setFrom(event.target.value)} /></label>
          <label>Sampai tanggal<input type="date" className="form-control" value={to} min={from || undefined} onChange={(event) => setTo(event.target.value)} /></label>
          <div className="admin-master__filter-actions"><button type="submit" className="btn btn-primary">Terapkan</button><button type="button" className="btn btn-outline-secondary" onClick={reset}>Reset</button></div>
        </form>
        <AdminMasterTable key={searchParams.toString()} loadData={loadData} columns={columns} filters={filters} refreshKey={refresh} emptyMessage="Tidak ada shipment sesuai filter. Coba ubah filter atau buat kiriman baru." />
      </section>
      {openCreate && <AdminShipmentCreateModal onClose={() => setOpenCreate(false)} onSaved={() => { setOpenCreate(false); setRefresh((count) => count + 1); }} />}
    </div>
  );
}
