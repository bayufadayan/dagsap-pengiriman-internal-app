import "./AdminUpdatesPage.css";

import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";

import PageHeader from "@/components/shared/page-header/PageHeader";
import AdminDataGrid from "@/features/admin/components/AdminDataGrid";

import { getAdminUpdates } from "../api/updatesApi";
import AdminUpdateLink from "../components/AdminUpdateLink";
import UpdatePagination from "../components/UpdatePagination";
import UpdateState from "../components/UpdateState";
import {
  CONTENT_SECTIONS,
  formatUpdateTime,
  getEffectiveState,
  readUpdatesQuery,
  UPDATE_STATES,
} from "../helper/updatesHelper";
import useUpdateRequest from "../hooks/useUpdateRequest";

export default function AdminUpdatesPage() {
  const [search, setSearch] = useSearchParams();
  const [retry, setRetry] = useState(0);
  const query = readUpdatesQuery(search, true);
  const result = useUpdateRequest(getAdminUpdates, query, retry, 350);
  const columns = [
    {
      field: "version",
      cellRenderer: AdminUpdateLink,
      headerName: "Versi",
      minWidth: 140,
      valueFormatter: ({ value }) => `v${value}`,
    },
    { field: "title", headerName: "Judul", minWidth: 240, flex: 1 },
    {
      field: "target_roles",
      headerName: "Target role",
      minWidth: 190,
      valueFormatter: ({ value }) =>
        value
          ?.map((role) =>
            role === "all" ? "Semua Role" : CONTENT_SECTIONS.find(({ key }) => key === role)?.label,
          )
          .join(", "),
    },
    {
      field: "publication_state",
      headerName: "Status efektif",
      minWidth: 140,
      valueFormatter: ({ data }) => (data ? UPDATE_STATES[getEffectiveState(data)] : ""),
    },
    {
      field: "publish_at",
      headerName: "Publikasi (WIB)",
      minWidth: 210,
      valueFormatter: ({ value }) => formatUpdateTime(value),
    },
    { field: "created_by.name", headerName: "Pembuat", minWidth: 160 },
    {
      field: "created_at",
      headerName: "Dibuat (WIB)",
      minWidth: 210,
      valueFormatter: ({ value }) => formatUpdateTime(value),
    },
    { headerName: "Aksi", minWidth: 120, maxWidth: 130, cellRenderer: AdminUpdateLink },
  ].map((column) => ({ ...column, sortable: false }));
  function changeQuery(changes) {
    setSearch(
      (current) => {
        const next = new URLSearchParams(current);
        for (const [key, value] of Object.entries(changes)) {
          if (value === "") next.delete(key);
          else next.set(key, value);
        }
        return next;
      },
      { replace: true },
    );
  }
  return (
    <div className="admin-updates-page">
      <PageHeader
        title="Manajemen Pembaruan"
        description="Kelola release notes, audience, dan jadwal publikasi SPID."
        breadcrumbs={[{ label: "Dashboard", to: "/admin/dashboard" }, { label: "Pembaruan" }]}
        action={
          <Link className="btn btn-primary" to="/admin/updates/new">
            Tambah Pembaruan
          </Link>
        }
      />
      <section className="admin-updates-page__panel" aria-label="Daftar pembaruan admin">
        <div className="admin-updates-page__filters">
          <label>
            Cari versi atau judul
            <input
              className="form-control"
              type="search"
              maxLength={120}
              value={search.get("q") ?? ""}
              onChange={(event) => changeQuery({ q: event.target.value, page: "1" })}
            />
          </label>
          <label>
            Status efektif
            <select
              className="form-select"
              value={query.status ?? ""}
              onChange={(event) => changeQuery({ status: event.target.value, page: "1" })}
            >
              <option value="">Semua status</option>
              {Object.entries(UPDATE_STATES).map(([key, label]) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <button className="btn btn-outline-secondary" type="button" onClick={() => setSearch({})}>
            Reset filter
          </button>
          <button
            className="btn btn-outline-primary"
            type="button"
            disabled={result.isLoading}
            onClick={() => setRetry((value) => value + 1)}
          >
            Muat ulang
          </button>
        </div>
        <p className="admin-updates-page__hint">
          Urutan berdasarkan waktu dibuat terbaru. Sorting kolom tidak tersedia.
        </p>
        {result.isLoading || result.error || !result.data?.rows.length ? (
          <UpdateState
            isLoading={result.isLoading}
            error={result.error}
            onRetry={() => setRetry((value) => value + 1)}
            emptyMessage="Belum ada pembaruan yang cocok. Periksa filter atau buat draft baru."
          />
        ) : (
          <AdminDataGrid rows={result.data.rows} columns={columns} />
        )}
        {!result.isLoading && !result.error && (
          <UpdatePagination
            pagination={result.data?.pagination}
            onChange={(page) => changeQuery({ page: String(page) })}
          />
        )}
      </section>
    </div>
  );
}
