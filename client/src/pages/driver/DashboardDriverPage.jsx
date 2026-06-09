import { Link } from "react-router-dom";
import { Bell, CheckCircle2, Loader2, PackageCheck, ScanLine, Truck } from "lucide-react";

import DriverMobileLayout from "@/layouts/DriverMobileLayout";
import DriverStatCard from "@/components/features/driver/DriverStatCard";
import DriverTaskCard from "@/components/features/driver/DriverTaskCard";
import { useDriverDashboardQuery } from "@/hooks/queries/useDriverQueries";
import { normalizeDriverDashboardData } from "@/lib/utils/dashboardUtils";
import { getApiErrorMessage } from "@/lib/utils/driverMapper";

function getGreeting() {
  const hour = new Date().getHours();

  if (hour >= 4 && hour < 11) return "Selamat pagi";
  if (hour >= 11 && hour < 15) return "Selamat siang";
  if (hour >= 15 && hour < 18) return "Selamat sore";

  return "Selamat malam";
}

export default function DashboardDriverPage() {
  const { data, isLoading, isError, error, refetch } = useDriverDashboardQuery();
  const dashboardData = normalizeDriverDashboardData(data);
  const tasks = dashboardData.tasks || [];
  const history = dashboardData.history || [];
  const activeTask = tasks[0] || null;

  return (
    <DriverMobileLayout>
      <div className="px-3 px-lg-4 py-3 py-lg-4 mx-auto" style={{ maxWidth: 1440 }}>
        <header className="d-flex justify-content-between align-items-start gap-3 mb-4">
          <div>
            <p className="text-uppercase small fw-semibold text-primary mb-1">Beranda Driver</p>
            <h1 className="h2 fw-bold mb-1">{getGreeting()}</h1>
            <p className="text-secondary mb-0">
              Mulai pickup, lanjutkan delivery, dan pantau tugasmu.
            </p>
          </div>

          <button
            type="button"
            className="btn btn-light border rounded-4 position-relative shadow-sm d-none d-lg-inline-flex align-items-center justify-content-center flex-shrink-0"
            style={{ width: 48, height: 48 }}
          >
            <Bell size={22} />
          </button>
        </header>

        {isLoading ? (
          <div className="bg-white border rounded-4 p-5 shadow-sm d-flex justify-content-center">
            <Loader2 size={32} className="text-primary animate-spin" />
          </div>
        ) : isError ? (
          <div className="alert alert-danger rounded-4 text-center">
            {getApiErrorMessage(error, "Gagal mengambil dashboard driver.")}
            <button
              type="button"
              className="btn btn-outline-danger btn-sm mt-2 d-block mx-auto"
              onClick={() => refetch()}
            >
              Coba Lagi
            </button>
          </div>
        ) : (
          <div className="row g-3 g-xl-4">
            <div className="col-12 col-xl-8 d-flex flex-column gap-3">
              <div className="row row-cols-3 g-2 g-md-3">
                {dashboardData.stats.map((item) => (
                  <div key={item.label} className="col">
                    <DriverStatCard item={item} />
                  </div>
                ))}
              </div>

              <section
                className="bg-white border rounded-4 p-3 p-lg-4 shadow-sm overflow-hidden"
                style={{ background: "linear-gradient(135deg, rgba(29,114,184,.1), #fff 64%)" }}
              >
                <div className="d-flex align-items-center gap-3">
                  <div
                    className="rounded-4 bg-primary text-white d-flex align-items-center justify-content-center flex-shrink-0"
                    style={{ width: 56, height: 56 }}
                  >
                    <Truck size={28} />
                  </div>

                  <div className="flex-grow-1" style={{ minWidth: 0 }}>
                    <h2 className="h5 fw-bold mb-1">Operasional Hari Ini</h2>
                    <p className="small text-secondary mb-0">
                      {dashboardData.summary.totalTasks || 0} total tugas,{" "}
                      {dashboardData.summary.issueTasks || 0} butuh perhatian.
                    </p>
                  </div>

                  <Link
                    to="/driver/tasks"
                    className="btn btn-primary rounded-3 fw-semibold d-none d-md-inline-flex"
                  >
                    Lihat Tugas
                  </Link>
                </div>
              </section>

              <section>
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <h2 className="h5 fw-bold mb-0">Tugas Aktif</h2>
                  <Link to="/driver/tasks" className="small fw-semibold text-decoration-none">
                    Lihat semua
                  </Link>
                </div>

                {tasks.length > 0 ? (
                  <div className="row row-cols-1 row-cols-lg-2 g-3">
                    {tasks.slice(0, 4).map((task) => (
                      <div key={task.assignmentId} className="col">
                        <DriverTaskCard task={task} />
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="bg-white border rounded-4 p-4 text-center text-secondary shadow-sm">
                    Tidak ada tugas aktif saat ini.
                  </div>
                )}
              </section>
            </div>

            <aside className="col-12 col-xl-4 d-flex flex-column gap-3">
              <section className="bg-white border rounded-4 p-3 p-lg-4 shadow-sm">
                <h2 className="h5 fw-bold mb-3">Aksi Cepat</h2>

                <div className="d-grid gap-2">
                  {activeTask ? (
                    <Link
                      to={`/driver/tasks/${encodeURIComponent(activeTask.assignmentId)}`}
                      className="btn btn-primary rounded-3 py-2 fw-semibold"
                    >
                      <ScanLine size={18} className="me-2" />
                      Buka Tugas Aktif
                    </Link>
                  ) : (
                    <Link
                      to="/driver/tasks"
                      className="btn btn-outline-primary rounded-3 py-2 fw-semibold"
                    >
                      <PackageCheck size={18} className="me-2" />
                      Cek Tugas
                    </Link>
                  )}

                  <Link
                    to="/driver/history"
                    className="btn btn-light border rounded-3 py-2 fw-semibold"
                  >
                    <CheckCircle2 size={18} className="me-2" />
                    Riwayat Delivery
                  </Link>
                </div>
              </section>

              <section className="bg-white border rounded-4 p-3 p-lg-4 shadow-sm">
                <h2 className="h5 fw-bold mb-3">Riwayat Terakhir</h2>

                {history.length > 0 ? (
                  <div className="d-grid gap-3">
                    {history.slice(0, 4).map((item) => (
                      <div
                        key={item.assignmentId || item.id}
                        className="border rounded-4 p-3 bg-light"
                      >
                        <div className="fw-bold text-truncate">{item.shipmentCode}</div>
                        <div className="small text-secondary text-truncate">{item.title}</div>
                        <div className="small text-success fw-semibold mt-1">{item.status}</div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="small text-secondary">Belum ada riwayat.</div>
                )}
              </section>
            </aside>
          </div>
        )}
      </div>
    </DriverMobileLayout>
  );
}
