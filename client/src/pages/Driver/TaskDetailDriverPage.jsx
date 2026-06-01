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
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import DriverMobileLayout from "@/layouts/DriverMobileLayout";
import { driverTaskDetail } from "@/data/driverDummyData";

function SectionCard({ title, children }) {
  return (
    <section className="bg-white border rounded-4 p-3 shadow-sm">
      <h2 className="h6 fw-bold mb-3">{title}</h2>
      {children}
    </section>
  );
}

export default function TaskDetailDriverPage() {
  const navigate = useNavigate();

  return (
    <DriverMobileLayout>
      <div className="px-3 px-lg-4 py-3 py-lg-4">
        <header className="d-flex align-items-center justify-content-between mb-3">
          <button className="btn btn-link text-dark p-0" onClick={() => navigate(-1)}>
            <ArrowLeft size={22} />
          </button>

          <h1 className="h6 fw-bold mb-0">Detail Tugas</h1>

          <button className="btn btn-link text-dark p-0">
            <MoreHorizontal size={24} />
          </button>
        </header>
        <div className="row g-4">
          <div className="col-12 col-xxl-8 d-flex flex-column gap-3">
            <section className="bg-white border rounded-4 p-3 p-lg-4 shadow-sm">
              <div className="d-flex justify-content-between align-items-start gap-3">
                <div>
                  <div className="fw-bold">{driverTaskDetail.id}</div>
                  <h2 className="h4 fw-bold mb-3">{driverTaskDetail.title}</h2>

                  <div className="small text-secondary mb-2">
                    <UserRound size={16} className="me-1" />
                    Dari: <span className="fw-semibold">{driverTaskDetail.sender}</span>
                  </div>

                  <div className="small text-secondary mb-2">
                    <Box size={16} className="me-1" />
                    {driverTaskDetail.itemCount} barang • {driverTaskDetail.routeCount} tujuan
                  </div>

                  <div className="small text-secondary">
                    <Clock3 size={16} className="me-1" />
                    Ditugaskan: {driverTaskDetail.assignedAt}
                  </div>
                </div>

                <div className="text-warning d-none d-lg-block">
                  <Package size={58} />
                </div>
              </div>
            </section>

            <section className="bg-white border rounded-4 p-3 p-lg-4 shadow-sm border-warning">
              <div className="d-flex gap-3 align-items-start">
                <div
                  className="rounded-3 bg-warning-subtle text-warning-emphasis d-flex align-items-center justify-content-center flex-shrink-0"
                  style={{ width: 44, height: 44 }}
                >
                  <Package size={22} />
                </div>

                <div className="flex-grow-1">
                  <h2 className="h6 fw-bold text-warning-emphasis mb-1">Aksi Berikutnya</h2>
                  <p className="small mb-3">Ambil barang dari pengirim untuk memulai pengiriman.</p>

                  <button className="btn btn-warning text-white w-100 rounded-3 fw-semibold">
                    Mulai Pickup
                  </button>
                </div>
              </div>
            </section>

            <SectionCard title="Riwayat Aktivitas">
              {driverTaskDetail.activities.map((activity) => (
                <div key={activity} className="small text-secondary mb-2">
                  Hari ini, 09:15
                  <br />
                  <span className="text-dark">{activity}</span>
                </div>
              ))}
            </SectionCard>
          </div>

          <div className="col-12 col-xxl-4 d-flex flex-column gap-3">
            <SectionCard title="Informasi Pickup">
              <div className="small text-secondary mb-1">
                <MapPin size={16} className="me-1" />
                Pengirim
              </div>
              <div className="fw-bold mb-3">{driverTaskDetail.sender}</div>

              <div className="small text-secondary mb-1">Lokasi Pickup</div>
              <div className="fw-bold">{driverTaskDetail.pickupLocation}</div>
              <div className="small text-secondary mb-3">{driverTaskDetail.pickupAddress}</div>

              <div className="small text-secondary mb-1">Catatan</div>
              <div className="small">{driverTaskDetail.pickupNote}</div>
            </SectionCard>

            <SectionCard title="Tujuan Saat Ini">
              <div className="d-flex justify-content-between align-items-start gap-3">
                <div>
                  <div className="fw-bold">{driverTaskDetail.currentDestination}</div>
                  <div className="small text-secondary">
                    {driverTaskDetail.currentRoute}{" "}
                    <span className="badge bg-primary-subtle text-primary">Saat Ini</span>
                  </div>

                  <div className="small text-secondary mt-3">
                    <Clock3 size={16} className="me-1" />
                    Estimasi tiba
                  </div>
                  <div className="fw-semibold">{driverTaskDetail.eta}</div>

                  <div className="small text-secondary mt-3">Catatan Tujuan</div>
                  <div className="small">{driverTaskDetail.destinationNote}</div>
                </div>

                <div className="d-flex flex-column gap-2">
                  <button className="btn btn-light border rounded-3">
                    <Phone size={18} />
                  </button>
                  <button className="btn btn-light border rounded-3">
                    <Navigation size={18} />
                  </button>
                </div>
              </div>
            </SectionCard>

            <SectionCard title="Barang / Dokumen">
              {driverTaskDetail.items.map((item) => (
                <div key={item.id} className="d-flex align-items-center gap-3 py-2 border-bottom">
                  <div
                    className="rounded-3 bg-primary-subtle text-primary d-flex align-items-center justify-content-center"
                    style={{ width: 42, height: 42 }}
                  >
                    <Package size={20} />
                  </div>

                  <div className="flex-grow-1">
                    <div className="fw-bold small">{item.name}</div>
                    <div className="small text-secondary">
                      {item.type} • {item.id}
                    </div>
                    <span className="badge bg-warning-subtle text-warning-emphasis">
                      Belum discan
                    </span>
                  </div>

                  <button className="btn btn-outline-primary btn-sm rounded-3">Scan</button>
                </div>
              ))}
            </SectionCard>

            <SectionCard title="Alur Tujuan">
              {driverTaskDetail.routes.map((route, index) => (
                <div key={route.order} className="d-flex gap-3">
                  <div className="d-flex flex-column align-items-center">
                    {route.done ? (
                      <CheckCircle2 size={20} className="text-success" />
                    ) : route.active ? (
                      <span
                        className="rounded-circle bg-primary text-white d-flex align-items-center justify-content-center small fw-bold"
                        style={{ width: 22, height: 22 }}
                      >
                        {route.order}
                      </span>
                    ) : (
                      <Circle size={20} className="text-secondary" />
                    )}

                    {index < driverTaskDetail.routes.length - 1 && (
                      <div className="bg-secondary-subtle" style={{ width: 2, minHeight: 32 }} />
                    )}
                  </div>

                  <div className="pb-3">
                    <div className="fw-semibold small">{route.title}</div>
                    <div className="small text-secondary">{route.status}</div>
                  </div>
                </div>
              ))}
            </SectionCard>
          </div>
        </div>

        <div className="mt-3 d-grid d-xxl-none">
          <button className="btn btn-warning text-white rounded-3 fw-semibold py-3">
            Mulai Pickup
          </button>
        </div>
      </div>
    </DriverMobileLayout>
  );
}
