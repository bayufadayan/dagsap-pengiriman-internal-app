import "./AdminMasterPage.css";
import "./AdminSupportPage.css";
import "./AdminImageGalleryPage.css";

import { useCallback, useState } from "react";
import { Link } from "react-router-dom";

import PageHeader from "@/components/shared/page-header/PageHeader";

import { getAdminImages } from "../api/adminSupportApi";
import AdminImageUploadModal from "../components/AdminImageUploadModal";
import AdminManualUploadModal from "../components/AdminManualUploadModal";
import AdminMasterTable from "../components/AdminMasterTable";

export default function AdminImageGalleryPage() {
  const [query, setQuery] = useState("");
  const [sourceType, setSourceType] = useState("");
  const [deleted, setDeleted] = useState("false");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [filters, setFilters] = useState({ is_deleted: "false" });
  const [showUpload, setShowUpload] = useState(false);
  const [showManualUpload, setShowManualUpload] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const loadData = useCallback((params, options) => getAdminImages(params, options), []);

  const columns = [
    { field: "id", headerName: "ID", maxWidth: 110 },
    { field: "file_name", headerName: "File", minWidth: 240 },
    { field: "source_type", headerName: "Jenis", minWidth: 160, sortable: false },
    { headerName: "Uploader", valueGetter: (params) => params.data?.uploadedBy?.name ?? "-", sortable: false },
    { headerName: "Terhubung", valueGetter: (params) => params.data?.source_row_id ? "Ya" : "Belum", sortable: false },
    { headerName: "Ukuran", valueGetter: (params) => params.data?.file_size ? `${(Number(params.data.file_size) / 1024).toFixed(0)} KB` : "-", sortable: false },
    { field: "created_at", headerName: "Diunggah", minWidth: 190, valueFormatter: (params) => params.value ? new Date(params.value).toLocaleString("id-ID") : "-" },
    { headerName: "Status", sortable: false, valueGetter: (params) => params.data?.deleted_at ? "Dihapus" : "Aktif" },
    { headerName: "Detail", sortable: false, minWidth: 110, cellRenderer: (params) => params.data ? <Link className="btn btn-outline-primary btn-sm" to={`/admin/image-gallery/${params.data.id}`}>Buka</Link> : null },
  ];

  function search(event) {
    event.preventDefault();
    setFilters(Object.fromEntries(Object.entries({ q: query.trim(), source_type: sourceType, is_deleted: deleted, from, to }).filter(([, value]) => value)));
  }
  function reset() {
    setQuery(""); setSourceType(""); setDeleted("false"); setFrom(""); setTo("");
    setFilters({ is_deleted: "false" });
  }

  return <div className="admin-master admin-master--fill admin-support">
    <PageHeader title="Galeri File" description="Tinjau file, pemilik, dan referensi operasional. File yang sudah digunakan dilindungi." breadcrumbs={[{ label: "Dashboard", to: "/admin/dashboard" }, { label: "Galeri File" }]} />
    <section className="admin-master__panel admin-master__panel--table">
      <div className="admin-master__table-top"><h2>Seluruh gambar</h2><div className="admin-gallery__upload-actions"><button type="button" className="btn btn-outline-primary" onClick={() => setShowManualUpload(true)}>Upload Manual</button><button type="button" className="btn btn-primary" onClick={() => setShowUpload(true)}>Upload gambar</button></div></div>
      <form className="admin-master__filters" onSubmit={search}>
        <label>Nama file<input className="form-control" placeholder="Cari nama file" value={query} onChange={(event) => setQuery(event.target.value)} /></label>
        <label>Jenis<select className="form-select" value={sourceType} onChange={(event) => setSourceType(event.target.value)}><option value="">Semua jenis</option><option value="manual">Manual</option><option value="shipment_item">Shipment Item</option><option value="delivery_proof">Delivery Proof</option><option value="executive_pickup_proof">Executive Pickup Proof</option><option value="ba_template">Template BA</option><option value="user_signature">Tanda Tangan User</option></select></label>
        <label>Status<select className="form-select" value={deleted} onChange={(event) => setDeleted(event.target.value)}><option value="">Semua</option><option value="false">Aktif</option><option value="true">Dihapus</option></select></label>
        <label>Dari<input className="form-control" type="date" value={from} onChange={(event) => setFrom(event.target.value)} /></label>
        <label>Sampai<input className="form-control" type="date" value={to} min={from || undefined} onChange={(event) => setTo(event.target.value)} /></label>
        <div className="admin-master__filter-actions"><button className="btn btn-primary" type="submit">Terapkan</button><button className="btn btn-outline-secondary" type="button" onClick={reset}>Reset</button></div>
      </form>
      <AdminMasterTable loadData={loadData} columns={columns} filters={filters} refreshKey={refreshKey} emptyMessage="Tidak ada gambar yang cocok dengan filter." />
    </section>
    {showUpload && <AdminImageUploadModal onClose={() => setShowUpload(false)} onSaved={() => { setShowUpload(false); setRefreshKey((value) => value + 1); }} />}
    {showManualUpload && <AdminManualUploadModal onClose={() => setShowManualUpload(false)} onSaved={() => setRefreshKey((value) => value + 1)} />}
  </div>;
}
