import {
  Bell,
  Search,
  SlidersHorizontal,
  ChevronRight,
  UserRound,
  Box,
  Clock3,
} from "lucide-react";
import DriverMobileLayout from "@/layouts/DriverMobileLayout";
import { driverHistories } from "@/data/driverDummyData";

const filters = ["Semua", "Hari Ini", "Minggu Ini", "Bulan Ini"];

export default function HistoryDriverPage() {
  return (
    <DriverMobileLayout>
      <div className="px-3 px-lg-4 py-3 py-lg-4 mx-auto" style={{ maxWidth: 1440 }}>
        <header className="d-flex justify-content-between align-items-start gap-3 mb-4">
          <div>
            <p className="text-uppercase small fw-semibold text-primary mb-1">Driver</p>
            <h1 className="h2 fw-bold mb-1">Riwayat</h1>
            <p className="text-secondary mb-0">
              Lihat tugas pengiriman yang sudah kamu selesaikan.
            </p>
          </div>

          <button
            type="button"
            className="btn btn-light border rounded-4 position-relative shadow-sm d-none d-lg-inline-flex align-items-center justify-content-center flex-shrink-0"
            style={{ width: 48, height: 48 }}
          >
            <Bell size={22} />
            <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger">
              3
            </span>
          </button>
        </header>

        <div className="row g-3 g-xl-4">
          <div className="col-12 col-xl-8 col-xxl-9 d-flex flex-column gap-3">
            <section className="bg-white border rounded-4 p-3 shadow-sm">
              <div className="d-flex flex-column flex-lg-row gap-2">
                <div className="input-group border rounded-4 overflow-hidden flex-grow-1">
                  <span className="input-group-text bg-white border-0">
                    <Search size={20} className="text-secondary" />
                  </span>
                  <input
                    className="form-control border-0"
                    placeholder="Cari kode, judul, atau tujuan"
                    style={{ minHeight: 46 }}
                  />
                </div>

                <button className="btn btn-light border rounded-4 px-3 flex-shrink-0">
                  <SlidersHorizontal size={20} className="me-lg-2" />
                  <span className="d-none d-lg-inline">Filter</span>
                </button>
              </div>

              <div
                className="d-flex gap-2 overflow-auto pt-3 d-xl-none"
                style={{ scrollbarWidth: "none" }}
              >
                {filters.map((filter, index) => (
                  <button
                    key={filter}
                    type="button"
                    className={`btn rounded-pill px-4 flex-shrink-0 ${
                      index === 0 ? "btn-primary" : "btn-light border"
                    }`}
                  >
                    {filter}
                  </button>
                ))}
              </div>
            </section>

            <div className="d-flex justify-content-between align-items-center">
              <div className="fw-bold">12 Riwayat</div>
              <div className="small text-secondary">
                Urutkan: <span className="fw-bold text-dark">Terbaru</span>
              </div>
            </div>

            <div className="row row-cols-1 row-cols-lg-2 row-cols-xxl-3 g-3">
              {driverHistories.map((item) => (
                <div key={item.id} className="col">
                  <article className="bg-white border rounded-4 p-3 shadow-sm h-100">
                    <div className="d-flex justify-content-between align-items-start gap-3">
                      <div className="flex-grow-1">
                        <div className="fw-bold small text-primary">{item.id}</div>
                        <div className="fw-bold fs-5">{item.title}</div>
                      </div>

                      <div className="d-flex align-items-start gap-2 flex-shrink-0">
                        <span
                          className={`badge rounded-pill ${
                            item.variant === "danger"
                              ? "bg-danger-subtle text-danger"
                              : "bg-success-subtle text-success"
                          }`}
                        >
                          {item.status}
                        </span>
                        <ChevronRight className="text-secondary" />
                      </div>
                    </div>

                    <div className="small text-secondary mt-3">
                      <UserRound size={16} className="me-1" />
                      Dari: <span className="fw-semibold text-dark">{item.sender}</span>
                    </div>

                    <div className="small text-secondary mt-2">
                      <Box size={16} className="me-1" />
                      {item.itemCount} barang • {item.routeCount} tujuan
                    </div>

                    <div className="border-top mt-3 pt-3">
                      <div className="small text-secondary mb-1">
                        <Clock3 size={16} className="me-1" />
                        Selesai: {item.finishedAt}
                      </div>
                      <div className="small text-secondary">
                        Durasi: <span className="fw-semibold text-dark">{item.duration}</span>
                      </div>
                    </div>

                    {item.note && (
                      <div className="small text-danger mt-3 fw-semibold">Catatan: {item.note}</div>
                    )}
                  </article>
                </div>
              ))}
            </div>
          </div>

          <aside className="col-12 col-xl-4 col-xxl-3 d-none d-xl-flex flex-column gap-3">
            <section className="bg-white border rounded-4 p-3 p-lg-4 shadow-sm">
              <h2 className="h5 fw-bold mb-3">Filter Cepat</h2>

              <div className="d-grid gap-2">
                {filters.map((filter, index) => (
                  <button
                    key={filter}
                    type="button"
                    className={`btn text-start rounded-3 ${
                      index === 0 ? "btn-primary" : "btn-light border"
                    }`}
                  >
                    {filter}
                  </button>
                ))}
              </div>
            </section>

            <section className="bg-white border rounded-4 p-3 p-lg-4 shadow-sm">
              <h2 className="h5 fw-bold mb-3">Ringkasan</h2>

              <div className="d-grid gap-3">
                <div className="d-flex justify-content-between align-items-center">
                  <span className="text-secondary">Berhasil</span>
                  <span className="fw-bold text-success">10</span>
                </div>
                <div className="d-flex justify-content-between align-items-center">
                  <span className="text-secondary">Bermasalah</span>
                  <span className="fw-bold text-danger">2</span>
                </div>
                <div className="d-flex justify-content-between align-items-center">
                  <span className="text-secondary">Total selesai</span>
                  <span className="fw-bold text-dark">12</span>
                </div>
              </div>
            </section>
          </aside>
        </div>
      </div>
    </DriverMobileLayout>
  );
}
