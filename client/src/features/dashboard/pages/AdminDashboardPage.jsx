import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AgGridReact } from "ag-grid-react";
// import "ag-grid-community/styles/ag-grid.css";
// import "ag-grid-community/styles/ag-theme-quartz.css";
import { Alert, Spinner } from "react-bootstrap";
import { Boxes, ClipboardList, Download, MapPinned, Package, RefreshCcw, Route, Users } from "lucide-react";

import AdminPageShell from "@/features/admin/components/AdminPageShell";
import { getDashboardAdminRequest } from "../api/dashboardApi";

function getErrorMessage(error, fallback = "Terjadi kesalahan. Silakan coba lagi.") {
  return error?.response?.data?.message || error?.message || fallback;
}
function humanize(value) {
  if (value === null || value === undefined || value === "") return "-";
  return String(value)
    .replace(/_/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}
function formatDateTime(value) {
  if (!value) return "-";
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}
function StatusBadge({ value, label }) {
  const v = String(value ?? "").toLowerCase();
  const variant = ["completed", "confirmed", "delivered", "active", "arrived", "success"].includes(v)
    ? "done"
    : [
          "picked_up",
          "in_transit",
          "departed",
          "at_location",
          "boxed",
          "ready_for_pickup",
          "locked",
          "returning",
        ].includes(v)
      ? "transit"
      : ["cancelled", "failed", "inactive"].includes(v)
        ? "urgent"
        : "pending";
  return <span className={`status-stamp status-stamp--${variant}`}>{label || humanize(value)}</span>;
}
function MetricCard({ icon: Icon, label, value, helper, tone = "default" }) {
  const toneMap = {
    default: { bg: "var(--airmail-pale)", color: "var(--airmail-ink)" },
    primary: { bg: "var(--airmail-mid)", color: "#fff" },
    warning: { bg: "#fff5e6", color: "#9a5b13" },
    danger: { bg: "#fff0ed", color: "#b9432f" },
  };
  const s = toneMap[tone] || toneMap.default;
  return (
    <div
      className="h-100 bg-white"
      style={{
        border: "1px solid var(--airmail-pale)",
        borderRadius: 12,
        padding: "1rem",
      }}
    >
      <div className="d-flex align-items-start justify-content-between gap-3">
        <div>
          <p
            className="body-font mb-1"
            style={{
              color: "var(--airmail-ink)",
              opacity: 0.62,
              fontSize: ".78rem",
            }}
          >
            {label}
          </p>
          <div
            className="header-font fw-bold"
            style={{
              color: "var(--airmail-ink)",
              fontSize: "1.4rem",
              lineHeight: 1.1,
            }}
          >
            {value}
          </div>
        </div>
        {Icon && (
          <div
            className="d-flex align-items-center justify-content-center flex-shrink-0"
            style={{
              width: 40,
              height: 40,
              borderRadius: 12,
              backgroundColor: s.bg,
              color: s.color,
            }}
          >
            <Icon size={18} />
          </div>
        )}
      </div>
      {helper && (
        <p
          className="body-font mb-0 mt-2"
          style={{
            color: "var(--airmail-ink)",
            opacity: 0.58,
            fontSize: ".76rem",
          }}
        >
          {helper}
        </p>
      )}
    </div>
  );
}
function ToolbarButton({ icon: Icon, children, ...props }) {
  return (
    <button
      type="button"
      className="btn d-inline-flex align-items-center justify-content-center gap-2 fw-semibold"
      style={{
        minHeight: 40,
        borderRadius: 8,
        border: "1px solid var(--airmail-pale)",
        color: "var(--airmail-ink)",
        backgroundColor: "#fff",
        fontSize: ".82rem",
      }}
      {...props}
    >
      {Icon && <Icon size={15} />}
      {children}
    </button>
  );
}
function GridCard({ title, subtitle, rows, columns, loading, gridRef, fileName }) {
  return (
    <div>
      <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
        <div>
          <h2 className="header-font fw-bold mb-1" style={{ color: "var(--airmail-ink)", fontSize: "1.04rem" }}>
            {title}
          </h2>
          <p
            className="body-font mb-0"
            style={{
              color: "var(--airmail-ink)",
              opacity: 0.62,
              fontSize: ".8rem",
            }}
          >
            {subtitle}
          </p>
        </div>
        <ToolbarButton icon={Download} onClick={() => gridRef.current?.api?.exportDataAsCsv({ fileName })}>
          CSV
        </ToolbarButton>
      </div>
      <div
        className="ag-theme-quartz"
        style={{
          height: 390,
          width: "100%",
          border: "1px solid var(--airmail-pale)",
          borderRadius: 12,
          overflow: "hidden",
          "--ag-font-family": "DM Sans, sans-serif",
          "--ag-foreground-color": "var(--airmail-ink)",
          "--ag-border-color": "#eaf1fb",
          "--ag-header-background-color": "#eaf1fb",
          "--ag-header-foreground-color": "var(--airmail-ink)",
          "--ag-row-hover-color": "#f7fbff",
        }}
      >
        {loading ? (
          <div
            className="h-100 d-flex align-items-center justify-content-center gap-2"
            style={{ color: "var(--airmail-ink)" }}
          >
            <Spinner size="sm" /> Mengambil data...
          </div>
        ) : (
          <AgGridReact
            ref={gridRef}
            rowData={rows}
            columnDefs={columns}
            defaultColDef={{
              sortable: true,
              filter: true,
              resizable: true,
              minWidth: 130,
            }}
            pagination
            paginationPageSize={5}
            paginationPageSizeSelector={[5, 10, 20]}
            rowHeight={48}
            headerHeight={46}
            suppressCellFocus
            getRowId={(params) => params.data.id || params.data.code}
          />
        )}
      </div>
    </div>
  );
}

const EMPTY_ADMIN_STATS = {
  total_users: 0,
  active_shipments: 0,
  completed_shipments: 0,
  active_trips: 0,
  open_boxes: 0,
  active_locations: 0,
  total_boxes: 0,
};

export default function AdminDashboardPage() {
  const shipmentGridRef = useRef(null);
  const tripGridRef = useRef(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [stats, setStats] = useState(EMPTY_ADMIN_STATS);
  const [shipments, setShipments] = useState([]);
  const [trips, setTrips] = useState([]);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await getDashboardAdminRequest();
      const data = response?.data ?? {};

      setStats({
        ...EMPTY_ADMIN_STATS,
        ...(data.stats ?? {}),
      });
      setShipments(Array.isArray(data.recent_shipments) ? data.recent_shipments : []);
      setTrips(Array.isArray(data.recent_trips) ? data.recent_trips : []);
    } catch (err) {
      setError(getErrorMessage(err, "Gagal mengambil data dashboard admin."));
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadData();
  }, [loadData]);

  const shipmentColumns = useMemo(
    () => [
      { headerName: "Kode", field: "code", pinned: "left", minWidth: 170 },
      { headerName: "Pengirim", field: "sender_name" },
      { headerName: "Penerima", field: "recipient_name" },
      {
        headerName: "Asal",
        field: "origin_location_id",
        valueGetter: (p) => p.data?.originLocation?.name || "-",
      },
      {
        headerName: "Tujuan",
        field: "destination_location_id",
        valueGetter: (p) => p.data?.destinationLocation?.name || "-",
      },
      {
        headerName: "Status",
        field: "status",
        cellRenderer: (p) => <StatusBadge value={p.value} />,
      },
      {
        headerName: "Dibuat",
        field: "created_at",
        valueFormatter: (p) => formatDateTime(p.value),
      },
    ],
    [],
  );

  const tripColumns = useMemo(
    () => [
      { headerName: "Kode", field: "code", pinned: "left", minWidth: 160 },
      {
        headerName: "Driver",
        field: "driver_id",
        valueGetter: (p) => p.data?.driver?.name || "-",
      },
      {
        headerName: "Box",
        field: "box_id",
        valueGetter: (p) => p.data?.box?.code || "-",
      },
      {
        headerName: "Dari",
        field: "from_location_id",
        valueGetter: (p) => p.data?.fromLocation?.name || "-",
      },
      {
        headerName: "Ke",
        field: "to_location_id",
        valueGetter: (p) => p.data?.toLocation?.name || "-",
      },
      {
        headerName: "Status",
        field: "status",
        cellRenderer: (p) => <StatusBadge value={p.value} />,
      },
      {
        headerName: "Berangkat",
        field: "departed_at",
        valueFormatter: (p) => formatDateTime(p.value),
      },
    ],
    [],
  );

  return (
    <AdminPageShell
      title="Dashboard Admin"
      subtitle="Ringkasan operasional dari endpoint admin backend."
      eyebrow="Overview"
      actions={
        <ToolbarButton icon={RefreshCcw} onClick={loadData}>
          Refresh
        </ToolbarButton>
      }
    >
      {error && (
        <Alert variant="danger" onClose={() => setError("")} dismissible>
          {error}
        </Alert>
      )}
      <div className="row g-3 mb-4">
        <div className="col-12 col-sm-6 col-xl-3">
          <MetricCard
            icon={Package}
            label="Kiriman Aktif"
            value={loading ? "..." : stats.active_shipments}
            helper="Belum selesai/confirmed"
            tone="primary"
          />
        </div>
        <div className="col-12 col-sm-6 col-xl-3">
          <MetricCard
            icon={Route}
            label="Trip Berjalan"
            value={loading ? "..." : stats.active_trips}
            helper="Preparing sampai arrived"
          />
        </div>
        <div className="col-12 col-sm-6 col-xl-3">
          <MetricCard
            icon={Boxes}
            label="Box Open"
            value={loading ? "..." : stats.open_boxes}
            helper="Masih bisa diisi"
            tone="warning"
          />
        </div>
        <div className="col-12 col-sm-6 col-xl-3">
          <MetricCard
            icon={ClipboardList}
            label="Kiriman Selesai"
            value={loading ? "..." : stats.completed_shipments}
            helper="Confirmed/completed"
          />
        </div>
      </div>
      <div className="row g-3 mb-4">
        <div className="col-12 col-md-4">
          <MetricCard icon={Users} label="Pengguna" value={loading ? "..." : stats.total_users} helper="Semua role" />
        </div>
        <div className="col-12 col-md-4">
          <MetricCard
            icon={MapPinned}
            label="Lokasi Aktif"
            value={loading ? "..." : stats.active_locations}
            helper="Office, factory, other"
          />
        </div>
        <div className="col-12 col-md-4">
          <MetricCard
            icon={Boxes}
            label="Total Box"
            value={loading ? "..." : stats.total_boxes}
            helper="Box operasional"
            tone="primary"
          />
        </div>
      </div>
      <div className="row g-4">
        <div className="col-12 col-xl-7">
          <GridCard
            title="Kiriman Terbaru"
            subtitle="20 kiriman terbaru dari seluruh data."
            rows={shipments}
            columns={shipmentColumns}
            loading={loading}
            gridRef={shipmentGridRef}
            fileName="dashboard-shipments.csv"
          />
        </div>
        <div className="col-12 col-xl-5">
          <GridCard
            title="Trip Driver Terbaru"
            subtitle="20 perjalanan driver terbaru dari seluruh data."
            rows={trips}
            columns={tripColumns}
            loading={loading}
            gridRef={tripGridRef}
            fileName="dashboard-driver-trips.csv"
          />
        </div>
      </div>
    </AdminPageShell>
  );
}
