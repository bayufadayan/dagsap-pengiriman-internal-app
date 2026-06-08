import { Link } from "react-router-dom";
import {
  Bell,
  Clock3,
  History,
  Loader2,
  PackageCheck,
  RefreshCcw,
  MapPin,
  SearchX,
  Truck,
} from "lucide-react";

import DriverMobileLayout from "@/layouts/DriverMobileLayout";
import DriverStatCard from "@/components/features/driver/DriverStatCard";
import DriverTaskCard from "@/components/features/driver/DriverTaskCard";
import { useDriverDashboardQuery } from "@/hooks/queries/useDriverQueries";
import useAuthStore from "@/stores/authStore";
import { normalizeDriverDashboardData } from "@/lib/utils/dashboardUtils";
import { formatDateTime, getApiErrorMessage } from "@/lib/utils/driverMapper";

function SummaryPill({ icon: Icon, label, value, variant = "primary" }) {
  return (
    <div className="bg-white border rounded-4 p-3 shadow-sm h-100">
      <div className="d-flex align-items-center gap-3">
        <div
          className={`rounded-4 bg-${variant}-subtle text-${variant}-emphasis d-flex align-items-center justify-content-center flex-shrink-0`}
          style={{ width: 44, height: 44 }}
        >
          <Icon size={22} />
        </div>

        <div>
          <div className="small text-secondary">{label}</div>
          <div className="fs-4 fw-bold lh-sm">{value ?? 0}</div>
        </div>
      </div>
    </div>
  );
}

function HistoryItem({ item }) {
  const isProblem = ["CANCELLED", "FAILED", "DELAYED", "ISSUE_REPORTED"].includes(
    item.rawAssignmentStatus,
  );

  return (
    <article className="list-group-item p-3">
      <div className="d-flex align-items-start justify-content-between gap-3">
        <div className="overflow-hidden">
          <div className="fw-bold text-truncate">{item.shipmentCode}</div>
          <div className="small fw-semibold text-truncate">{item.title}</div>
          <div className="small text-secondary mt-1">
            {item.sender} • {item.routeCount} tujuan • {formatDateTime(item.finishedAt)}
          </div>
          {item.cancellationReason && (
            <div className="small text-danger mt-1 line-clamp-2">{item.cancellationReason}</div>
          )}
        </div>

        <span
          className={`badge rounded-pill flex-shrink-0 ${
            isProblem ? "bg-danger-subtle text-danger" : "bg-success-subtle text-success"
          }`}
        >
          {item.status}
        </span>
      </div>
    </article>
  );
}

