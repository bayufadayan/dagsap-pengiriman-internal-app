import { AgGridReact } from "ag-grid-react";
import "ag-grid-community/styles/ag-grid.css";
import "ag-grid-community/styles/ag-theme-quartz.css";

export function humanize(value) {
  if (value === null || value === undefined || value === "") return "-";

  return String(value)
    .replace(/_/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

export function formatDate(value) {
  if (!value) return "-";

  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}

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

export function formatBoolean(value) {
  return value ? "Aktif" : "Nonaktif";
}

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
    ].includes(value)
  ) {
    return "transit";
  }

  if (
    ["cancelled", "rejected", "complaint", "urgent", "failed", "inactive", "overdue"].includes(value)
  ) {
    return "urgent";
  }

  return "pending";
}

export function StatusBadge({ value, label }) {
  const displayLabel = label || humanize(value);

  return <span className={`status-stamp status-stamp--${statusVariant(value)}`}>{displayLabel}</span>;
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
            style={{ width: 38, height: 38, borderRadius: 10, backgroundColor: toneStyle.bg, color: toneStyle.color }}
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

export function AdminToolbar({ searchValue, onSearchChange, placeholder = "Cari data...", children }) {
  return (
    <div
      className="d-flex flex-column flex-lg-row align-items-lg-center justify-content-between gap-2 mb-3"
      style={{
        border: "1px solid var(--airmail-pale)",
        borderRadius: 8,
        padding: "0.8rem",
        backgroundColor: "#fff",
      }}
    >
      <input
        type="text"
        value={searchValue}
        onChange={(event) => onSearchChange(event.target.value)}
        placeholder={placeholder}
        className="body-font"
        style={{
          border: "1px solid var(--airmail-pale)",
          borderRadius: 6,
          minHeight: 40,
          padding: "0 0.75rem",
          color: "var(--airmail-ink)",
          outline: "none",
          width: "min(100%, 360px)",
          fontSize: "0.84rem",
        }}
      />

      {children && <div className="d-flex flex-wrap align-items-center gap-2">{children}</div>}
    </div>
  );
}

export function GhostButton({ icon: Icon, children }) {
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
    >
      {Icon && <Icon size={15} />}
      {children}
    </button>
  );
}

export function PrimaryButton({ icon: Icon, children }) {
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
    >
      {Icon && <Icon size={15} />}
      {children}
    </button>
  );
}

export function RowActions({ labels = ["Detail", "Edit"] }) {
  return (
    <div className="d-flex align-items-center gap-2 h-100">
      {labels.map((label, index) => (
        <button
          key={label}
          type="button"
          className="border-0 bg-transparent body-font fw-semibold p-0"
          style={{ color: index === 0 ? "var(--airmail-mid)" : "var(--airmail-ink)", fontSize: "0.78rem" }}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

export default function AdminDataGrid({ rowData, columnDefs, quickFilterText, height = 540, pageSize = 10 }) {
  return (
    <div
      className="ag-theme-quartz"
      style={{
        height,
        width: "100%",
        border: "1px solid var(--airmail-pale)",
        borderRadius: 8,
        overflow: "hidden",
        "--ag-font-family": "DM Sans, sans-serif",
        "--ag-foreground-color": "var(--airmail-ink)",
        "--ag-border-color": "#eaf1fb",
        "--ag-header-background-color": "#eaf1fb",
        "--ag-header-foreground-color": "var(--airmail-ink)",
        "--ag-row-hover-color": "#f7fbff",
        "--ag-selected-row-background-color": "rgba(30, 95, 191, 0.08)",
        "--ag-wrapper-border-radius": "8px",
      }}
    >
      <AgGridReact
        rowData={rowData}
        columnDefs={columnDefs}
        quickFilterText={quickFilterText}
        defaultColDef={{
          sortable: true,
          filter: true,
          floatingFilter: true,
          resizable: true,
          minWidth: 130,
        }}
        pagination
        paginationPageSize={pageSize}
        paginationPageSizeSelector={[10, 20, 50]}
        animateRows
        rowHeight={48}
        headerHeight={46}
        suppressCellFocus
        getRowId={(params) => params.data.id || params.data.code}
      />
    </div>
  );
}
