import "./AdminMasterPage.css";
import "./AdminSupportPage.css";

import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

import PageHeader from "@/components/shared/page-header/PageHeader";

import { getAdminSequence } from "../api/adminSupportApi";
import AdminSequenceCorrectionModal from "../components/AdminSequenceCorrectionModal";

export default function AdminCodeSequenceDetailPage() {
  const { id } = useParams();
  const [sequence, setSequence] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [retry, setRetry] = useState(0);
  const [correcting, setCorrecting] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true); setError("");
    getAdminSequence(id, { signal: controller.signal })
      .then((data) => { if (!controller.signal.aborted) setSequence(data); })
      .catch((requestError) => { if (!controller.signal.aborted) setError(requestError.response?.data?.message ?? "Urutan kode gagal dimuat."); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [id, retry]);

  return <div className="admin-master admin-support">
    <PageHeader title={`Sequence #${id}`} description="Detail counter dan pemeriksaan nomor yang sudah diterbitkan." breadcrumbs={[{ label: "Urutan Kode", to: "/admin/code-sequences" }, { label: "Detail" }]} />
    {loading && <section className="admin-master__panel" role="status">Memuat urutan kode...</section>}
    {error && !loading && <section className="alert alert-danger" role="alert">{error} <button type="button" className="btn btn-sm btn-outline-danger" onClick={() => setRetry((value) => value + 1)}>Coba lagi</button></section>}
    {sequence && !loading && !error && <section className="admin-master__panel">
      <div className="admin-master__table-top"><h2>Detail counter</h2><div className="d-flex gap-2"><button type="button" className="btn btn-outline-secondary btn-sm" onClick={() => setRetry((value) => value + 1)}>Muat ulang</button><button type="button" className="btn btn-primary btn-sm" disabled={sequence.highest_issued_number === null || sequence.last_number >= 2147483647} onClick={() => setCorrecting(true)}>Koreksi counter</button></div></div>
      <dl className="admin-master__detail-grid">
        <div><dt>Jenis</dt><dd>{sequence.entity_type}</dd></div>
        <div><dt>Lokasi</dt><dd>{sequence.location ? <Link to={`/admin/locations/${sequence.location.id}`}>{sequence.location.name} ({sequence.location.code})</Link> : "Lokasi tidak ditemukan"}</dd></div>
        <div><dt>Tanggal operasional</dt><dd>{sequence.sequence_date}</dd></div>
        <div><dt>Nomor terakhir</dt><dd>{sequence.last_number}</dd></div>
        <div><dt>Nomor tertinggi diterbitkan</dt><dd>{sequence.highest_issued_number ?? "Tidak dapat diperiksa"}</dd></div>
        <div><dt>Waktu perubahan</dt><dd>{new Date(sequence.updated_at).toLocaleString("id-ID")}</dd></div>
      </dl>
      <p className="admin-master__hint">Perubahan counter hanya bisa naik. Untuk nilai nomor baru, backend mengecek kode yang sudah diterbitkan dan mencatat alasan ke audit.</p>
    </section>}
    {correcting && sequence && <AdminSequenceCorrectionModal sequence={sequence} onClose={() => setCorrecting(false)} onSaved={() => { setCorrecting(false); setRetry((value) => value + 1); }} />}
  </div>;
}
