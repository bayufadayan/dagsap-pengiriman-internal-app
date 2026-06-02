import AdminLayout from "@/layouts/AdminLayout";
import { getAdminDashboardApi } from "@/api/dashboardService";
import {
  Package,
  Truck,
  Users,
  AlertTriangle,
  Loader2,
  RefreshCcw,
  Activity,
  CalendarDays,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Breadcrumb } from "react-bootstrap";
// Import dari Chart.js
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip as ChartTooltip,
} from "chart.js";
import { Bar } from "react-chartjs-2";

// Register komponen Chart.js
ChartJS.register(CategoryScale, LinearScale, BarElement, ChartTooltip);

const STATUS_MAP = {
  PENDING: {
    label: "Menunggu",
    cls: "bg-warning-subtle text-warning-emphasis",
  },
  DRIVER_ASSIGNED: {
    label: "Driver Ditugaskan",
    cls: "bg-primary-subtle text-primary",
  },
  IN_TRANSIT: {
    label: "Di Perjalanan",
    cls: "bg-info-subtle text-info-emphasis",
  },
  PARTIAL_DELIVERED: {
    label: "Sebagian Diterima",
    cls: "bg-primary-subtle text-primary",
  },
  COMPLETED: {
    label: "Selesai",
    cls: "bg-success-subtle text-success",
  },
  CANCELLED: {
    label: "Dibatalkan",
    cls: "bg-danger-subtle text-danger",
  },
  DELAYED: {
    label: "Delay",
    cls: "bg-danger-subtle text-danger",
  },
  FAILED: {
    label: "Gagal",
    cls: "bg-danger-subtle text-danger",
  },
};

const ACTION_MAP = {
  CREATED: {
    label: "Dibuat",
    cls: "bg-primary-subtle text-primary",
  },
  DRIVER_ASSIGNED: {
    label: "Driver",
    cls: "bg-success-subtle text-success",
  },
  RECEIVED: {
    label: "Diterima",
    cls: "bg-success-subtle text-success",
  },
};

function formatNumber(value) {
  return Number(value || 0).toLocaleString("id-ID");
}

function formatShortDate(value) {
  if (!value) return "-";
  return new Date(value).toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
  });
}

