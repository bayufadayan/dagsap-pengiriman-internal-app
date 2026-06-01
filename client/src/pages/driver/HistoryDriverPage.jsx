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
      <div className="px-3 px-lg-4 py-3 py-lg-4">
        <header className="d-flex justify-content-between align-items-start mb-4">
          <div>
            <p className="text-uppercase small fw-semibold text-primary mb-1">Driver</p>
            <h1 className="display-6 fw-bold mb-1">Riwayat</h1>
            <p className="text-secondary mb-0">
              Lihat tugas pengiriman yang sudah kamu selesaikan.
            </p>
          </div>

          <button
            className="btn btn-light border rounded-4 position-relative shadow-sm d-none d-lg-inline-flex align-items-center justify-content-center"
            style={{ width: 48, height: 48 }}
          >
            <Bell size={22} />
            <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger">
              3
            </span>
          </button>
        </header>

        <div className="row g-4">
          <div className="col-12 col-xxl-8 d-flex flex-column gap-3">
            <div className="d-flex gap-2 mb-1">
              <div className="input-group bg-white border rounded-4 shadow-sm overflow-hidden">
                <span className="input-group-text bg-white border-0">
                  <Search size={20} className="text-secondary" />
                </span>
                <input
                  className="form-control border-0"
                  placeholder="Cari kode, judul, atau tujuan"
                  style={{ minHeight: 48 }}
                />
              </div>

              <button className="btn btn-light border rounded-4 shadow-sm px-3">
                <SlidersHorizontal size={20} />
              </button>
            </div>

            <div className="d-flex gap-2 overflow-auto pb-2 d-xxl-none">
              {filters.map((filter, index) => (
                <button
                  key={filter}
                  className={`btn rounded-pill px-4 ${
                    index === 0 ? "btn-primary" : "btn-light border"
                  }`}
                >
                  {filter}
                </button>
              ))}
            </div>

            <div className="d-flex justify-content-between mb-1">
              <div className="fw-bold">12 Riwayat</div>
              <div className="small text-secondary">
                Urutkan: <span className="fw-bold text-dark">Terbaru</span>
              </div>
            </div>

            <div className="row row-cols-1 row-cols-xxl-2 g-3">
              {driverHistories.map((item) => (
                <div key={item.id} className="col">
                  <article className="bg-white border rounded-4 p-3 shadow-sm h-100">
                    <div className="d-flex justify-content-between">
                      <div>
                        <div className="fw-bold">{item.id}</div>
                        <div className="fw-bold fs-5">{item.title}</div>
                      </div>

                      <div className="d-flex gap-2">
                        <span
                          className={`badge rounded-pill align-self-start ${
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

                    <div className="d-flex justify-content-between small text-secondary mt-3">
                      <span>
                        <Clock3 size={16} className="me-1" />
                        Selesai: {item.finishedAt}
                      </span>
                      <span>Durasi: {item.duration}</span>
                    </div>

                    {item.note && (
                      <div className="small text-danger mt-3 fw-semibold">Catatan: {item.note}</div>
                    )}
                  </article>
                </div>
              ))}
            </div>
          </div>

          <div className="col-12 col-xxl-4 d-none d-xxl-flex flex-column gap-3">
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
          </div>
        </div>
      </div>
    </DriverMobileLayout>
  );
}
