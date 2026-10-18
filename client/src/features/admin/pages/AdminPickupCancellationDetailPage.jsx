import "./AdminMasterPage.css";
import "./AdminOperationsPage.css";

import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

import PageHeader from "@/components/shared/page-header/PageHeader";

import { getAdminCancellation, reviewAdminCancellation } from "../api/adminOperationsApi";

export default function AdminPickupCancellationDetailPage() {
  const { id } = useParams();
  const [request, setRequest] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [decision, setDecision] = useState("");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [actionError, setActionError] = useState("");
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true); setError("");
    getAdminCancellation(id, { signal: controller.signal })
      .then((data) => { if (!controller.signal.aborted) setRequest(data); })
      .catch((requestError) => { if (!controller.signal.aborted) setError(requestError.response?.data?.message ?? "Permintaan gagal dimuat."); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [id, retry]);

  async function submit(event) {
    event.preventDefault(); setSaving(true); setActionError("");
    try {
      await reviewAdminCancellation(id, decision, notes);
      setDecision(""); setNotes(""); setRetry((old) => old + 1);
    } catch (requestError) {
      setActionError(requestError.response?.data?.message ?? "Keputusan gagal disimpan.");
    } finally { setSaving(false); }
  }

  return <div className="admin-master admin-operations">
    <PageHeader title="Detail Pembatalan Pickup" description="Keputusan dibuat berdasarkan status terkini di server, bukan hanya data yang tampil." breadcrumbs={[{ label: "Pembatalan Pickup", to: "/admin/pickup-cancellations" }, { label: "Detail" }]} />
    {loading && <section className="admin-master__panel" role="status">Memuat permintaan...</section>}
    {error && !loading && <section className="admin-master__panel" role="alert">{error} <button className="btn btn-sm btn-outline-primary" onClick={() => setRetry((old) => old + 1)} type="button">Coba lagi</button></section>}
    {!loading && !error && request && <>
      <section className="admin-master__panel"><div className="admin-master__table-top"><h2>{request.trip_code}</h2><button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => setRetry((old) => old + 1)}>Muat ulang</button></div>
        <dl className="admin-master__detail-grid">
          <div><dt>Status permintaan</dt><dd>{request.status}</dd></div>
          <div><dt>Trip</dt><dd>{request.driverTrip ? <Link to={`/admin/driver-trips/${request.driverTrip.id}`}>{request.driverTrip.code}</Link> : `${request.trip_code} (assignment tidak aktif)`}</dd></div>
          <div><dt>Box</dt><dd>{request.box ? <Link to={`/admin/boxes/${request.box.id}`}>{request.box.code}</Link> : "-"}</dd></div>
          <div><dt>Driver</dt><dd>{request.driver ? <Link to={`/admin/users/${request.driver.id}`}>{request.driver.name}</Link> : "-"}</dd></div>
          <div><dt>Pengaju</dt><dd>{request.requestedBy?.name ?? "-"}</dd></div>
          <div><dt>Diajukan</dt><dd>{request.requested_at ? new Date(request.requested_at).toLocaleString("id-ID") : "-"}</dd></div>
          <div><dt>Reviewer</dt><dd>{request.reviewedBy?.name ?? "Belum"}</dd></div>
          <div><dt>Waktu review</dt><dd>{request.reviewed_at ? new Date(request.reviewed_at).toLocaleString("id-ID") : "Belum"}</dd></div>
        </dl>
        <h3 className="admin-operations__heading">Alasan permintaan</h3><p>{request.reason}</p>
        {request.review_notes && <><h3 className="admin-operations__heading">Catatan keputusan</h3><p>{request.review_notes}</p></>}
      </section>
      {request.status === "pending" && <section className="admin-master__panel">
        <h2>Review pembatalan</h2>
        <p className="admin-master__hint mb-3">Menyetujui akan membatalkan assignment hanya jika trip belum berangkat dan box belum di-pickup. Menolak tidak mengubah status trip atau box.</p>
        {actionError && <p className="alert alert-danger" role="alert">{actionError}</p>}
        <form onSubmit={submit} className="admin-operations__form">
          <label>Keputusan<select required className="form-select" value={decision} onChange={(event) => setDecision(event.target.value)}><option value="">Pilih keputusan</option><option value="approve">Setujui pembatalan</option><option value="reject">Tolak permintaan</option></select></label>
          <label>Alasan keputusan<textarea className="form-control" minLength={10} maxLength={1000} required rows={3} value={notes} onChange={(event) => setNotes(event.target.value)} /></label>
          <div><button type="submit" className={`btn ${decision === "approve" ? "btn-danger" : "btn-primary"}`} disabled={!decision || saving}>{saving ? "Menyimpan..." : "Simpan keputusan"}</button></div>
        </form>
      </section>}
    </>}
  </div>;
}
