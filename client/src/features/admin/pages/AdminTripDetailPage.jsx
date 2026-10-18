import "./AdminMasterPage.css";
import "./AdminOperationsPage.css";

import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

import PageHeader from "@/components/shared/page-header/PageHeader";

import { getAdminTrip } from "../api/adminOperationsApi";
import AdminDataGrid from "../components/AdminDataGrid";
import AdminTripActionModal from "../components/AdminTripActionModal";

export default function AdminTripDetailPage() {
  const { id } = useParams();
  const [trip, setTrip] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);
  const [tab, setTab] = useState("shipments");
  const [action, setAction] = useState("");
  const refresh = () => setRetry((value) => value + 1);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true); setError("");
    getAdminTrip(id, { signal: controller.signal })
      .then((data) => { if (!controller.signal.aborted) setTrip(data); })
      .catch((requestError) => { if (!controller.signal.aborted) setError(requestError.response?.data?.message ?? "Trip gagal dimuat."); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [id, retry]);

  const isStandardTrip = trip?.trip_type === "standard" && Boolean(trip?.box_id);
  const pendingCancellation = trip?.cancellationRequests?.some((item) => item.status === "pending");
  const tabs = [["shipments", "Shipments"], ["tracking", "Tracking"], ["proof", "Delivery Proof"], ["cancellations", "Pembatalan Pickup"]];

  return <div className="admin-master admin-operations">
    <PageHeader title={trip?.code ?? "Detail Driver Trip"} description="Kru, rute, shipment, dan tahap perjalanan driver." breadcrumbs={[{ label: "Driver Trips", to: "/admin/driver-trips" }, { label: "Detail" }]} />
    {loading && <section className="admin-master__panel" role="status">Memuat informasi perjalanan...</section>}
    {error && !loading && <section className="admin-master__panel" role="alert">{error} <button type="button" onClick={refresh} className="btn btn-sm btn-outline-primary">Coba lagi</button></section>}
    {!loading && !error && trip && <>
      <section className="admin-master__panel">
        <div className="admin-master__table-top"><h2>{trip.code}</h2><button className="btn btn-sm btn-outline-secondary" type="button" onClick={refresh}>Muat ulang</button></div>
        <dl className="admin-master__detail-grid">
          <div><dt>Status</dt><dd>{trip.status}</dd></div><div><dt>Jenis</dt><dd>{trip.trip_type}</dd></div>
          <div><dt>Driver</dt><dd>{trip.driver ? <Link to={`/admin/users/${trip.driver.id}`}>{trip.driver.name}</Link> : "-"}</dd></div>
          <div><dt>Kenek</dt><dd>{trip.kenek ? <Link to={`/admin/users/${trip.kenek.id}`}>{trip.kenek.name}</Link> : "Tanpa kenek"}</dd></div>
          <div><dt>Lokasi asal</dt><dd>{trip.fromLocation ? <Link to={`/admin/locations/${trip.fromLocation.id}`}>{trip.fromLocation.name}</Link> : "-"}</dd></div>
          <div><dt>Lokasi tujuan</dt><dd>{trip.toLocation ? <Link to={`/admin/locations/${trip.toLocation.id}`}>{trip.toLocation.name}</Link> : "-"}</dd></div>
          <div><dt>Box</dt><dd>{trip.box ? <Link to={`/admin/boxes/${trip.box.id}`}>{trip.box.code}</Link> : "Trip tanpa box"}</dd></div>
          <div><dt>Berangkat</dt><dd>{trip.departed_at ? new Date(trip.departed_at).toLocaleString("id-ID") : "Belum"}</dd></div>
          <div><dt>Tiba</dt><dd>{trip.arrived_at ? new Date(trip.arrived_at).toLocaleString("id-ID") : "Belum"}</dd></div>
          <div><dt>Selesai</dt><dd>{trip.completed_at ? new Date(trip.completed_at).toLocaleString("id-ID") : "Belum"}</dd></div>
        </dl>
        <h3 className="admin-operations__heading">Tindakan perjalanan</h3>
        <div className="admin-operations__actions">
          <button className="btn btn-sm btn-outline-primary" type="button" disabled={!isStandardTrip || trip.status !== "assigned" || pendingCancellation} onClick={() => setAction("reassign")}>Ganti kru</button>
          <button className="btn btn-sm btn-outline-primary" type="button" disabled={!isStandardTrip || trip.status !== "assigned" || pendingCancellation} onClick={() => setAction("depart")}>Tandai berangkat</button>
          <button className="btn btn-sm btn-outline-primary" type="button" disabled={!isStandardTrip || trip.status !== "departed"} onClick={() => setAction("arrive")}>Tandai tiba</button>
          <button className="btn btn-sm btn-outline-danger" type="button" disabled={!isStandardTrip || trip.status !== "assigned" || pendingCancellation} onClick={() => setAction("request-cancel")}>Ajukan pembatalan</button>
        </div>
        {!isStandardTrip && <p className="admin-master__hint">Trip executive tetap dapat dimonitor di sini. Workflow executive memiliki bukti serta validasi khusus; tidak dipaksakan ke aksi trip standard.</p>}
        <p className="admin-master__hint">Penyelesaian trip standard dilakukan lewat aksi kedatangan, bukan mengubah status secara langsung.</p>
      </section>
      <nav className="admin-master__tabs" aria-label="Relasi trip">{tabs.map(([key, label]) => <button className={`btn btn-sm ${tab === key ? "btn-primary" : "btn-outline-secondary"}`} type="button" aria-pressed={tab === key} key={key} onClick={() => setTab(key)}>{label}</button>)}</nav>
      {tab === "shipments" && <section className="admin-master__panel"><h2>Shipment terkait Box</h2>{!trip.boxShipments?.length ? <p className="admin-master__empty">Tidak ada shipment box untuk trip ini.</p> : <AdminDataGrid rows={trip.boxShipments} columns={[
        { headerName: "Shipment", sortable: false, cellRenderer: (params) => params.data?.shipment ? <Link to={`/admin/shipments/${params.data.shipment.id}`}>{params.data.shipment.code}</Link> : "-" },
        { headerName: "Status", valueGetter: (params) => params.data?.shipment?.status ?? "-", sortable: false },
        { field: "added_at", headerName: "Masuk Box", valueFormatter: (params) => params.value ? new Date(params.value).toLocaleString("id-ID") : "-" },
        { field: "removed_at", headerName: "Keluar Box", valueFormatter: (params) => params.value ? new Date(params.value).toLocaleString("id-ID") : "Aktif" },
      ]} />}</section>}
      {tab === "tracking" && <section className="admin-master__panel"><h2>Tracking trip</h2>{!trip.trackingLogs?.length ? <p className="admin-master__empty">Belum ada riwayat tracking.</p> : <AdminDataGrid rows={trip.trackingLogs} columns={[
        { field: "event_type", headerName: "Event" }, { field: "title", headerName: "Judul", minWidth: 210 },
        { field: "created_at", headerName: "Waktu", valueFormatter: (params) => params.value ? new Date(params.value).toLocaleString("id-ID") : "-" },
        { headerName: "Shipment", sortable: false, cellRenderer: (params) => params.data?.shipment_id ? <Link to={`/admin/shipments/${params.data.shipment_id}`}>Detail</Link> : "-" },
      ]} />}</section>}
      {tab === "proof" && <section className="admin-master__panel"><h2>Bukti dari Shipment dalam Box</h2>
        <p className="admin-master__hint mb-3">Bukti ditautkan melalui shipment, bukan langsung ke trip. Dapat mencakup bukti yang dibuat di tahap lain dari perjalanan yang sama.</p>
        {!trip.deliveryProofs?.length ? <p className="admin-master__empty">Belum ada bukti pengiriman untuk shipment terkait.</p> : <AdminDataGrid rows={trip.deliveryProofs} columns={[
          { headerName: "Shipment", sortable: false, cellRenderer: (params) => params.data?.shipment_id ? <Link to={`/admin/shipments/${params.data.shipment_id}`}>Lihat shipment</Link> : "-" },
          { headerName: "Bukti", sortable: false, cellRenderer: (params) => params.data?.file_url ? <a href={params.data.file_url} target="_blank" rel="noopener noreferrer">Lihat foto</a> : "-" },
          { headerName: "Uploader", sortable: false, valueGetter: (params) => params.data?.uploadedBy?.name ?? "-" },
          { field: "created_at", headerName: "Waktu", valueFormatter: (params) => params.value ? new Date(params.value).toLocaleString("id-ID") : "-" },
        ]} />}
      </section>}
      {tab === "cancellations" && <section className="admin-master__panel"><h2>Riwayat Pembatalan</h2>{!trip.cancellationRequests?.length ? <p className="admin-master__empty">Tidak ada permintaan pembatalan.</p> : <AdminDataGrid rows={trip.cancellationRequests} columns={[
        { field: "status", headerName: "Status" }, { field: "reason", headerName: "Alasan", minWidth: 220 },
        { headerName: "Detail", sortable: false, cellRenderer: (params) => params.data ? <Link to={`/admin/pickup-cancellations/${params.data.id}`}>Tinjau</Link> : null },
      ]} />}</section>}
    </>}
    {action && trip && <AdminTripActionModal trip={trip} action={action} onClose={() => setAction("")} onSaved={() => { setAction(""); refresh(); }} />}
  </div>;
}
