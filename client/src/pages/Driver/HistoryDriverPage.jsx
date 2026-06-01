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
      <div className="px-3 pt-4 pb-3">
        <header className="d-flex justify-content-between align-items-start mb-4">
          <div>
            <h1 className="h3 fw-bold mb-2">Riwayat</h1>
            <p className="text-secondary mb-0">
              Lihat tugas pengiriman yang sudah kamu selesaikan.
            </p>
          </div>

          <button
            className="btn btn-light border rounded-4 position-relative shadow-sm"
            style={{ width: 48, height: 48 }}
          >
            <Bell size={22} />
            <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger">
              3
            </span>
          </button>
        </header>

        <div className="d-flex gap-2 mb-3">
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

        <div className="d-flex gap-2 overflow-auto pb-2 mb-3">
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

        <div className="d-flex justify-content-between mb-3">
          <div className="fw-bold">12 Riwayat</div>
          <div className="small text-secondary">
            Urutkan: <span className="fw-bold text-dark">Terbaru</span>
          </div>
        </div>

        <div className="d-flex flex-column gap-2">
          {driverHistories.map((item) => (
            <article key={item.id} className="bg-white border rounded-4 p-3 shadow-sm">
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
          ))}
        </div>
      </div>
    </DriverMobileLayout>
  );
}