function formatDateTime(value) {
  if (!value) return "-";
  return new Date(value).toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function getStatusConfig(status) {
  return (
    STATUS_MAP[status] || {
      label: status || "-",
      cls: "bg-secondary-subtle text-secondary",
    }
  );
}

function getActionConfig(action) {
  if (action?.startsWith("STATUS_UPDATED")) {
    return {
      label: "Update",
      cls: "bg-info-subtle text-info-emphasis",
    };
  }
  return (
    ACTION_MAP[action] || {
      label: action || "Aktivitas",
      cls: "bg-secondary-subtle text-secondary",
    }
  );
}

function StatCard({ label, value, icon: Icon, color }) {
  return (
    <div className="col-12 col-sm-6 col-xl-3">
      <div className="card border-0 shadow-sm rounded-4 h-100 p-2">
        <div className="card-body d-flex align-items-center justify-content-between gap-3">
          <div style={{ minWidth: 0 }}>
            <div className="text-secondary small fw-medium mb-1 text-truncate">{label}</div>
            <div className="fs-3 fw-bold text-dark">{formatNumber(value)}</div>
          </div>
          <div
            className={`d-flex align-items-center justify-content-center rounded-circle bg-${color}-subtle text-${color} flex-shrink-0`}
            style={{ width: 56, height: 56 }}
          >
            <Icon size={28} />
          </div>
        </div>
      </div>
    </div>
  );
}

function ActivityItem({ activity }) {
  const actionConfig = getActionConfig(activity.action);

  return (
    <div className="d-flex gap-3 py-3 border-bottom">
      <div
        className="d-flex align-items-center justify-content-center rounded-circle bg-light border flex-shrink-0 mt-1"
        style={{ width: 36, height: 36 }}
      >
        <Activity size={16} className="text-primary" />
      </div>

      <div className="flex-grow-1" style={{ minWidth: 0 }}>
        <div className="d-flex align-items-center justify-content-between gap-2 mb-1">
          <div className="fw-bold small text-dark text-truncate">
            {activity.shipment?.shipment_code || "-"}
          </div>
          <span className={`badge rounded-pill px-2 py-1 ${actionConfig.cls}`}>
            {actionConfig.label}
          </span>
        </div>
        <div className="small text-secondary text-truncate mb-1">{activity.description || "-"}</div>
        <div className="small text-muted" style={{ fontSize: "0.75rem" }}>
          {activity.actor?.fullname || "System"} • {formatDateTime(activity.createdAt)}
        </div>
      </div>
    </div>
  );
}

function RecentShipmentItem({ shipment }) {
  const statusConfig = getStatusConfig(shipment.status);
  const driverName = shipment.assignments?.[0]?.driver?.fullname;

  return (
    <div className="d-flex align-items-center justify-content-between gap-3 py-3 border-bottom">
      <div style={{ minWidth: 0 }}>
        <div className="fw-bold text-dark text-truncate mb-1">{shipment.shipment_code || "-"}</div>
        <div className="small text-secondary text-truncate mb-1">
          {shipment.title || "Tanpa judul"}
        </div>
        <div className="small text-muted text-truncate" style={{ fontSize: "0.8rem" }}>
          <Package size={13} className="me-1 d-inline" /> {shipment.itemCount || 0} barang •{" "}
          <Truck size={13} className="ms-2 me-1 d-inline" /> {driverName || "Belum ada driver"}
        </div>
      </div>
      <span className={`badge rounded-pill px-3 py-2 flex-shrink-0 ${statusConfig.cls}`}>
        {statusConfig.label}
      </span>
    </div>
  );
}

export default function DashboardAdminPage() {
  const [dashboard, setDashboard] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState(null);

  const fetchDashboard = async ({ silent = false } = {}) => {
    try {
      if (silent) {
        setIsRefreshing(true);
      } else {
        setIsLoading(true);
      }
      setError(null);
      const result = await getAdminDashboardApi();
      setDashboard(result.data);
    } catch (err) {
      const message = err.response?.data?.message || "Gagal mengambil data dashboard admin.";
      setError(message);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchDashboard();
  }, []);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const summary = dashboard?.summary || {};
  const weeklyShipments = dashboard?.weeklyShipments || [];
  const recentActivities = dashboard?.recentActivities || [];
  const recentShipments = dashboard?.recentShipments || [];

  const stats = useMemo(
    () => [
      {
        label: "Total Pengiriman",
        value: summary.totalShipments,
        icon: Package,
        color: "primary",
      },
      {
        label: "Driver Aktif",
        value: summary.totalDrivers,
        icon: Truck,
        color: "success",
      },
      {
        label: "Menunggu Plotting",
        value: summary.pendingAssignments,
        icon: Users,
        color: "warning",
      },
      {
        label: "Kendala / Delay",
        value: summary.issueShipments,
        icon: AlertTriangle,
        color: "danger",
      },
    ],
    [summary],
  );

  // Konfigurasi Chart.js
  const chartData = {
    labels: weeklyShipments.map((item) => formatShortDate(item.date)),
    datasets: [
      {
        label: "Total Resi",
        data: weeklyShipments.map((item) => item.total),
        backgroundColor: "#0d6efd", // Bootstrap primary
        borderRadius: 6, // Biar ujungnya rounded kayak UI modern
        barThickness: 40,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false, // Sembunyikan tulisan legend di atas
      },
      tooltip: {
        backgroundColor: "#ffffff",
        titleColor: "#6c757d",
        bodyColor: "#0d6efd",
        bodyFont: { weight: "bold", size: 14 },
        borderColor: "#dee2e6",
        borderWidth: 1,
        padding: 12,
        displayColors: false, // Sembunyikan kotak warna di tooltip
        callbacks: {
          label: function (context) {
            return `${formatNumber(context.parsed.y)} Resi`;
          },
        },
      },
    },
    scales: {
      x: {
        grid: { display: false }, // Hilangkan garis vertikal
        border: { display: false },
        ticks: { color: "#6c757d", font: { size: 12 } },
      },
      y: {
        grid: { color: "#f0f0f0" }, // Garis horizontal tipis
        border: { display: false },
        ticks: { color: "#6c757d", font: { size: 12 }, stepSize: 1 },
      },
    },
  };

  return (
    <AdminLayout title="Dashboard">
      <div className="d-flex flex-column gap-4 h-100 pb-4" style={{ minHeight: 0 }}>
        {/* Header Section */}
        <div>
          <Breadcrumb className="mb-2">
            <Breadcrumb.Item active>Admin</Breadcrumb.Item>
            <Breadcrumb.Item active>Dashboard</Breadcrumb.Item>
          </Breadcrumb>

          <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3">
            <div>
              <h1 className="fs-4 fw-bold text-dark mb-1">Dashboard Overview</h1>
              <p className="text-secondary small mb-0">Ringkasan aktivitas sistem SPID hari ini.</p>
            </div>

            <button
              type="button"
              className="btn btn-outline-primary rounded-pill px-4 py-2 fw-semibold d-inline-flex align-items-center justify-content-center gap-2"
              onClick={() => fetchDashboard({ silent: true })}
              disabled={isLoading || isRefreshing}
            >
              {isRefreshing ? (
                <Loader2 size={16} className="spin-icon" />
              ) : (
                <RefreshCcw size={16} />
              )}
              Refresh Data
            </button>
          </div>
        </div>

        {error && (
          <div className="alert alert-danger rounded-4 border-0 shadow-sm mb-0" role="alert">
            <div className="fw-bold mb-1">Dashboard gagal dimuat</div>
            <div className="small">{error}</div>
          </div>
        )}

        {isLoading ? (
          <div className="card border-0 shadow-sm rounded-4 flex-grow-1 h-100">
            <div className="card-body d-flex flex-column align-items-center justify-content-center py-5">
              <Loader2 size={40} className="text-primary mb-3 spin-icon" />
              <div className="fw-bold fs-5 text-dark mb-1">Memuat Data...</div>
              <div className="small text-secondary">Mengambil metrik terbaru dari server.</div>
            </div>
          </div>
        ) : (
          <>
            {/* Stats Row */}
            <div className="row g-4">
              {stats.map((stat) => (
                <StatCard key={stat.label} {...stat} />
              ))}
            </div>

            {/* Chart & Activity Row */}
            <div className="row g-4 align-items-stretch">
              <div className="col-12 col-xl-8">
                <div className="card border-0 shadow-sm rounded-4 h-100">
                  <div className="card-header bg-white border-0 p-4 pb-0">
                    <div className="d-flex align-items-center justify-content-between gap-3">
                      <div>
                        <h2 className="fs-5 fw-bold mb-1">Grafik Pengiriman</h2>
                        <div className="small text-secondary">Total resi 7 hari terakhir.</div>
                      </div>
                      <div
                        className="d-flex align-items-center justify-content-center rounded-circle bg-primary-subtle text-primary flex-shrink-0"
                        style={{ width: 44, height: 44 }}
                      >
                        <CalendarDays size={20} />
                      </div>
                    </div>
                  </div>

                  <div className="card-body p-4">
                    {weeklyShipments.length > 0 ? (
                      <div style={{ height: "280px", width: "100%" }}>
                        <Bar data={chartData} options={chartOptions} />
                      </div>
                    ) : (
                      <div
                        className="d-flex align-items-center justify-content-center h-100 w-100"
                        style={{ minHeight: "280px" }}
                      >
                        <p className="text-secondary small fst-italic mb-0">
                          Belum ada data grafik.
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="col-12 col-xl-4">
                <div className="card border-0 shadow-sm rounded-4 h-100">
                  <div className="card-header bg-white border-0 p-4 pb-0">
                    <h2 className="fs-5 fw-bold mb-1">Aktivitas Terakhir</h2>
                    <div className="small text-secondary">Riwayat aksi terbaru di sistem.</div>
                  </div>

                  <div className="card-body p-4 pt-2">
                    {recentActivities.length > 0 ? (
                      recentActivities
                        .slice(0, 5)
                        .map((activity) => <ActivityItem key={activity.id} activity={activity} />)
                    ) : (
                      <div className="d-flex align-items-center justify-content-center h-100">
                        <p className="text-secondary small fst-italic text-center mb-0">
                          Belum ada aktivitas
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Recent Shipments Row */}
            <div className="card border-0 shadow-sm rounded-4">
              <div className="card-header bg-white border-0 p-4 pb-0">
                <h2 className="fs-5 fw-bold mb-1">Pengiriman Terbaru</h2>
                <div className="small text-secondary">
                  Resi terbaru yang baru dibuat atau masuk ke sistem SPID.
                </div>
              </div>

              <div className="card-body p-4 pt-2">
                {recentShipments.length > 0 ? (
                  recentShipments
                    .slice(0, 5)
                    .map((shipment) => <RecentShipmentItem key={shipment.id} shipment={shipment} />)
                ) : (
                  <p className="text-secondary small fst-italic text-center my-5">
                    Belum ada pengiriman terbaru
                  </p>
                )}
              </div>
            </div>
          </>
        )}

        <style>{`
          .spin-icon {
            animation: spin 1s linear infinite;
          }

          @keyframes spin {
            from {
              transform: rotate(0deg);
            }
            to {
              transform: rotate(360deg);
            }
          }
        `}</style>
      </div>
    </AdminLayout>
  );
}
