import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  MoreHorizontal,
  Package,
  UserRound,
  Box,
  Clock3,
  MapPin,
  Phone,
  Navigation,
  CheckCircle2,
  Circle,
  Loader2,
  AlertTriangle,
} from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import DriverMobileLayout from "@/layouts/DriverMobileLayout";
import { getDriverTaskDetailApi } from "@/api/driverService";

function SectionCard({ title, children }) {
  return (
    <section className="bg-white border rounded-4 p-3 p-lg-4 shadow-sm">
      <h2 className="h6 fw-bold mb-3">{title}</h2>
      {children}
    </section>
  );
}

function formatDateTime(value) {
  if (!value) return "-";

  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

function getRouteIcon(route, currentRouteId) {
  if (route.status === "RECEIVED" || route.status === "COMPLETED") {
    return <CheckCircle2 size={20} className="text-success" />;
  }

  if (route.id === currentRouteId) {
    return (
      <span
        className="rounded-circle bg-primary text-white d-flex align-items-center justify-content-center small fw-bold"
        style={{ width: 22, height: 22 }}
      >
        {route.route_order}
      </span>
    );
  }

  return <Circle size={20} className="text-secondary" />;
}

export default function TaskDetailDriverPage() {
  const navigate = useNavigate();
  const params = useParams();

  const assignmentId = params.assignmentId || params.id;

  const [taskDetail, setTaskDetail] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchTaskDetail = async () => {
    if (!assignmentId) {
      setError("Assignment ID tidak ditemukan pada URL.");
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      const res = await getDriverTaskDetailApi(assignmentId);

      if (res.success) {
        setTaskDetail(res.data);
      }
    } catch (err) {
      setError(err.message || "Gagal mengambil detail tugas driver.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchTaskDetail();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [assignmentId]);

  const shipment = taskDetail?.shipment;
  const currentRoute = taskDetail?.current_route;
  const items = taskDetail?.items || [];
  const routes = taskDetail?.routes || [];
  const logs = taskDetail?.logs || [];

  const actionText = useMemo(() => {
    if (!taskDetail) return "Mulai Pickup";

    if (taskDetail.task_status === "Diantar") return "Scan Barang";
    if (taskDetail.task_status === "Selesai") return "Tugas Selesai";

    return "Mulai Pickup";
  }, [taskDetail]);

  const actionButtonClass = taskDetail?.task_status === "Diantar" ? "btn-primary" : "btn-warning";

  return (
    <DriverMobileLayout>
      <div className="px-3 px-lg-4 py-3 py-lg-4 mx-auto" style={{ maxWidth: 1440 }}>
        <header className="d-flex align-items-center justify-content-between gap-3 mb-4">
          <button
            type="button"
            className="btn btn-light border rounded-4 d-flex align-items-center justify-content-center"
            onClick={() => navigate(-1)}
            style={{ width: 44, height: 44 }}
          >
            <ArrowLeft size={22} />
          </button>

          <div className="flex-grow-1">
            <p className="text-uppercase small fw-semibold text-primary mb-1 d-none d-lg-block">
              Driver
            </p>
            <h1 className="h3 fw-bold mb-0">Detail Tugas</h1>
          </div>

          <button
            type="button"
            className="btn btn-light border rounded-4 d-flex align-items-center justify-content-center"
            style={{ width: 44, height: 44 }}
          >
            <MoreHorizontal size={24} />
          </button>
        </header>

        {isLoading ? (
          <div className="bg-white border rounded-4 p-5 shadow-sm d-flex justify-content-center align-items-center">
            <Loader2 size={32} className="text-primary animate-spin" />
          </div>
        ) : error ? (
          <div className="alert alert-danger rounded-4 d-flex align-items-start gap-3">
            <AlertTriangle size={22} className="flex-shrink-0 mt-1" />
            <div>
              <div className="fw-bold mb-1">Gagal memuat detail tugas</div>
              <div className="small">{error}</div>
              <button
                type="button"
                className="btn btn-outline-danger btn-sm rounded-3 mt-3"
                onClick={fetchTaskDetail}
              >
                Coba Lagi
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="row g-3 g-xl-4">
              <div className="col-12 col-xl-8 col-xxl-9 d-flex flex-column gap-3">
                <section className="bg-white border rounded-4 p-3 p-lg-4 shadow-sm">
                  <div className="d-flex justify-content-between align-items-start gap-3">
                    <div className="flex-grow-1">
                      <div className="d-flex flex-wrap align-items-center gap-2 mb-2">
                        <span className="fw-bold text-primary">{shipment?.shipment_code}</span>
                        <span className="badge bg-warning-subtle text-warning-emphasis rounded-pill">
                          {taskDetail?.task_status}
                        </span>
                      </div>

                      <h2 className="h4 fw-bold mb-3">{shipment?.title}</h2>

                      <div className="row g-3">
                        <div className="col-12 col-md-4">
                          <div className="small text-secondary mb-1">
                            <UserRound size={16} className="me-1" />
                            Pengirim
                          </div>
                          <div className="fw-semibold">{shipment?.creator?.fullname || "-"}</div>
                        </div>

                        <div className="col-6 col-md-4">
                          <div className="small text-secondary mb-1">
                            <Box size={16} className="me-1" />
                            Barang
                          </div>
                          <div className="fw-semibold">{items.length} barang</div>
                        </div>

                        <div className="col-6 col-md-4">
                          <div className="small text-secondary mb-1">
                            <Clock3 size={16} className="me-1" />
                            Ditugaskan
                          </div>
                          <div className="fw-semibold">
                            {formatDateTime(taskDetail?.assigned_at)}
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="text-warning d-none d-lg-block">
                      <Package size={58} />
                    </div>
                  </div>
                </section>

                <section className="bg-white border border-warning rounded-4 p-3 p-lg-4 shadow-sm">
                  <div className="d-flex flex-column flex-lg-row gap-3 align-items-lg-center">
                    <div
                      className="rounded-3 bg-warning-subtle text-warning-emphasis d-flex align-items-center justify-content-center flex-shrink-0"
                      style={{ width: 48, height: 48 }}
                    >
                      <Package size={24} />
                    </div>

                    <div className="flex-grow-1">
                      <h2 className="h6 fw-bold text-warning-emphasis mb-1">Aksi Berikutnya</h2>
                      <p className="small text-secondary mb-0">
                        {taskDetail?.task_status === "Diantar"
                          ? "Scan barang saat sampai di tujuan aktif."
                          : "Ambil barang dari pengirim untuk memulai pengiriman."}
                      </p>
                    </div>

                    <button
                      type="button"
                      className={`btn ${actionButtonClass} text-white rounded-3 fw-semibold px-4 py-2`}
                    >
                      {actionText}
                    </button>
                  </div>
                </section>

                <div className="row g-3">
                  <div className="col-12 col-lg-6">
                    <SectionCard title="Informasi Pickup">
                      <div className="small text-secondary mb-1">
                        <MapPin size={16} className="me-1" />
                        Pengirim
                      </div>
                      <div className="fw-bold mb-3">{shipment?.creator?.fullname || "-"}</div>

                      <div className="small text-secondary mb-1">Kontak Pengirim</div>
                      <div className="fw-bold mb-3">{shipment?.creator?.phone || "-"}</div>

                      <div className="small text-secondary mb-1">Catatan</div>
                      <div className="small">{shipment?.description || "-"}</div>
                    </SectionCard>
                  </div>

                  <div className="col-12 col-lg-6">
                    <SectionCard title="Tujuan Saat Ini">
                      <div className="d-flex justify-content-between align-items-start gap-3">
                        <div>
                          <div className="fw-bold">
                            {currentRoute?.location?.name || "Belum ada tujuan"}
                          </div>
                          <div className="small text-secondary">
                            Route {currentRoute?.order || "-"}{" "}
                            <span className="badge bg-primary-subtle text-primary">Saat Ini</span>
                          </div>

                          <div className="small text-secondary mt-3">Penerima</div>
                          <div className="fw-semibold">
                            {currentRoute?.recipient?.fullname || "-"}
                          </div>

                          <div className="small text-secondary mt-3">Lokasi</div>
                          <div className="small">
                            {currentRoute?.location?.building || "-"}
                            {currentRoute?.location?.room ? ` • ${currentRoute.location.room}` : ""}
                          </div>

                          <div className="small text-secondary mt-3">Catatan Tujuan</div>
                          <div className="small">{currentRoute?.notes || "-"}</div>
                        </div>

                        <div className="d-flex flex-column gap-2">
                          <button type="button" className="btn btn-light border rounded-3">
                            <Phone size={18} />
                          </button>
                          <button type="button" className="btn btn-light border rounded-3">
                            <Navigation size={18} />
                          </button>
                        </div>
                      </div>
                    </SectionCard>
                  </div>
                </div>

                <SectionCard title="Barang / Dokumen">
                  {items.length > 0 ? (
                    <div className="row row-cols-1 row-cols-lg-2 g-3">
                      {items.map((item) => (
                        <div key={item.id} className="col">
                          <div className="border rounded-4 p-3 h-100 d-flex align-items-center gap-3">
                            <div
                              className="rounded-3 bg-primary-subtle text-primary d-flex align-items-center justify-content-center flex-shrink-0"
                              style={{ width: 42, height: 42 }}
                            >
                              <Package size={20} />
                            </div>

                            <div className="flex-grow-1">
                              <div className="fw-bold small">{item.item_name || "-"}</div>
                              <div className="small text-secondary">
                                {item.item_type} • {item.item_code}
                              </div>
                              <span className="badge bg-warning-subtle text-warning-emphasis">
                                {item.status || "Belum discan"}
                              </span>
                            </div>

                            <button
                              type="button"
                              className="btn btn-outline-primary btn-sm rounded-3"
                            >
                              Scan
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="small text-secondary">Belum ada barang pada tugas ini.</div>
                  )}
                </SectionCard>

                <SectionCard title="Riwayat Aktivitas">
                  {logs.length > 0 ? (
                    <div className="row row-cols-1 row-cols-lg-2 g-3">
                      {logs.map((log) => (
                        <div key={log.id} className="col">
                          <div className="border rounded-4 p-3 h-100">
                            <div className="small text-secondary mb-1">
                              {formatDateTime(log.createdAt)}
                            </div>
                            <div className="fw-semibold small text-dark">{log.action}</div>
                            <div className="small text-secondary">{log.description || "-"}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="small text-secondary">Belum ada aktivitas.</div>
                  )}
                </SectionCard>
              </div>

              <aside className="col-12 col-xl-4 col-xxl-3 d-flex flex-column gap-3">
                <SectionCard title="Alur Tujuan">
                  {routes.length > 0 ? (
                    routes.map((route, index) => (
                      <div key={route.id} className="d-flex gap-3">
                        <div className="d-flex flex-column align-items-center">
                          {getRouteIcon(route, currentRoute?.id)}

                          {index < routes.length - 1 && (
                            <div
                              className="bg-secondary-subtle"
                              style={{ width: 2, minHeight: 32 }}
                            />
                          )}
                        </div>

                        <div className="pb-3">
                          <div className="fw-semibold small">
                            {route.location?.name || `Tujuan ${route.route_order}`}
                          </div>
                          <div className="small text-secondary">
                            {route.recipient?.fullname || "-"} • {route.status || "PENDING"}
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="small text-secondary">Belum ada alur tujuan.</div>
                  )}
                </SectionCard>

                <section className="bg-white border rounded-4 p-3 p-lg-4 shadow-sm d-none d-xl-block">
                  <h2 className="h6 fw-bold mb-3">Aksi Tugas</h2>

                  <div className="d-grid gap-2">
                    <button
                      type="button"
                      className="btn btn-warning text-white rounded-3 fw-semibold"
                    >
                      Mulai Pickup
                    </button>
                    <button type="button" className="btn btn-outline-primary rounded-3">
                      Scan Barang
                    </button>
                    <button type="button" className="btn btn-outline-danger rounded-3">
                      Laporkan Masalah
                    </button>
                  </div>
                </section>
              </aside>
            </div>

            <div className="mt-3 d-grid d-xl-none">
              <button className={`btn ${actionButtonClass} text-white rounded-3 fw-semibold py-3`}>
                {actionText}
              </button>
            </div>
          </>
        )}
      </div>
    </DriverMobileLayout>
  );
}