export default function DashboardDriverPage() {
  const authUser = useAuthStore((state) => state.user);
  const dashboardQuery = useDriverDashboardQuery();
  const dashboard = normalizeDriverDashboardData(dashboardQuery.data);

  const activeTasks = dashboard.tasks;
  const recentHistory = dashboard.history.slice(0, 5);

  return (
    <DriverMobileLayout>
      <div className="px-3 px-lg-4 py-3 py-lg-4 mx-auto" style={{ maxWidth: 1440 }}>
        <header className="d-flex justify-content-between align-items-start gap-3 mb-4">
          <div>
            <p className="text-uppercase small fw-semibold text-primary mb-1">Beranda Driver</p>
            <h1 className="h2 fw-bold mb-1">Halo, {authUser?.fullname || "Driver"}</h1>
            <p className="text-secondary mb-0">Pantau ringkasan tugas pickup dan pengirimanmu.</p>
          </div>

          <button
            type="button"
            className="btn btn-light border rounded-4 position-relative shadow-sm d-none d-lg-inline-flex align-items-center justify-content-center flex-shrink-0"
            style={{ width: 48, height: 48 }}
            aria-label="Notifikasi"
          >
            <Bell size={22} />
          </button>
        </header>

        {dashboardQuery.isLoading ? (
          <div className="bg-white border rounded-4 p-5 shadow-sm d-flex justify-content-center">
            <Loader2 size={32} className="text-primary animate-spin" />
          </div>
        ) : dashboardQuery.isError ? (
          <div className="alert alert-danger rounded-4 small fw-semibold text-center py-4 mb-0">
            {getApiErrorMessage(dashboardQuery.error, "Gagal mengambil dashboard driver.")}

            <button
              type="button"
              className="btn btn-outline-danger btn-sm mt-2 d-block mx-auto"
              onClick={() => dashboardQuery.refetch()}
            >
              Coba Lagi
            </button>
          </div>
        ) : (
          <div className="row g-3 g-xl-4">
            <div className="col-12 col-xl-8 col-xxl-9 d-flex flex-column gap-3">
              <div className="row row-cols-3 g-2 g-md-3">
                {dashboard.stats.map((item) => (
                  <div key={item.label} className="col">
                    <DriverStatCard item={item} />
                  </div>
                ))}
              </div>

              <div className="row row-cols-2 row-cols-lg-4 g-2 g-md-3">
                <div className="col">
                  <SummaryPill
                    icon={Truck}
                    label="Total Tugas"
                    value={dashboard.summary.totalTasks}
                    variant="primary"
                  />
                </div>
                <div className="col">
                  <SummaryPill
                    icon={MapPin}
                    label="Aktif"
                    value={dashboard.summary.pickupTasks + dashboard.summary.inTransitTasks}
                    variant="warning"
                  />
                </div>
                <div className="col">
                  <SummaryPill
                    icon={PackageCheck}
                    label="Selesai"
                    value={dashboard.summary.completedTasks}
                    variant="success"
                  />
                </div>
                <div className="col">
                  <SummaryPill
                    icon={Clock3}
                    label="Kendala"
                    value={dashboard.summary.issueTasks + dashboard.summary.cancelledTasks}
                    variant="danger"
                  />
                </div>
              </div>

              <section>
                <div className="d-flex align-items-center justify-content-between mb-3">
                  <div>
                    <h2 className="h5 fw-bold mb-0">Tugas Aktif</h2>
                    <div className="small text-secondary">
                      Tugas pickup atau delivery yang perlu dikerjakan.
                    </div>
                  </div>

                  <Link to="/driver/tasks" className="btn btn-sm btn-light border rounded-3">
                    Lihat semua
                  </Link>
                </div>

                {activeTasks.length > 0 ? (
                  <div className="row row-cols-1 row-cols-lg-2 g-3">
                    {activeTasks.map((task) => (
                      <div key={task.assignmentId} className="col">
                        <DriverTaskCard task={task} />
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="bg-primary-subtle border border-primary-subtle rounded-4 p-4 text-center">
                    <div className="bg-white p-3 rounded-circle text-primary mb-3 shadow-sm d-inline-flex">
                      <SearchX size={32} />
                    </div>
                    <div className="fw-bold mb-1">Belum ada tugas aktif</div>
                    <div className="small text-secondary">
                      Saat ini tidak ada pickup atau pengiriman berjalan.
                    </div>
                  </div>
                )}
              </section>
            </div>

            <aside className="col-12 col-xl-4 col-xxl-3 d-flex flex-column gap-3">
              <section className="bg-white border rounded-4 shadow-sm overflow-hidden">
                <div className="p-3 border-bottom d-flex align-items-center justify-content-between gap-3">
                  <div>
                    <h2 className="h6 fw-bold mb-1">Riwayat Terbaru</h2>
                    <div className="small text-secondary">5 tugas terakhir</div>
                  </div>

                  <History size={20} className="text-secondary" />
                </div>

                <div className="list-group list-group-flush">
                  {recentHistory.length > 0 ? (
                    recentHistory.map((item) => <HistoryItem key={item.assignmentId} item={item} />)
                  ) : (
                    <div className="p-4 text-secondary small">Belum ada riwayat tugas.</div>
                  )}
                </div>
              </section>

              <button
                type="button"
                className="btn btn-outline-secondary rounded-4 fw-semibold"
                onClick={() => dashboardQuery.refetch()}
              >
                <RefreshCcw size={16} className="me-2" />
                Refresh Dashboard
              </button>
            </aside>
          </div>
        )}
      </div>
    </DriverMobileLayout>
  );
}
