import "./AdminMasterPage.css";
import "./AdminShipmentPage.css";

import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

import PageHeader from "@/components/shared/page-header/PageHeader";

import { getAdminShipment } from "../api/adminShipmentApi";
import AdminDataGrid from "../components/AdminDataGrid";
import AdminShipmentActionModal from "../components/AdminShipmentActionModal";
import AdminShipmentEditModal from "../components/AdminShipmentEditModal";
import AdminShipmentItemModal from "../components/AdminShipmentItemModal";
import AdminTrackingEventModal from "../components/AdminTrackingEventModal";

export default function AdminShipmentDetailPage() {
  const { id } = useParams();
  const [shipment, setShipment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);
  const [tab, setTab] = useState("summary");
  const [editing, setEditing] = useState(false);
  const [itemAction, setItemAction] = useState(null);
  const [action, setAction] = useState("");
  const [trackingId, setTrackingId] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true); setError("");
    getAdminShipment(id, { signal: controller.signal })
      .then((data) => { if (!controller.signal.aborted) setShipment(data); })
      .catch((requestError) => { if (!controller.signal.aborted) setError(requestError.response?.data?.message ?? "Detail pengiriman gagal dimuat."); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [id, retry]);

  function refresh() { setRetry((current) => current + 1); }
  function onActionDone() { setAction(""); setEditing(false); setItemAction(null); refresh(); }

  const tabs = [
    ["summary", "Ringkasan"], ["items", `Items (${shipment?.items?.length ?? 0})`],
    ["boxes", `Box (${shipment?.boxShipments?.length ?? 0})`],
    ["tracking", `Tracking (${shipment?.trackingLogs?.length ?? 0})`],
    ["proof", `Delivery Proof (${shipment?.deliveryProofs?.length ?? 0})`],
    ["related", "Kiriman Terkait"],
  ];
  const canEditItems = shipment?.status === "pending" && !shipment?.current_box_id && !shipment?.current_driver_trip_id && !(shipment?.boxShipments?.length > 0);
  const canCancel = shipment && !["cancelled", "delivered"].includes(shipment.status) &&
    shipment.current_location_id === shipment.origin_location_id && !shipment.current_driver_trip_id;
  const canConfirm = shipment?.status === "at_destination" && shipment?.recipient_id && !shipment?.confirmed_at &&
    shipment.current_location_id === shipment.destination_location_id && !shipment.current_box_id && !shipment.current_driver_trip_id;
  const canForce = shipment && shipment.recipient_id && !shipment.confirmed_at && !["cancelled", "delivered"].includes(shipment.status);

  return (
    <div className="admin-master admin-shipment">
      <PageHeader title={shipment?.code ?? "Detail Shipment"} description="Rincian kiriman, relasi operasional, riwayat, serta koreksi administratif terkontrol." breadcrumbs={[{ label: "Shipments", to: "/admin/shipments" }, { label: "Detail Shipment" }]} />
      {loading && <section className="admin-master__panel" role="status">Memuat detail shipment...</section>}
      {error && !loading && <section className="admin-master__panel" role="alert">{error} <button type="button" className="btn btn-outline-primary btn-sm" onClick={refresh}>Coba lagi</button></section>}
      {!loading && !error && shipment && <>
        <section className="admin-master__panel">
          <div className="admin-master__table-top">
            <div className="admin-shipment__heading"><h2>Informasi Pengiriman</h2><span className="admin-shipment__status">{shipment.status}</span></div>
            <div className="admin-shipment__actions">
              <button type="button" className="btn btn-sm btn-outline-primary" onClick={() => setEditing(true)}>Edit data</button>
              <button type="button" className="btn btn-sm btn-outline-danger" disabled={!canCancel} onClick={() => setAction("cancel")}>Batalkan</button>
              <button type="button" className="btn btn-sm btn-outline-primary" disabled={!canConfirm} onClick={() => setAction("confirm")}>Konfirmasi</button>
              <button type="button" className="btn btn-sm btn-outline-secondary" disabled={!canForce} onClick={() => setAction("force-confirm")}>Konfirmasi manual</button>
              <button type="button" className="btn btn-sm btn-outline-secondary" onClick={refresh}>Muat ulang</button>
            </div>
          </div>
          <dl className="admin-master__detail-grid">
            <div><dt>Kode</dt><dd>{shipment.code}</dd></div>
            <div><dt>Status</dt><dd>{shipment.status}</dd></div>
            <div><dt>Kategori</dt><dd>{shipment.shipment_category}</dd></div>
            <div><dt>Dibuat pada</dt><dd>{new Date(shipment.created_at).toLocaleString("id-ID")}</dd></div>
            <div><dt>Pembuat</dt><dd>{shipment.createdBy ? <Link to={`/admin/users/${shipment.createdBy.id}`}>{shipment.createdBy.name}</Link> : "Tidak tercatat"}</dd></div>
            <div><dt>Lokasi saat ini</dt><dd>{shipment.currentLocation ? <Link to={`/admin/locations/${shipment.currentLocation.id}`}>{shipment.currentLocation.name}</Link> : "-"}</dd></div>
          </dl>
        </section>
        <nav className="admin-master__tabs" aria-label="Detail pengiriman">
          {tabs.map(([key, label]) => <button key={key} type="button" aria-current={tab === key ? "page" : undefined} className={`btn btn-sm ${tab === key ? "btn-primary" : "btn-outline-secondary"}`} onClick={() => setTab(key)}>{label}</button>)}
        </nav>
        {tab === "summary" && <section className="admin-master__panel">
          <h2>Pengirim dan penerima</h2>
          <dl className="admin-master__detail-grid">
            <div><dt>Pengirim</dt><dd>{shipment.sender ? <Link to={`/admin/users/${shipment.sender.id}`}>{shipment.sender_name}</Link> : shipment.sender_name}</dd></div>
            <div><dt>Telepon pengirim</dt><dd>{shipment.sender_phone || "-"}</dd></div>
            <div><dt>Penerima</dt><dd>{shipment.recipient ? <Link to={`/admin/users/${shipment.recipient.id}`}>{shipment.recipient_name}</Link> : shipment.recipient_name}</dd></div>
            <div><dt>Telepon penerima</dt><dd>{shipment.recipient_phone || "-"}</dd></div>
            <div><dt>Alias</dt><dd>{shipment.recipient_alias || "-"}</dd></div>
            <div><dt>Asal</dt><dd>{shipment.originLocation ? <Link to={`/admin/locations/${shipment.originLocation.id}`}>{shipment.originLocation.name}</Link> : "-"}</dd></div>
            <div><dt>Tujuan</dt><dd>{shipment.destinationLocation ? <Link to={`/admin/locations/${shipment.destinationLocation.id}`}>{shipment.destinationLocation.name}</Link> : "-"}</dd></div>
            <div><dt>Box saat ini</dt><dd>{shipment.currentBox ? <Link to={`/admin/boxes/${shipment.currentBox.id}`}>{shipment.currentBox.code}</Link> : "Tidak ada"}</dd></div>
            <div><dt>Trip saat ini</dt><dd>{shipment.currentDriverTrip ? <Link to={`/admin/driver-trips/${shipment.currentDriverTrip.id}`}>{shipment.currentDriverTrip.code}</Link> : "Tidak ada"}</dd></div>
            <div><dt>Pulang-pergi</dt><dd>{shipment.is_round_trip ? "Ya" : "Tidak"}</dd></div>
            <div><dt>Dikonfirmasi</dt><dd>{shipment.confirmed_at ? new Date(shipment.confirmed_at).toLocaleString("id-ID") : "Belum"}</dd></div>
            <div><dt>Catatan</dt><dd>{shipment.notes || "-"}</dd></div>
          </dl>
          <p className="admin-master__hint"><Link to="/admin/activity">Lihat audit aktivitas administratif</Link> untuk memeriksa siapa yang melakukan koreksi atau tindakan atas nama pengguna.</p>
        </section>}
        {tab === "items" && <section className="admin-master__panel">
          <div className="admin-master__table-top"><h2>Daftar item</h2><button className="btn btn-primary btn-sm" type="button" disabled={!canEditItems} title={!canEditItems ? "Item hanya dapat diedit saat pending dan belum pernah masuk box" : undefined} onClick={() => setItemAction({ action: "create" })}>Tambah item</button></div>
          {!canEditItems && <p className="text-muted small">Item telah masuk proses operasional. Perubahan fisik harus ditangani melalui workflow, bukan diedit langsung.</p>}
          {!shipment.items?.length && <p className="admin-master__empty">Belum ada item pada kiriman ini.</p>}
          {!!shipment.items?.length && <AdminDataGrid rows={shipment.items} columns={[
            { field: "position", headerName: "No", maxWidth: 90 }, { field: "item_name", headerName: "Nama item", minWidth: 200 },
            { field: "quantity", headerName: "Jumlah", maxWidth: 115 },
            { field: "description", headerName: "Deskripsi", minWidth: 200 },
            { headerName: "Foto", sortable: false, minWidth: 115, cellRenderer: (params) => params.data?.img_item_url ? <a href={params.data.img_item_url} target="_blank" rel="noopener noreferrer">Buka foto</a> : "-" },
            { headerName: "Aksi", sortable: false, minWidth: 170, cellRenderer: (params) => <div className="d-flex gap-1 align-items-center h-100"><button className="btn btn-sm btn-outline-primary" disabled={!canEditItems} type="button" onClick={() => setItemAction({ action: "edit", item: params.data })}>Edit</button><button className="btn btn-sm btn-outline-danger" disabled={!canEditItems || shipment.items.length <= 1} type="button" onClick={() => setItemAction({ action: "delete", item: params.data })}>Hapus</button></div> },
          ]} />}
        </section>}
        {tab === "boxes" && <section className="admin-master__panel"><h2>Riwayat Box</h2>
          {!shipment.boxShipments?.length ? <p className="admin-master__empty">Kiriman belum pernah dimasukkan ke box.</p> : <AdminDataGrid rows={shipment.boxShipments} columns={[
            { headerName: "Kode box", sortable: false, minWidth: 180, cellRenderer: (params) => params.data?.box ? <Link to={`/admin/boxes/${params.data.box.id}`}>{params.data.box.code}</Link> : "-" },
            { headerName: "Status Box", valueGetter: (params) => params.data?.box?.status ?? "-" },
            { field: "source", headerName: "Sumber" },
            { field: "added_at", headerName: "Masuk", valueFormatter: (params) => params.value ? new Date(params.value).toLocaleString("id-ID") : "-" },
            { field: "removed_at", headerName: "Keluar", valueFormatter: (params) => params.value ? new Date(params.value).toLocaleString("id-ID") : "Masih terkait" },
          ]} />}
          <p className="admin-master__hint">Buka detail box untuk melihat isi, assignment, dan tindakan operasional yang tersedia.</p>
        </section>}
        {tab === "tracking" && <section className="admin-master__panel">
          <div className="admin-master__table-top"><h2>Timeline tracking</h2><Link className="btn btn-outline-primary btn-sm" to={`/admin/tracking?shipment_id=${encodeURIComponent(id)}`}>Semua event</Link></div>
          {!shipment.trackingLogs?.length ? <p className="admin-master__empty">Belum ada event tracking.</p> : <div className="admin-shipment__events">{shipment.trackingLogs.map((event) => <div className="admin-shipment__event" key={event.id}>
            <div className="admin-shipment__event-meta"><strong>{event.title ?? event.event_type}</strong><span>{new Date(event.created_at).toLocaleString("id-ID")}</span></div>
            <p>{event.description || "Tidak ada deskripsi"}</p><small>{event.actor?.name ?? "Sistem"} · {event.shipment_status ?? "-"}</small>
            <button type="button" className="btn btn-link btn-sm p-0 align-self-start" onClick={() => setTrackingId(event.id)}>Lihat event dan catatan koreksi</button>
          </div>)}</div>}
        </section>}
        {tab === "proof" && <section className="admin-master__panel"><h2>Delivery Proof</h2>
          {!shipment.deliveryProofs?.length ? <p className="admin-master__empty">Belum tersedia foto bukti penerimaan.</p> : <div className="admin-shipment__proof-list">{shipment.deliveryProofs.map((proof) => <article className="admin-shipment__proof" key={proof.id}>
            <strong>Bukti #{proof.id}</strong><span>{proof.uploadedBy?.name ?? "Uploader tidak diketahui"}</span><span>{proof.created_at ? new Date(proof.created_at).toLocaleString("id-ID") : "-"}</span><p>{proof.notes || "Tanpa catatan"}</p>
            <Link to={`/admin/delivery-proofs/${proof.id}`}>Kelola bukti</Link>
            {proof.file_url && <a href={proof.file_url} target="_blank" rel="noopener noreferrer">Lihat foto</a>}
          </article>)}</div>}
          <p className="admin-master__hint">Bukti dapat ditinjau dan dikoreksi lewat halaman detailnya tanpa menghapus histori asli.</p>
        </section>}
        {tab === "related" && <section className="admin-master__panel"><h2>Kiriman terkait</h2>
          <div className="admin-shipment__related"><strong>Parent shipment</strong>{shipment.parentShipment ? <Link to={`/admin/shipments/${shipment.parentShipment.id}`}>{shipment.parentShipment.code}</Link> : <span>Tidak ada</span>}</div>
          <h3 className="admin-shipment__subheading">Kiriman pulang/perjalanan lanjutan</h3>
          {!shipment.returnShipments?.length ? <p className="admin-master__empty">Belum ada kiriman turunan.</p> : shipment.returnShipments.map((child) => <p key={child.id}><Link to={`/admin/shipments/${child.id}`}>{child.code}</Link> · {child.status}</p>)}
        </section>}
      </>}
      {editing && shipment && <AdminShipmentEditModal shipment={shipment} onClose={() => setEditing(false)} onSaved={onActionDone} />}
      {itemAction && shipment && <AdminShipmentItemModal shipment={shipment} action={itemAction.action} item={itemAction.item} onClose={() => setItemAction(null)} onSaved={onActionDone} />}
      {action && shipment && <AdminShipmentActionModal shipment={shipment} action={action} onClose={() => setAction("")} onSaved={onActionDone} />}
      {trackingId && <AdminTrackingEventModal id={trackingId} onClose={() => setTrackingId(null)} />}
    </div>
  );
}
