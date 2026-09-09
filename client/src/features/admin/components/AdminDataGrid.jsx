/* eslint-disable react-refresh/only-export-components */
import { useCallback, useMemo, useRef, useState } from "react";
import { AgGridReact } from "ag-grid-react";
import { Overlay } from "react-bootstrap";
import "ag-grid-community/styles/ag-grid.css";
import "ag-grid-community/styles/ag-theme-quartz.css";
import {
  Download,
  CheckCircle2,
  EllipsisVertical,
  Eye,
  Inbox,
  Pencil,
  RefreshCcw,
  Search,
  ShieldPlus,
  Trash2,
} from "lucide-react";

import "@/styles/ag-grid.css";

export function humanize(value) {
  if (value === null || value === undefined || value === "") return "-";

  return String(value)
    .replace(/_/g, " ")
    .replace(/\b\w/g, (character) => character.toUpperCase());
}

export function formatDate(value) {
  if (!value) return "-";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";

  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

export function formatDateTime(value) {
  if (!value) return "-";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";

  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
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
      "ready_for_pickup",
    ].includes(value)
  ) {
    return "transit";
  }

  if (
    [
      "cancelled",
      "rejected",
      "complaint",
      "urgent",
      "failed",
      "inactive",
      "overdue",
    ].includes(value)
  ) {
    return "urgent";
  }

  return "pending";
}

export function StatusBadge({ value, label }) {
  return (
    <span className={`status-stamp status-stamp--${statusVariant(value)}`}>
      {label || humanize(value)}
    </span>
  );
}

export function RoleBadges({ roles = [], defaultRole }) {
  const normalizedRoles = [...new Set([defaultRole, ...roles].filter(Boolean))];

  if (normalizedRoles.length === 0) return "-";

  return (
    <div className="d-flex align-items-center flex-wrap gap-1 h-100 py-1">
      {normalizedRoles.map((role) => (
        <span
          key={role}
          className={`admin-role-chip ${role === defaultRole ? "is-default" : ""}`}
          title={role === defaultRole ? "Role default" : "Role tambahan"}
        >
          {humanize(role)}
        </span>
      ))}
    </div>
  );
}

export function AdminMetricCard({ icon: Icon, label, value, helper, tone = "default" }) {
  const toneStyle = {
    default: { background: "var(--airmail-pale)", color: "var(--airmail-ink)" },
    primary: { background: "var(--airmail-mid)", color: "#ffffff" },
    warning: { background: "#fff5e6", color: "#9a5b13" },
    danger: { background: "#fff0ed", color: "#b9432f" },
  }[tone] ?? { background: "var(--airmail-pale)", color: "var(--airmail-ink)" };

  return (
    <div className="admin-metric-card h-100">
      <div className="d-flex align-items-start justify-content-between gap-3">
        <div>
          <p className="body-font mb-1 admin-metric-label">{label}</p>
          <div className="header-font fw-bold admin-metric-value">{value}</div>
        </div>

        {Icon && (
          <div
            className="admin-metric-icon"
            style={{ backgroundColor: toneStyle.background, color: toneStyle.color }}
          >
            <Icon size={18} />
          </div>
        )}
      </div>

      {helper && <p className="body-font mb-0 mt-2 admin-metric-helper">{helper}</p>}
    </div>
  );
}

export function GhostButton({ icon: Icon, children, className = "", ...props }) {
  return (
    <button
      type="button"
      className={`btn admin-action-button admin-action-button--ghost ${className}`}
      {...props}
    >
      {Icon && <Icon size={15} />}
      {children}
    </button>
  );
}

export function PrimaryButton({ icon: Icon, children, className = "", ...props }) {
  return (
    <button
      type="button"
      className={`btn admin-action-button admin-action-button--primary ${className}`}
      {...props}
    >
      {Icon && <Icon size={15} />}
      {children}
    </button>
  );
}

const ACTION_META = {
  Detail: { icon: Eye, className: "detail" },
  Edit: { icon: Pencil, className: "edit" },
  "Selesaikan pesanan": { icon: CheckCircle2, className: "complete" },
  Roles: { icon: ShieldPlus, className: "roles" },
  Hapus: { icon: Trash2, className: "delete" },
};

