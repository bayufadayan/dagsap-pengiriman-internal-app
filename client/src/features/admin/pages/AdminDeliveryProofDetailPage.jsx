import "./AdminMasterPage.css";
import "./AdminSupportPage.css";

import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

import PageHeader from "@/components/shared/page-header/PageHeader";

import { getAdminProof } from "../api/adminSupportApi";
import AdminProofActionModal from "../components/AdminProofActionModal";

export default function AdminDeliveryProofDetailPage() {
  const { id } = useParams();
  const [proof, setProof] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [retry, setRetry] = useState(0);
  const [action, setAction] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true); setError("");
    getAdminProof(id, { signal: controller.signal })
      .then((data) => { if (!controller.signal.aborted) setProof(data); })
      .catch((requestError) => { if (!controller.signal.aborted) setError(requestError.response?.data?.message ?? "Bukti gagal dimuat."); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [id, retry]);

  const isReplaced = proof?.reviews?.some((item) => item.decision === "replaced");

  return <div className="admin-master admin-support">
    <PageHeader title={`Delivery Proof #${id}`} description="Riwayat pemeriksaan dan koreksi bukti dengan arsip asli yang tetap terjaga." breadcrumbs={[{ label: "Bukti Pengiriman", to: "/admin/delivery-proofs" }, { label: "Detail" }]} />
    {loading && <section className="admin-master__panel" role="status">Memuat bukti pengiriman...</section>}
    {error && !loading && <section className="alert alert-danger" role="alert">{error} <button className="btn btn-sm btn-outline-danger" type="button" onClick={() => setRetry((value) => value + 1)}>Coba lagi</button></section>}
    {proof && !loading && !error && <>
      <section className="admin-master__panel">
        <div className="admin-master__table-top"><h2>Foto bukti</h2><div className="d-flex flex-wrap gap-2">
          <button type="button" className="btn btn-outline-secondary btn-sm" onClick={() => setRetry((value) => value + 1)}>Muat ulang</button>
          <button type="button" className="btn btn-outline-primary btn-sm" disabled={isReplaced} onClick={() => setAction("approved")}>Setujui</button>
          <button type="button" className="btn btn-outline-warning btn-sm" disabled={isReplaced} onClick={() => setAction("rejected")}>Tandai bermasalah</button>
          <button type="button" className="btn btn-outline-primary btn-sm" disabled={isReplaced} onClick={() => setAction("correct")}>Ganti bukti</button>
        </div></div>
        {proof.file_url?.startsWith("http") && <a href={proof.file_url} target="_blank" rel="noopener noreferrer" aria-label="Lihat bukti lengkap"><img src={proof.file_url} className="admin-support__preview" alt={`Foto bukti pengiriman #${id}`} /></a>}
        <dl className="admin-master__detail-grid">
          <div><dt>Shipment</dt><dd>{proof.shipment ? <Link to={`/admin/shipments/${proof.shipment.id}`}>{proof.shipment.code}</Link> : "-"}</dd></div>
          <div><dt>Uploader</dt><dd>{proof.uploadedBy ? <Link to={`/admin/users/${proof.uploadedBy.id}`}>{proof.uploadedBy.name}</Link> : "Sistem"}</dd></div>
          <div><dt>Waktu</dt><dd>{new Date(proof.created_at).toLocaleString("id-ID")}</dd></div>
          <div><dt>Status review</dt><dd>{proof.latest_review?.decision ?? "Belum diperiksa"}</dd></div>
          <div><dt>Catatan</dt><dd>{proof.notes ?? "-"}</dd></div>
        </dl>
        {isReplaced && <p className="alert alert-info mt-3">Bukti ini telah diganti. Untuk review atau koreksi lanjutan, buka bukti penggantinya.</p>}
      </section>
      <section className="admin-master__panel"><h2>Riwayat pemeriksaan</h2>
        {!proof.reviews?.length && <p className="admin-master__empty">Belum ada review administratif.</p>}
        {proof.reviews?.length > 0 && <div className="admin-support__history">{proof.reviews.map((review) => <div className="admin-support__history-row" key={review.id}>
          <div className="d-flex gap-2 flex-wrap align-items-center"><strong>{review.decision}</strong><span className="text-muted small">{new Date(review.created_at).toLocaleString("id-ID")}</span></div>
          <div className="small text-muted">Oleh {review.reviewedBy?.name ?? "Admin"}</div><p className="mb-1">{review.reason}</p>
          {review.replacementProof && <Link to={`/admin/delivery-proofs/${review.replacementProof.id}`}>Lihat bukti pengganti #{review.replacementProof.id}</Link>}
        </div>)}</div>}
      </section>
    </>}
    {proof && action && <AdminProofActionModal key={action} proof={proof} action={action} onClose={() => setAction("")} onSaved={() => { setAction(""); setRetry((value) => value + 1); }} />}
  </div>;
}
