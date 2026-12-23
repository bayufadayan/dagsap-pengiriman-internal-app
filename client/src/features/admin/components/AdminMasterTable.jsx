import { useEffect, useState } from "react";

import AdminDataGrid from "./AdminDataGrid";

export default function AdminMasterTable({ loadData, columns, filters, refreshKey = 0, emptyMessage = "Belum ada data.", onRowClicked, fillHeight = true }) {
  const [paginationState, setPaginationState] = useState({ filters, page: 1 });
  const [sorting, setSorting] = useState({ sort_by: "created_at", sort_order: "DESC" });
  const [retry, setRetry] = useState(0);
  const [request, setRequest] = useState(null);

  // Filter baru selalu dimulai dari halaman satu, tanpa perlu setState di useEffect.
  const page = paginationState.filters === filters ? paginationState.page : 1;
  const isLoading = !request ||
    request.loadData !== loadData ||
    request.filters !== filters ||
    request.sorting !== sorting ||
    request.page !== page ||
    request.retry !== retry ||
    request.refreshKey !== refreshKey;
  const result = isLoading ? null : request.result;
  const error = isLoading ? "" : request.error;
  const pagination = result?.pagination;

  useEffect(() => {
    const controller = new AbortController();

    loadData({ ...filters, ...sorting, page, limit: 20 }, { signal: controller.signal })
      .then((data) => {
        if (controller.signal.aborted) return;

        setRequest({ loadData, filters, sorting, page, retry, refreshKey, result: data, error: "" });
      })
      .catch((requestError) => {
        if (controller.signal.aborted) return;

        setRequest({
          loadData, filters, sorting, page, retry, refreshKey,
          result: null,
          error: requestError.response?.data?.message ?? "Data gagal dimuat.",
        });
      });

    return () => controller.abort();
  }, [loadData, filters, sorting, page, retry, refreshKey]);

  function handleSortChanged(event) {
    const sorted = event.api.getColumnState().find((column) => column.sort);
    const next = {
      sort_by: sorted?.colId ?? "created_at",
      sort_order: sorted?.sort === "asc" ? "ASC" : "DESC",
    };

    if (sorting.sort_by !== next.sort_by || sorting.sort_order !== next.sort_order) {
      setSorting(next);
      setPaginationState({ filters, page: 1 });
    }
  }

  return (
    <div className={`admin-master__table-wrap${fillHeight ? " admin-master__table-wrap--fill" : ""}`}>
      <div className="admin-master__table-top">
        <span>{pagination?.totalData ?? 0} data ditemukan</span>
        <button type="button" className="btn btn-sm btn-outline-primary" disabled={isLoading} onClick={() => setRetry((value) => value + 1)}>Muat ulang</button>
      </div>
      {error ? (
        <div className="alert alert-danger" role="alert">
          <p className="mb-2">{error}</p>
          <button type="button" className="btn btn-sm btn-outline-danger" onClick={() => setRetry((value) => value + 1)}>Coba lagi</button>
        </div>
      ) : (
        <>
          {!isLoading && !(result?.rows?.length > 0) && <p className="admin-master__empty" role="status">{emptyMessage}</p>}
          {(isLoading || result?.rows?.length > 0) && (
            <AdminDataGrid rows={result?.rows ?? []} columns={columns} isLoading={isLoading} onRowClicked={onRowClicked} onSortChanged={handleSortChanged} fillHeight={fillHeight} />
          )}
          {!isLoading && pagination?.totalPage > 0 && (
            <nav className="admin-master__pagination" aria-label="Navigasi halaman tabel">
              <span>Halaman {pagination.page} dari {pagination.totalPage}</span>
              <div className="d-flex gap-2">
                <button type="button" className="btn btn-outline-secondary btn-sm" disabled={page <= 1} onClick={() => setPaginationState({ filters, page: page - 1 })}>Sebelumnya</button>
                <button type="button" className="btn btn-outline-secondary btn-sm" disabled={page >= pagination.totalPage} onClick={() => setPaginationState({ filters, page: page + 1 })}>Berikutnya</button>
              </div>
            </nav>
          )}
        </>
      )}
    </div>
  );
}
