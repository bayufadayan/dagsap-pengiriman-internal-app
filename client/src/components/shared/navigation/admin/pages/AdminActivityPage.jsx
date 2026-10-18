import "./AdminActivityPage.css";

import { useEffect, useMemo, useState } from "react";

import PageHeader from "@/components/shared/page-header/PageHeader";
import formatDateTime from "@/utils/formatDateTime";

import { getAdminAuditLogs } from "../api/adminAuditApi";
import AdminAuditDetailModal from "../components/AdminAuditDetailModal";
import AdminDataGrid from "../components/AdminDataGrid";

export default function AdminActivityPage() {
  const [query, setQuery] = useState("");
  const [action, setAction] = useState("");
  const [entityType, setEntityType] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [filters, setFilters] = useState({});
  const [page, setPage] = useState(1);
  const [retryCount, setRetryCount] = useState(0);
  const [result, setResult] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [selectedLogId, setSelectedLogId] = useState(null);

  const columns = useMemo(() => [
    {
      field: "created_at",
      headerName: "Waktu",
      minWidth: 165,
      valueFormatter: (params) => formatDateTime(params.value),
    },
    {
      headerName: "Admin",
      minWidth: 160,
      valueGetter: (params) => params.data?.actor?.name ?? params.data?.actor_user_id ?? "-",
    },
    {
      headerName: "Mewakili",
      minWidth: 145,
      valueGetter: (params) => params.data?.representedUser?.name ?? params.data?.on_behalf_of_user_id ?? "-",
    },
    { field: "action", headerName: "Tindakan", minWidth: 170 },
    { field: "entity_type", headerName: "Entitas", minWidth: 130 },
    { field: "entity_id", headerName: "ID Data", minWidth: 170 },
    {
      headerName: "Detail",
      sortable: false,
      minWidth: 105,
      maxWidth: 120,
      cellRenderer: (params) => params.data ? (
        <button
          type="button"
          className="btn btn-sm btn-outline-primary"
          onClick={() => setSelectedLogId(params.data.id)}
        >
          Lihat
        </button>
      ) : null,
    },
  ], []);

  useEffect(() => {
    const controller = new AbortController();

    async function loadLogs() {
      setIsLoading(true);
      setErrorMessage("");

      try {
        const data = await getAdminAuditLogs({ page, limit: 20, ...filters }, { signal: controller.signal });
        if (!controller.signal.aborted) setResult(data);
      } catch (error) {
        if (!controller.signal.aborted) {
          setErrorMessage(error.response?.data?.message ?? "Aktivitas admin gagal dimuat.");
        }
      } finally {
        if (!controller.signal.aborted) setIsLoading(false);
      }
    }

    loadLogs();
    return () => controller.abort();
  }, [page, filters, retryCount]);

  function handleSearch(event) {
    event.preventDefault();
    if (from && to && from > to) {
      setErrorMessage("Tanggal awal tidak boleh melewati tanggal akhir.");
      return;
    }

    setPage(1);
    setFilters({
      ...(query.trim() && { q: query.trim() }),
      ...(action.trim() && { action: action.trim() }),
      ...(entityType.trim() && { entity_type: entityType.trim() }),
      ...(from && { from }),
      ...(to && { to }),
    });
  }

  function handleReset() {
    setQuery("");
    setAction("");
    setEntityType("");
    setFrom("");
    setTo("");
    setPage(1);
    setFilters({});
  }

  const rows = result?.rows ?? [];
  const pagination = result?.pagination;

  return (
    <div className="admin-activity">
      <PageHeader
        title="Aktivitas Admin"
        description="Riwayat tindakan administratif pada seluruh lokasi dan data operasional SPID."
        breadcrumbs={[{ label: "Dashboard", to: "/admin/dashboard" }, { label: "Aktivitas Admin" }]}
      />

      <section className="admin-activity__panel" aria-label="Filter aktivitas admin">
        <form className="admin-activity__filters" onSubmit={handleSearch}>
          <label className="form-label" htmlFor="admin-audit-search">
            Cari tindakan atau ID data
            <input id="admin-audit-search" className="form-control" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Tindakan, entitas, ID..." />
          </label>
          <label className="form-label" htmlFor="admin-audit-action">
            Tindakan
            <input id="admin-audit-action" className="form-control" value={action} onChange={(event) => setAction(event.target.value)} placeholder="Contoh: shipment.create" />
          </label>
          <label className="form-label" htmlFor="admin-audit-entity">
            Jenis entitas
            <input id="admin-audit-entity" className="form-control" value={entityType} onChange={(event) => setEntityType(event.target.value)} placeholder="Contoh: shipment" />
          </label>
          <label className="form-label" htmlFor="admin-audit-from">
            Dari tanggal
            <input id="admin-audit-from" className="form-control" type="date" value={from} onChange={(event) => setFrom(event.target.value)} />
          </label>
          <label className="form-label" htmlFor="admin-audit-to">
            Sampai tanggal
            <input id="admin-audit-to" className="form-control" type="date" value={to} min={from || undefined} onChange={(event) => setTo(event.target.value)} />
          </label>
          <div className="admin-activity__filter-actions">
            <button type="submit" className="btn btn-primary">Cari</button>
            <button type="button" className="btn btn-outline-secondary" onClick={handleReset}>Reset</button>
          </div>
        </form>
      </section>

      <section className="admin-activity__panel" aria-label="Daftar aktivitas admin">
        <div className="admin-activity__table-heading">
          <div>
            <h2>Riwayat tindakan</h2>
            <p>Setiap catatan menyimpan admin asli, user yang diwakili, dan perubahan yang relevan.</p>
          </div>
          <button type="button" className="btn btn-outline-primary" disabled={isLoading} onClick={() => setRetryCount((value) => value + 1)}>
            Muat ulang
          </button>
        </div>

        {errorMessage && !isLoading ? (
          <div className="admin-activity__state" role="alert">
            <p>{errorMessage}</p>
            <button type="button" className="btn btn-outline-primary" onClick={() => setRetryCount((value) => value + 1)}>Coba lagi</button>
          </div>
        ) : (
          <>
            {!isLoading && rows.length === 0 && (
              <p className="admin-activity__empty" role="status">Belum ada aktivitas admin untuk filter ini. Catatan baru akan muncul setelah operasi administratif dicatat.</p>
            )}
            {(isLoading || rows.length > 0) && <AdminDataGrid rows={rows} columns={columns} isLoading={isLoading} />}
          </>
        )}

        {!isLoading && !errorMessage && pagination && pagination.totalPage > 0 && (
          <nav className="admin-activity__pagination" aria-label="Halaman riwayat aktivitas">
            <span>Halaman {pagination.page} dari {pagination.totalPage} ({pagination.totalData} aktivitas)</span>
            <div className="admin-activity__page-buttons">
              <button className="btn btn-outline-secondary" type="button" disabled={page <= 1} onClick={() => setPage((value) => value - 1)}>Sebelumnya</button>
              <button className="btn btn-outline-secondary" type="button" disabled={page >= pagination.totalPage} onClick={() => setPage((value) => value + 1)}>Berikutnya</button>
            </div>
          </nav>
        )}
      </section>
      {selectedLogId != null && (
        <AdminAuditDetailModal logId={selectedLogId} onClose={() => setSelectedLogId(null)} />
      )}
    </div>
  );
}
