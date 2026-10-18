import "./AdminMasterPage.css";
import "./AdminOperationsPage.css";

import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

import PageHeader from "@/components/shared/page-header/PageHeader";

import { getAdminBox } from "../api/adminOperationsApi";
import AdminDataGrid from "../components/AdminDataGrid";
import AdminBoxActionModal from "../components/AdminBoxActionModal";

export default function AdminBoxDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [box, setBox] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);
  const [tab, setTab] = useState("shipments");
  const [action, setAction] = useState("");
  const refresh = () => setRetry((value) => value + 1);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true); setError("");
    getAdminBox(id, { signal: controller.signal })
      .then((data) => { if (!controller.signal.aborted) setBox(data); })
      .catch((requestError) => { if (!controller.signal.aborted) setError(requestError.response?.data?.message ?? "Detail box gagal dimuat."); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [id, retry]);

  const activeShipments = box?.boxShipments?.filter((item) => !item.removed_at) ?? [];
  const canManage = box && ["open", "locked", "assigned", "picked_up", "arrived"].includes(box.status);
  const actions = [
    ["update", "Edit box", box?.status === "open"],
    ["lock", "Kunci", box?.status === "open"],
    ["unlock", "Buka kunci", box?.status === "locked"],
    ["add-shipments", "Tambah shipment", box?.status === "open"],
    ["remove-shipments", "Keluarkan shipment", box?.status === "open"],
    ["clear", "Kosongkan", box?.status === "open" && activeShipments.length > 0],
    ["assign-driver", "Tugaskan driver", box?.status === "locked"],
    ["cancel-assignment", "Batalkan penugasan", box?.status === "assigned"],
    ["unload", "Keluarkan di tujuan", box?.status === "arrived"],
    ["forward", "Teruskan", box?.status === "arrived"],
    ["entrust", "Titipkan", box?.status === "arrived"],
    ["delete", "Hapus Box", box?.status === "open"],
  ];
  const tabs = [["shipments", `Shipment (${box?.boxShipments?.length ?? 0})`], ["trips", "Driver Trip"], ["tracking", "Tracking"], ["cancellations", "Pembatalan"]];

  return <div className="admin-master admin-operations">
    <PageHeader title={box?.code ?? "Detail Box"} description="Kelola isi, assignment, dan perjalanan box sesuai lifecycle." breadcrumbs={[{ label: "Box", to: "/admin/boxes" }, { label: "Detail" }]} />
    {loading && <section className="admin-master__panel" role="status">Memuat detail box...</section>}
    {error && !loading && <section className="admin-master__panel" role="alert">{error} <button type="button" className="btn btn-sm btn-outline-primary" onClick={refresh}>Coba lagi</button></section>}
    {!loading && !error && box && <>
      <section className="admin-master__panel">
        <div className="admin-master__table-top"><h2>{box.name || box.code}</h2><button type="button" className="btn btn-sm btn-outline-secondary" onClick={refresh}>Muat ulang</button></div>
        <dl className="admin-master__detail-grid">
          <div><dt>Status</dt><dd>{box.status}</dd></div><div><dt>Tanggal</dt><dd>{box.box_date}</dd></div>
          <div><dt>Asal</dt><dd>{box.location ? <Link to={`/admin/locations/${box.location.id}`}>{box.location.name}</Link> : "-"}</dd></div>
          <div><dt>Tujuan</dt><dd>{box.destinationLocation ? <Link to={`/admin/locations/${box.destinationLocation.id}`}>{box.destinationLocation.name}</Link> : "Belum ditentukan"}</dd></div>
          <div><dt>Jumlah shipment aktif</dt><dd>{activeShipments.length}</dd></div>
          <div><dt>Pickup</dt><dd>{box.picked_up_at ? new Date(box.picked_up_at).toLocaleString("id-ID") : "Belum"}</dd></div>
        </dl>
        <h3 className="admin-operations__heading">Tindakan operasional</h3>
        <div className="admin-operations__actions">{actions.map(([key, label, enabled]) => <button key={key} type="button" disabled={!enabled || !canManage} className={`btn btn-sm ${key === "delete" ? "btn-outline-danger" : "btn-outline-primary"}`} onClick={() => setAction(key)}>{label}</button>)}</div>
        <p className="admin-master__hint">Aksi yang tidak sesuai status akan dinonaktifkan; semua tindakan tetap divalidasi dan diaudit oleh Backend.</p>
      </section>
      <nav className="admin-master__tabs" aria-label="Relasi box">{tabs.map(([key, label]) => <button type="button" className={`btn btn-sm ${tab === key ? "btn-primary" : "btn-outline-secondary"}`} aria-pressed={tab === key} key={key} onClick={() => setTab(key)}>{label}</button>)}</nav>
      {tab === "shipments" && <section className="admin-master__panel"><h2>Riwayat Shipment</h2>{!box.boxShipments?.length ? <p className="admin-master__empty">Box belum memiliki shipment.</p> : <AdminDataGrid rows={box.boxShipments} columns={[
        { headerName: "Kode", sortable: false, cellRenderer: (params) => params.data?.shipment ? <Link to={`/admin/shipments/${params.data.shipment.id}`}>{params.data.shipment.code}</Link> : "-" },
        { headerName: "Status", valueGetter: (params) => params.data?.shipment?.status ?? "-", sortable: false },
        { field: "source", headerName: "Sumber" },
        { field: "added_at", headerName: "Masuk", valueFormatter: (params) => params.value ? new Date(params.value).toLocaleString("id-ID") : "-" },
        { field: "removed_at", headerName: "Keluar", valueFormatter: (params) => params.value ? new Date(params.value).toLocaleString("id-ID") : "Aktif" },
      ]} />}</section>}
      {tab === "trips" && <section className="admin-master__panel"><h2>Penugasan Trip</h2>{box.driverTrip ? <dl className="admin-master__detail-grid">
        <div><dt>Kode</dt><dd><Link to={`/admin/driver-trips/${box.driverTrip.id}`}>{box.driverTrip.code}</Link></dd></div>
        <div><dt>Status</dt><dd>{box.driverTrip.status}</dd></div>
        <div><dt>Driver</dt><dd>{box.driverTrip.driver ? <Link to={`/admin/users/${box.driverTrip.driver.id}`}>{box.driverTrip.driver.name}</Link> : "-"}</dd></div>
        <div><dt>Kenek</dt><dd>{box.driverTrip.kenek?.name ?? "-"}</dd></div>
      </dl> : <p className="admin-master__empty">Belum ada trip terhubung.</p>}</section>}
      {tab === "tracking" && <section className="admin-master__panel"><h2>Tracking Box</h2>{!box.trackingLogs?.length ? <p className="admin-master__empty">Belum ada event tracking box.</p> : <AdminDataGrid rows={box.trackingLogs} columns={[
        { field: "event_type", headerName: "Event" }, { field: "title", headerName: "Judul", minWidth: 210 },
        { field: "created_at", headerName: "Waktu", valueFormatter: (params) => params.value ? new Date(params.value).toLocaleString("id-ID") : "-" },
        { headerName: "Shipment", sortable: false, cellRenderer: (params) => params.data?.shipment_id ? <Link to={`/admin/shipments/${params.data.shipment_id}`}>Detail shipment</Link> : "-" },
      ]} />}</section>}
      {tab === "cancellations" && <section className="admin-master__panel"><h2>Riwayat Pembatalan</h2>{!box.cancellationRequests?.length ? <p className="admin-master__empty">Tidak ada permintaan terkait box ini.</p> : <AdminDataGrid rows={box.cancellationRequests} columns={[
        { field: "trip_code", headerName: "Trip" }, { field: "status", headerName: "Status" },
        { headerName: "Detail", sortable: false, cellRenderer: (params) => params.data ? <Link to={`/admin/pickup-cancellations/${params.data.id}`}>Lihat</Link> : null },
      ]} />}</section>}
    </>}
    {action && box && <AdminBoxActionModal box={box} action={action} onClose={() => setAction("")} onSaved={() => { if (action === "delete") { navigate("/admin/boxes", { replace: true }); } else { setAction(""); refresh(); } }} />}
  </div>;
}
