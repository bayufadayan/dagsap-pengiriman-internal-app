import AdminLayout from "@/layouts/AdminLayout";
import { Link } from "react-router-dom";
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  ClipboardList,
  Package,
  RefreshCcw,
  Truck,
  Users,
} from "lucide-react";

import { useAdminDashboardQuery } from "@/hooks/queries/useAdminQueries";
import {
  DataState,
  PageHeader,
  StatusBadge,
} from "@/components/features/admin/AdminSharedComponents";
import { formatDateTime, getShipmentCounts } from "@/lib/utils/adminUtils";
import { normalizeAdminDashboardData } from "@/lib/utils/dashboardUtils";
import { getApiErrorMessage } from "@/lib/utils/apiError";

function StatCard({ label, value, description, icon: Icon, variant = "primary" }) {
  return (
    <div className="bg-white border rounded-4 p-3 shadow-sm h-100">
      <div className="d-flex align-items-start justify-content-between gap-3">
        <div>
          <div className="small text-secondary mb-1">{label}</div>
          <div className="fs-3 fw-bold lh-sm">{value ?? 0}</div>
          <div className="small text-secondary mt-1">{description}</div>
        </div>

        <div
          className={`rounded-4 bg-${variant}-subtle text-${variant}-emphasis d-flex align-items-center justify-content-center`}
          style={{ width: 44, height: 44 }}
        >
          <Icon size={22} />
        </div>
      </div>
    </div>
  );
}

