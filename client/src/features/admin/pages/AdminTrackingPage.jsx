import "./AdminMasterPage.css";
import "./AdminShipmentPage.css";

import { useCallback, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";

import PageHeader from "@/components/shared/page-header/PageHeader";
import ViewButton from "@/components/ui/action-button/ViewButton";

import { getAdminTracking } from "../api/adminShipmentApi";
import AdminMasterTable from "../components/AdminMasterTable";
import AdminTrackingEventModal from "../components/AdminTrackingEventModal";

export default function AdminTrackingPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery] = useState(searchParams.get("q") ?? "");
  const [shipmentId, setShipmentId] = useState(searchParams.get("shipment_id") ?? "");
  const [eventType, setEventType] = useState(searchParams.get("event_type") ?? "");
  const [from, setFrom] = useState(searchParams.get("from") ?? "");
  const [to, setTo] = useState(searchParams.get("to") ?? "");
  const [selectedEvent, setSelectedEvent] = useState(null);
  const filters = useMemo(() => Object.fromEntries(searchParams.entries()), [searchParams]);
  const loadData = useCallback((params, options) => getAdminTracking(params, options), []);
  const columns = [
    { field: "id", headerName: "ID Event", maxWidth: 120 },
    { headerName: "Kode shipment", minWidth: 190, sortable: false, valueGetter: (params) => params.data?.shipment?.code ?? "-", cellRenderer: (params) => params.data?.shipment ? <Link to={`/admin/shipments/${params.data.shipment.id}`}>{params.data.shipment.code}</Link> : "-" },
    { field: "event_type", headerName: "Event", minWidth: 180 },
    { field: "title", headerName: "Aktivitas", minWidth: 220, sortable: false },
    { field: "shipment_status", headerName: "Status shipment", minWidth: 155, sortable: false },
    { headerName: "Aktor", valueGetter: (params) => params.data?.actor?.name ?? "Sistem", sortable: false },
    { headerName: "Lokasi", valueGetter: (params) => params.data?.location?.name ?? "-", sortable: false },
    { field: "created_at", headerName: "Waktu", minWidth: 190, valueFormatter: (params) => params.value ? new Date(params.value).toLocaleString("id-ID") : "-" },
    { headerName: "Detail", minWidth: 115, sortable: false, cellRenderer: (params) => params.data ? <ViewButton onClick={() => setSelectedEvent(params.data.id)} /> : null },
  ];

  function search(event) {
    event.preventDefault();
    setSearchParams(Object.fromEntries(Object.entries({ q: query.trim(), shipment_id: shipmentId.trim(), event_type: eventType, from, to }).filter(([, value]) => value)));
  }
  function reset() { setQuery(""); setShipmentId(""); setEventType(""); setFrom(""); setTo(""); setSearchParams({}); }

  return <div className="admin-master admin-master--fill">
    <PageHeader title="Tracking Pengiriman" description="Seluruh event perjalanan pengiriman, dengan koreksi administratif yang tidak menghapus histori asli." breadcrumbs={[{ label: "Dashboard", to: "/admin/dashboard" }, { label: "Tracking" }]} />
    <section className="admin-master__panel admin-master__panel--table">
      <form className="admin-master__filters" onSubmit={search}>
        <label>Cari event / kode shipment<input className="form-control" value={query} placeholder="Kode, judul, deskripsi" onChange={(event) => setQuery(event.target.value)} /></label>
        <label>ID Shipment<input className="form-control" value={shipmentId} onChange={(event) => setShipmentId(event.target.value)} placeholder="Filter shipment tertentu" /></label>
        <label>Tipe event<select className="form-select" value={eventType} onChange={(event) => setEventType(event.target.value)}>{["", "created", "boxed", "ready_for_pickup", "on_the_way", "at_transit", "at_destination", "removed_from_box", "internal_courier_assigned", "handed_to_recipient", "delivered", "cancelled", "delivery_failed"].map((value) => <option key={value} value={value}>{value || "Semua event"}</option>)}</select></label>
        <label>Dari<input className="form-control" type="date" value={from} onChange={(event) => setFrom(event.target.value)} /></label>
        <label>Sampai<input className="form-control" type="date" value={to} min={from || undefined} onChange={(event) => setTo(event.target.value)} /></label>
        <div className="admin-master__filter-actions"><button className="btn btn-primary" type="submit">Terapkan</button><button className="btn btn-outline-secondary" type="button" onClick={reset}>Reset</button></div>
      </form>
      <AdminMasterTable key={searchParams.toString()} filters={filters} columns={columns} loadData={loadData} emptyMessage="Tidak ada event tracking yang sesuai dengan filter." />
    </section>
    {selectedEvent !== null && <AdminTrackingEventModal id={selectedEvent} onClose={() => setSelectedEvent(null)} />}
  </div>;
}