export function RowActions({
  labels = ["Detail", "Edit", "Hapus"],
  onAction,
  compact = false,
  disabledLabels = [],
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuToggleRef = useRef(null);

  if (compact) {
    return (
      <div className="admin-row-actions admin-row-actions--compact">
        <button
          ref={menuToggleRef}
          type="button"
          className="admin-row-actions-menu-toggle"
          onClick={(event) => {
            event.stopPropagation();
            setMenuOpen((current) => !current);
          }}
          title="Buka menu aksi"
          aria-label="Buka menu aksi"
          aria-haspopup="menu"
          aria-expanded={menuOpen}
        >
          <EllipsisVertical size={17} />
        </button>

        <Overlay
          target={menuToggleRef}
          show={menuOpen}
          placement="bottom-end"
          rootClose
          onHide={() => setMenuOpen(false)}
        >
          {({ ref, style }) => (
            <div
              ref={ref}
              className="admin-row-actions-menu"
              role="menu"
              onClick={(event) => event.stopPropagation()}
              style={{ ...style, zIndex: 1100 }}
            >
              {labels.map((label) => {
                const meta = ACTION_META[label] ?? ACTION_META.Detail;
                const Icon = meta.icon;
                const disabled = disabledLabels.includes(label);

                return (
                  <button
                    key={label}
                    type="button"
                    role="menuitem"
                    className={`admin-row-actions-menu-item admin-row-actions-menu-item--${meta.className}`}
                    disabled={disabled}
                    onClick={() => {
                      if (disabled) return;
                      setMenuOpen(false);
                      onAction?.(label);
                    }}
                  >
                    <Icon size={15} />
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>
          )}
        </Overlay>
      </div>
    );
  }

  return (
    <div className="admin-row-actions">
      {labels.map((label) => {
        const meta = ACTION_META[label] ?? ACTION_META.Detail;
        const Icon = meta.icon;
        const disabled = disabledLabels.includes(label);

        return (
          <button
            key={label}
            type="button"
            className={`admin-row-action admin-row-action--${meta.className}`}
            disabled={disabled}
            onClick={() => onAction?.(label)}
            title={label}
            aria-label={label}
          >
            <Icon size={14} />
            <span>{label}</span>
          </button>
        );
      })}
    </div>
  );
}

const DENSITY_MAP = {
  compact: { rowHeight: 36, headerHeight: 42, floatingFiltersHeight: 36 },
  default: { rowHeight: 44, headerHeight: 48, floatingFiltersHeight: 40 },
  comfortable: { rowHeight: 54, headerHeight: 54, floatingFiltersHeight: 44 },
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
  toolbar,
  height = "clamp(520px, calc(100vh - 320px), 720px)",
  gridProps = {},
}) {
  const gridRef = useRef(null);
  const [density, setDensity] = useState("default");
  const [searchText, setSearchText] = useState("");

  const activeDensity = DENSITY_MAP[density] ?? DENSITY_MAP.default;

  const applyQuickFilter = useCallback((value) => {
    setSearchText(value);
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
      suppressHeaderMenuButton: false,
      ...defaultColDef,
    }),
    [defaultColDef],
  );

  const defaultToolbar = (
    <div className="admin-grid-toolbar-inner">
      <div className="admin-grid-heading">
        <h2 className="admin-grid-title mb-0">{title}</h2>
        <p className="admin-grid-description mb-0">
          {description ?? `${rowData.length} data tersedia`}
        </p>
      </div>

      <div className="admin-grid-actions">
        <label className="admin-grid-search-wrapper">
          <Search size={15} />
          <input
            type="search"
            value={searchText}
            className="form-control admin-grid-search"
            placeholder="Cari data..."
            onChange={(event) => applyQuickFilter(event.target.value)}
          />
        </label>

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

        <GhostButton
          icon={Download}
          onClick={exportCsv}
          disabled={loading || rowData.length === 0}
        >
          Export CSV
        </GhostButton>
      </div>
    </div>
  );

  return (
    <section className="admin-grid-panel" style={{ "--admin-grid-height": height }}>
      <div className="admin-grid-card">
        <div className="admin-grid-toolbar">{toolbar ?? defaultToolbar}</div>

        <div className="admin-grid-body">
          <div className="ag-theme-quartz admin-grid-theme">
            {loading ? (
              <div className="admin-grid-state">
                <span className="spinner-border spinner-border-sm" aria-hidden="true" />
                <span>{loadingLabel}</span>
              </div>
            ) : rowData.length === 0 ? (
              <div className="admin-grid-state admin-grid-state--empty">
                <Inbox size={30} />
                <strong>Data kosong</strong>
                <span>{emptyLabel}</span>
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
                domLayout="normal"
                suppressCellFocus
                getRowId={(params) =>
                  String(params.data?.id ?? params.data?.code ?? params.rowIndex)
                }
                {...gridProps}
              />
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
