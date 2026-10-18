import "./AdminMasterPage.css";
import "./AdminSupportPage.css";

import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

import PageHeader from "@/components/shared/page-header/PageHeader";
import { deleteAdminImage, getAdminImage } from "../api/adminSupportApi";

export default function AdminImageDetailPage() {
  const { id } = useParams();
  const [image, setImage] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [reason, setReason] = useState("");
  const [saving, setSaving] = useState(false);
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true); setError("");
    getAdminImage(id, { signal: controller.signal })
      .then((data) => { if (!controller.signal.aborted) setImage(data); })
      .catch((requestError) => { if (!controller.signal.aborted) setError(requestError.response?.data?.message ?? "Gambar gagal dimuat."); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [id, retry]);

  async function removeImage(event) {
    event.preventDefault();
    if (!window.confirm("Soft-delete gambar ini? File fisiknya akan tetap disimpan.")) return;
    setSaving(true); setActionError("");
    try {
      await deleteAdminImage(id, reason);
      setReason(""); setRetry((value) => value + 1);
    } catch (requestError) {
      setActionError(requestError.response?.data?.message ?? "Gambar gagal dihapus.");
    } finally { setSaving(false); }
  }

  return <div className="admin-master admin-support">
    <PageHeader title={`Detail Gambar #${id}`} description="Informasi file dan penggunaan dalam proses pengiriman." breadcrumbs={[{ label: "Galeri Foto", to: "/admin/image-gallery" }, { label: "Detail" }]} />
    {loading && <section className="admin-master__panel" role="status">Memuat detail gambar...</section>}
    {error && !loading && <section className="alert alert-danger" role="alert">{error} <button className="btn btn-outline-danger btn-sm" type="button" onClick={() => setRetry((value) => value + 1)}>Coba lagi</button></section>}
    {image && !loading && !error && <>
      <section className="admin-master__panel">
        {image.image_url?.startsWith("http") && <a href={image.image_url} target="_blank" rel="noopener noreferrer" aria-label="Lihat gambar resolusi penuh"><img className="admin-support__preview" src={image.image_url} alt={`Pratinjau ${image.file_name}`} /></a>}
        <dl className="admin-master__detail-grid">
          <div><dt>Nama file</dt><dd>{image.file_name}</dd></div>
          <div><dt>Source type</dt><dd>{image.source_type}</dd></div>
          <div><dt>Uploader</dt><dd>{image.uploadedBy ? <Link to={`/admin/users/${image.uploadedBy.id}`}>{image.uploadedBy.name}</Link> : "Tidak diketahui"}</dd></div>
          <div><dt>Ukuran</dt><dd>{image.file_size ? `${(Number(image.file_size) / 1024).toFixed(0)} KB` : "-"}</dd></div>
          <div><dt>Diunggah</dt><dd>{new Date(image.created_at).toLocaleString("id-ID")}</dd></div>
          <div><dt>Status</dt><dd>{image.deleted_at ? "Dihapus (soft-delete)" : "Aktif"}</dd></div>
          <div><dt>Referensi</dt><dd>{image.source_row_id ?? "Belum terhubung"}</dd></div>
          {image.source?.shipment_id && <div><dt>Shipment</dt><dd><Link to={`/admin/shipments/${image.source.shipment_id}`}>Lihat shipment</Link></dd></div>}
          {image.source?.kind === "delivery_proof" && <div><dt>Bukti pengiriman</dt><dd><Link to={`/admin/delivery-proofs/${image.source.id}`}>Lihat bukti</Link></dd></div>}
          {image.source?.kind === "driver_trip" && <div><dt>Driver Trip</dt><dd><Link to={`/admin/driver-trips/${image.source.id}`}>{image.source.name}</Link></dd></div>}
        </dl>
      </section>
      {image.can_delete && <section className="admin-master__panel"><h2>Soft-delete gambar</h2><p className="text-muted small">Hanya gambar yang belum dipakai yang bisa dinonaktifkan. File fisik tidak dihapus dari server penyimpanan.</p><form className="admin-support__form" onSubmit={removeImage}>{actionError && <p className="alert alert-danger" role="alert">{actionError}</p>}<label>Alasan (minimal 10 karakter)<textarea className="form-control" rows={3} required minLength={10} maxLength={1000} value={reason} onChange={(event) => setReason(event.target.value)} /></label><button type="submit" className="btn btn-outline-danger align-self-start" disabled={saving}>{saving ? "Memproses..." : "Hapus dari galeri"}</button></form></section>}
      {!image.can_delete && <section className="admin-master__panel"><p className="mb-0 text-muted">Penghapusan tidak tersedia karena gambar telah digunakan atau sudah dinonaktifkan.</p></section>}
    </>}
  </div>;
}
