import { useCallback, useMemo, useRef, useState } from "react";
import { AgGridReact } from "ag-grid-react";
import "ag-grid-community/styles/ag-grid.css";
// import "ag-grid-community/styles/ag-theme-quartz.css";
import { Download, Inbox, RefreshCcw } from "lucide-react";

import "@/styles/ag-grid.css";

/* ===========================================================
 * Helper functions — dipakai berulang di semua halaman admin
 * untuk format data, label status, dan badge.
 * =========================================================== */

// eslint-disable-next-line react-refresh/only-export-components
export function humanize(value) {
  if (value === null || value === undefined || value === "") return "-";

  return String(value)
    .replace(/_/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

// eslint-disable-next-line react-refresh/only-export-components
export function formatDate(value) {
  if (!value) return "-";

  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}

// eslint-disable-next-line react-refresh/only-export-components
export function formatDateTime(value) {
  if (!value) return "-";

  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

// eslint-disable-next-line react-refresh/only-export-components
export function formatBoolean(value) {
  return value ? "Aktif" : "Nonaktif";
}

// eslint-disable-next-line react-refresh/only-export-components
export function statusVariant(status) {
  const value = String(status ?? "").toLowerCase();

  if (
    [
      "completed",
      "confirmed",
      "delivered",
      "resolved",
      "closed",
      "active",
      "read",
      "ready",
      "success",
      "arrived",
    ].includes(value)
  ) {
    return "done";
  }

  if (
    [
      "picked_up",
      "in_transit",
      "departed",
      "returning",
      "in_review",
      "at_location",
      "boxed",
      "locked",
      "processing",
      "sent",
      "ready_for_pickup",
    ].includes(value)
  ) {
    return "transit";
  }

  if (
    ["cancelled", "rejected", "complaint", "urgent", "failed", "inactive", "overdue"].includes(
      value,
    )
  ) {
    return "urgent";
  }

  return "pending";
}

export function StatusBadge({ value, label }) {
  const displayLabel = label || humanize(value);

  return (
    <span className={`status-stamp status-stamp--${statusVariant(value)}`}>{displayLabel}</span>
  );
}

export function AdminMetricCard({ icon: Icon, label, value, helper, tone = "default" }) {
  const toneStyle = {
    default: { bg: "var(--airmail-pale)", color: "var(--airmail-ink)" },
    primary: { bg: "var(--airmail-mid)", color: "#fff" },
    warning: { bg: "#fff5e6", color: "#9a5b13" },
    danger: { bg: "#fff0ed", color: "#b9432f" },
  }[tone];

  return (
    <div
      className="h-100"
      style={{
        border: "1px solid var(--airmail-pale)",
        borderRadius: 8,
        padding: "1rem",
        backgroundColor: "#fff",
      }}
    >
      <div className="d-flex align-items-start justify-content-between gap-3">
        <div>
          <p
            className="body-font mb-1"
            style={{ color: "var(--airmail-ink)", opacity: 0.62, fontSize: "0.78rem" }}
          >
            {label}
          </p>
          <div
            className="header-font fw-bold"
            style={{ color: "var(--airmail-ink)", fontSize: "1.35rem", lineHeight: 1.1 }}
          >
            {value}
          </div>
        </div>
        {Icon && (
          <div
            className="d-flex align-items-center justify-content-center flex-shrink-0"
            style={{
              width: 38,
              height: 38,
              borderRadius: 10,
              backgroundColor: toneStyle.bg,
              color: toneStyle.color,
            }}
          >
            <Icon size={18} />
          </div>
        )}
      </div>
      {helper && (
        <p
          className="body-font mb-0 mt-2"
          style={{ color: "var(--airmail-ink)", opacity: 0.58, fontSize: "0.76rem" }}
        >
          {helper}
        </p>
      )}
    </div>
  );
}

export function GhostButton({ icon: Icon, children, ...props }) {
  return (
    <button
      type="button"
      className="btn d-inline-flex align-items-center justify-content-center gap-2 fw-semibold"
      style={{
        minHeight: 40,
        borderRadius: 6,
        border: "1px solid var(--airmail-pale)",
        color: "var(--airmail-ink)",
        backgroundColor: "#fff",
        fontSize: "0.82rem",
      }}
      {...props}
    >
      {Icon && <Icon size={15} />}
      {children}
    </button>
  );
}

export function PrimaryButton({ icon: Icon, children, ...props }) {
  return (
    <button
      type="button"
      className="btn d-inline-flex align-items-center justify-content-center gap-2 fw-semibold"
      style={{
        minHeight: 40,
        borderRadius: 6,
        border: "none",
        color: "#fff",
        backgroundColor: "var(--airmail-mid)",
        fontSize: "0.82rem",
      }}
      {...props}
    >
      {Icon && <Icon size={15} />}
      {children}
    </button>
  );
}

export function RowActions({ labels = ["Detail", "Edit", "Hapus"], onAction }) {
  const colorMap = {
    Detail: "var(--airmail-mid)",
    Edit: "var(--airmail-ink)",
    Hapus: "#c8482a",
  };

  return (
    <div className="d-flex align-items-center gap-2 h-100">
      {labels.map((label) => (
        <button
          key={label}
          type="button"
          onClick={() => onAction?.(label)}
          className="border-0 bg-transparent body-font fw-semibold p-0"
          style={{
            color: colorMap[label] || "var(--airmail-ink)",
            fontSize: "0.78rem",
          }}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

/* ===========================================================
 * AdminDataGrid — komponen grid generik, dipakai di semua
 * halaman admin (Users, Locations, Shipments, Boxes, Trips, dst).
 *
 * Perbaikan dari versi lama:
 * 1. Container punya height pasti (lewat CSS .admin-grid-body),
 *    bukan height:100% yang nge-chain ke parent flex tanpa batas
 *    jelas. Ini yang bikin baris-baris dulu gak kelihatan walau
 *    data & pagination-nya ada.
 * 2. CSS gak pakai syntax :global() (itu syntax CSS Modules,
 *    invalid di file .css biasa — browser diam-diam mengabaikannya).
 * 3. Quick search, density switch, export CSV jadi 1 komponen,
 *    gak perlu ditulis ulang di setiap halaman.
 * =========================================================== */

const DENSITY_MAP = {
  compact: { rowHeight: 36, headerHeight: 42, floatingFiltersHeight: 36 },
  default: { rowHeight: 44, headerHeight: 46, floatingFiltersHeight: 40 },
  comfortable: { rowHeight: 54, headerHeight: 52, floatingFiltersHeight: 44 },
};

export default function AdminDataGrid({
  title = "Data",
  description,
  rowData = [],
  columnDefs = [],
  defaultColDef = {},
  paginationPageSize = 10,
  loading = false,
  loadingLabel = "Mengambil data...",
  emptyLabel = "Belum ada data untuk ditampilkan.",
  onRefresh,
  fileName = "admin-data.csv",
  gridProps = {},
}) {
  const gridRef = useRef(null);
  const [density, setDensity] = useState("default");

  const activeDensity = DENSITY_MAP[density] ?? DENSITY_MAP.default;

  const applyQuickFilter = useCallback((value) => {
    gridRef.current?.api?.setGridOption("quickFilterText", value || "");
  }, []);

  const exportCsv = useCallback(() => {
    gridRef.current?.api?.exportDataAsCsv({ fileName });
  }, [fileName]);

  const mergedDefaultColDef = useMemo(
    () => ({
      flex: 1,
      minWidth: 140,
      sortable: true,
      filter: true,
      floatingFilter: true,
      resizable: true,
      wrapHeaderText: true,
      autoHeaderHeight: true,
      ...defaultColDef,
    }),
    [defaultColDef],
  );

  return (
    <section className="admin-grid-panel">
      <div className="admin-grid-card">
        <div className="admin-grid-toolbar">
          <div className="admin-grid-toolbar-inner">
            <div className="admin-grid-heading">
              <h6 className="admin-grid-title mb-0">{title}</h6>
              <p className="admin-grid-description mb-0">
                {description ?? `${rowData.length} data tersedia`}
              </p>
            </div>

            <div className="admin-grid-actions">
              <input
                type="text"
                className="form-control form-control-sm admin-grid-search"
                placeholder="Cari data..."
                onChange={(event) => applyQuickFilter(event.target.value)}
              />

              <div className="admin-grid-density-group" aria-label="Kepadatan tabel">
                {[
                  ["compact", "Rapat"],
                  ["default", "Normal"],
                  ["comfortable", "Lega"],
                ].map(([value, label]) => (
                  <button
                    key={value}
                    type="button"
                    className={`admin-grid-density-btn ${density === value ? "active" : ""}`}
                    onClick={() => setDensity(value)}
                  >
                    {label}
                  </button>
                ))}
              </div>

              {onRefresh && (
                <GhostButton icon={RefreshCcw} onClick={onRefresh} disabled={loading}>
                  Refresh
                </GhostButton>
              )}

              <GhostButton icon={Download} onClick={exportCsv} disabled={loading || rowData.length === 0}>
                Export CSV
              </GhostButton>
            </div>
          </div>
        </div>

        <div className="admin-grid-body">
          <div className="ag-theme-quartz admin-grid-theme">
            {loading ? (
              <div className="admin-grid-loading">
                <span
                  className="spinner-border spinner-border-sm"
                  role="status"
                  aria-hidden="true"
                />
                {loadingLabel}
              </div>
            ) : rowData.length === 0 ? (
              <div className="admin-grid-empty">
                <Inbox size={28} style={{ opacity: 0.4 }} />
                <p
                  className="body-font mb-0"
                  style={{ color: "var(--airmail-ink)", opacity: 0.6, fontSize: "0.84rem" }}
                >
                  {emptyLabel}
                </p>
              </div>
            ) : (
              <AgGridReact
                ref={gridRef}
                rowData={rowData}
                columnDefs={columnDefs}
                defaultColDef={mergedDefaultColDef}
                pagination
                paginationPageSize={paginationPageSize}
                paginationPageSizeSelector={[10, 20, 50, 100]}
                rowHeight={activeDensity.rowHeight}
                headerHeight={activeDensity.headerHeight}
                floatingFiltersHeight={activeDensity.floatingFiltersHeight}
                animateRows
                rowSelection="single"
                suppressCellFocus
                getRowId={(params) => String(params.data.id || params.data.code)}
                {...gridProps}
              />
            )}
          </div>
        </div>
      </div>
    </section>
  );
}