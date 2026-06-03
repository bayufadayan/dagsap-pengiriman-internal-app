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
    <section className="bg-white border rounded-4 p-3 p-lg-4 shadow-sm">
      <h2 className="h6 fw-bold mb-3">{title}</h2>
      {children}
    </section>
  );
}

export default function TaskDetailDriverPage() {
  const navigate = useNavigate();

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

        <div className="row g-3 g-xl-4">
          <div className="col-12 col-xl-8 col-xxl-9 d-flex flex-column gap-3">
            <section className="bg-white border rounded-4 p-3 p-lg-4 shadow-sm">
              <div className="d-flex justify-content-between align-items-start gap-3">
                <div className="flex-grow-1">
                  <div className="d-flex flex-wrap align-items-center gap-2 mb-2">
                    <span className="fw-bold text-primary">{driverTaskDetail.id}</span>
                    <span className="badge bg-warning-subtle text-warning-emphasis rounded-pill">
                      Menunggu Pickup
                    </span>
                  </div>

                  <h2 className="h4 fw-bold mb-3">{driverTaskDetail.title}</h2>

                  <div className="row g-3">
                    <div className="col-12 col-md-4">
                      <div className="small text-secondary mb-1">
                        <UserRound size={16} className="me-1" />
                        Pengirim
                      </div>
                      <div className="fw-semibold">{driverTaskDetail.sender}</div>
                    </div>

                    <div className="col-6 col-md-4">
                      <div className="small text-secondary mb-1">
                        <Box size={16} className="me-1" />
                        Barang
                      </div>
                      <div className="fw-semibold">{driverTaskDetail.itemCount} barang</div>
                    </div>

                    <div className="col-6 col-md-4">
                      <div className="small text-secondary mb-1">
                        <Clock3 size={16} className="me-1" />
                        Ditugaskan
                      </div>
                      <div className="fw-semibold">{driverTaskDetail.assignedAt}</div>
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
                    Ambil barang dari pengirim untuk memulai pengiriman.
                  </p>
                </div>

                <button
                  type="button"
                  className="btn btn-warning text-white rounded-3 fw-semibold px-4 py-2"
                >
                  Mulai Pickup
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
                  <div className="fw-bold mb-3">{driverTaskDetail.sender}</div>

                  <div className="small text-secondary mb-1">Lokasi Pickup</div>
                  <div className="fw-bold">{driverTaskDetail.pickupLocation}</div>
                  <div className="small text-secondary mb-3">{driverTaskDetail.pickupAddress}</div>

                  <div className="small text-secondary mb-1">Catatan</div>
                  <div className="small">{driverTaskDetail.pickupNote}</div>
                </SectionCard>
              </div>

              <div className="col-12 col-lg-6">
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
              <div className="row row-cols-1 row-cols-lg-2 g-3">
                {driverTaskDetail.items.map((item) => (
                  <div key={item.id} className="col">
                    <div className="border rounded-4 p-3 h-100 d-flex align-items-center gap-3">
                      <div
                        className="rounded-3 bg-primary-subtle text-primary d-flex align-items-center justify-content-center flex-shrink-0"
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

                      <button type="button" className="btn btn-outline-primary btn-sm rounded-3">
                        Scan
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </SectionCard>

            <SectionCard title="Riwayat Aktivitas">
              <div className="row row-cols-1 row-cols-lg-2 g-3">
                {driverTaskDetail.activities.map((activity) => (
                  <div key={activity} className="col">
                    <div className="border rounded-4 p-3 h-100">
                      <div className="small text-secondary mb-1">Hari ini, 09:15</div>
                      <div className="small fw-semibold text-dark">{activity}</div>
                    </div>
                  </div>
                ))}
              </div>
            </SectionCard>
          </div>

          <aside className="col-12 col-xl-4 col-xxl-3 d-flex flex-column gap-3">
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

            <section className="bg-white border rounded-4 p-3 p-lg-4 shadow-sm d-none d-xl-block">
              <h2 className="h6 fw-bold mb-3">Aksi Tugas</h2>

              <div className="d-grid gap-2">
                <button type="button" className="btn btn-warning text-white rounded-3 fw-semibold">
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
          <button className="btn btn-warning text-white rounded-3 fw-semibold py-3">
            Mulai Pickup
          </button>
        </div>
      </div>
    </DriverMobileLayout>
  );
}