function WeeklyChart({ data = [] }) {
  const maxValue = Math.max(...data.map((item) => Number(item.total || 0)), 1);

  return (
    <div className="bg-white border rounded-4 shadow-sm p-4 h-100">
      <div className="d-flex align-items-center justify-content-between mb-4">
        <div>
          <h2 className="h6 fw-bold mb-1">Pengiriman 7 Hari Terakhir</h2>
          <div className="small text-secondary">Ringkasan pengajuan terbaru</div>
        </div>
      </div>

      <div className="d-flex align-items-end gap-3" style={{ minHeight: 180 }}>
        {data.map((item) => {
          const value = Number(item.total || 0);
          const height = Math.max(12, (value / maxValue) * 150);

          return (
            <div key={item.date} className="flex-fill text-center">
              <div className="small fw-bold mb-2">{value}</div>
              <div
                className="bg-primary rounded-top-3 mx-auto"
                style={{ height, width: "70%", minWidth: 22 }}
                title={`${item.date}: ${value}`}
              />
              <div className="small text-secondary mt-2">
                {new Date(item.date).toLocaleDateString("id-ID", { weekday: "short" })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function RecentShipmentList({ shipments = [] }) {
  return (
    <div className="bg-white border rounded-4 shadow-sm h-100 overflow-hidden">
      <div className="p-3 border-bottom d-flex align-items-center justify-content-between">
        <div>
          <h2 className="h6 fw-bold mb-1">Pengiriman Terbaru</h2>
          <div className="small text-secondary">5 pengiriman terakhir</div>
        </div>
        <Link to="/admin/shipments" className="btn btn-sm btn-light border rounded-3">
          Lihat semua
        </Link>
      </div>

      <div className="list-group list-group-flush">
        {shipments.length === 0 ? (
          <div className="p-4 text-secondary small">Belum ada pengiriman.</div>
        ) : (
          shipments.map((shipment) => {
            const counts = getShipmentCounts(shipment);

            return (
              <Link
                key={shipment.id}
                to="/admin/shipments"
                className="list-group-item list-group-item-action p-3"
              >
                <div className="d-flex align-items-start justify-content-between gap-3">
                  <div className="overflow-hidden">
                    <div className="fw-bold text-truncate">{shipment.shipment_code}</div>
                    <div className="small text-secondary text-truncate">{shipment.title}</div>
                    <div className="small text-secondary mt-1">
                      {shipment.creator?.fullname || "-"} • {counts.itemCount} barang •{" "}
                      {counts.routeCount} tujuan
                    </div>
                  </div>
                  <StatusBadge status={shipment.status} />
                </div>
              </Link>
            );
          })
        )}
      </div>
    </div>
  );
}

function RecentActivityList({ activities = [] }) {
  return (
    <div className="bg-white border rounded-4 shadow-sm h-100 overflow-hidden">
      <div className="p-3 border-bottom">
        <h2 className="h6 fw-bold mb-1">Aktivitas Terbaru</h2>
        <div className="small text-secondary">Log operasional terkini</div>
      </div>

      <div className="list-group list-group-flush">
        {activities.length === 0 ? (
          <div className="p-4 text-secondary small">Belum ada aktivitas.</div>
        ) : (
          activities.map((activity) => (
            <div key={activity.id} className="list-group-item p-3">
              <div className="fw-semibold small">{activity.description || activity.action}</div>
              <div className="small text-secondary mt-1">
                {activity.actor?.fullname || "Sistem"} • {activity.shipment?.shipment_code || "-"} •{" "}
                {formatDateTime(activity.createdAt)}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default function DashboardAdminPage() {
  const dashboardQuery = useAdminDashboardQuery();
  const dashboard = normalizeAdminDashboardData(dashboardQuery.data);
  const summary = dashboard.summary;

  const stats = [
    {
      label: "Total Pengiriman",
      value: summary.totalShipments,
      description: "Seluruh data pengiriman",
      icon: Package,
      variant: "primary",
    },
    {
      label: "Menunggu Plotting",
      value: summary.pendingAssignments,
      description: "Belum punya driver",
      icon: ClipboardList,
      variant: "warning",
    },
    {
      label: "Aktif Berjalan",
      value: summary.activeShipments,
      description: "Driver sedang bertugas",
      icon: Truck,
      variant: "info",
    },
    {
      label: "Selesai",
      value: summary.completedShipments,
      description: "Pengiriman completed",
      icon: CheckCircle2,
      variant: "success",
    },
    {
      label: "Kendala",
      value: summary.issueShipments,
      description: "Cancel, delay, atau failed",
      icon: AlertTriangle,
      variant: "danger",
    },
    {
      label: "Total User",
      value: summary.totalUsers,
      description: `${summary.totalDrivers ?? 0} driver terdaftar`,
      icon: Users,
      variant: "secondary",
    },
  ];

  return (
    <AdminLayout title="Dashboard Admin">
      <div className="d-flex flex-column gap-4">
        <PageHeader
          title="Dashboard Admin"
          description="Pantau ringkasan pengiriman, driver, dan aktivitas operasional."
          icon={Activity}
          breadcrumb={[{ label: "Dashboard", active: true }]}
          action={
            <button
              type="button"
              className="btn btn-outline-secondary rounded-3"
              onClick={() => dashboardQuery.refetch()}
            >
              <RefreshCcw size={16} className="me-2" />
              Refresh
            </button>
          }
        />

        <DataState
          isLoading={dashboardQuery.isLoading}
          error={dashboardQuery.error ? getApiErrorMessage(dashboardQuery.error) : null}
          loadingText="Memuat dashboard admin..."
        >
          <div className="row g-3">
            {stats.map((stat) => (
              <div key={stat.label} className="col-12 col-md-6 col-xl-4">
                <StatCard {...stat} />
              </div>
            ))}
          </div>

          <div className="row g-4">
            <div className="col-12 col-xl-7">
              <WeeklyChart data={dashboard.weeklyShipments} />
            </div>
            <div className="col-12 col-xl-5">
              <RecentShipmentList shipments={dashboard.shipments} />
            </div>
            <div className="col-12">
              <RecentActivityList activities={dashboard.recentActivities} />
            </div>
          </div>
        </DataState>
      </div>
    </AdminLayout>
  );
}
