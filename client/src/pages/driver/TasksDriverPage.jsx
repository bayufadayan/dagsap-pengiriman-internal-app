import { Bell, Search, SlidersHorizontal } from "lucide-react";
import DriverMobileLayout from "@/layouts/DriverMobileLayout";
import DriverStatCard from "@/components/features/driver/DriverStatCard";
import DriverTaskCard from "@/components/features/driver/DriverTaskCard";
import { driverStats, driverTasks } from "@/data/driverDummyData";

const filters = ["Semua", "Pickup", "Diantar", "Selesai"];

export default function TasksDriverPage() {
  return (
    <DriverMobileLayout>
      <div className="px-3 px-lg-4 py-3 py-lg-4">
        <header className="d-flex justify-content-between align-items-start mb-4">
          <div>
            <p className="text-uppercase small fw-semibold text-primary mb-1">Driver</p>
            <h1 className="display-6 fw-bold mb-1">Tugas Saya</h1>
            <p className="text-secondary mb-0">Pantau pickup dan pengiriman aktifmu.</p>
          </div>

          <button
            type="button"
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
            <div className="row row-cols-1 row-cols-md-3 g-3">
              {driverStats.map((item) => (
                <div key={item.label} className="col">
                  <DriverStatCard item={item} />
                </div>
              ))}
            </div>

            <div className="d-flex gap-2 mb-1">
              <div className="input-group bg-white border rounded-4 shadow-sm overflow-hidden">
                <span className="input-group-text bg-white border-0">
                  <Search size={20} className="text-secondary" />
                </span>
                <input
                  type="search"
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
                  type="button"
                  className={`btn rounded-pill px-4 ${
                    index === 0 ? "btn-primary" : "btn-light border"
                  }`}
                >
                  {filter}
                </button>
              ))}
            </div>

            <div className="d-flex justify-content-between align-items-center mb-1">
              <div className="fw-bold">4 Tugas Aktif</div>
              <div className="small text-secondary">
                Urutkan: <span className="fw-bold text-dark">Terbaru</span>
              </div>
            </div>

            <div className="row row-cols-1 row-cols-xxl-2 g-3">
              {driverTasks.map((task) => (
                <div key={task.id} className="col">
                  <DriverTaskCard task={task} />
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
              <h2 className="h5 fw-bold mb-3">Ringkasan Hari Ini</h2>

              <div className="d-grid gap-3">
                {driverStats.map((item) => (
                  <div
                    key={item.label}
                    className="d-flex justify-content-between align-items-center"
                  >
                    <span className="text-secondary">{item.label}</span>
                    <span className="fw-bold text-dark">{item.value}</span>
                  </div>
                ))}
              </div>
            </section>

            <section className="bg-white border rounded-4 p-3 p-lg-4 shadow-sm">
              <h2 className="h5 fw-bold mb-3">Aksi Cepat</h2>

              <div className="d-grid gap-2">
                <button className="btn btn-outline-primary rounded-3">Lihat tugas pickup</button>
                <button className="btn btn-outline-primary rounded-3">Buka scan barang</button>
                <button className="btn btn-outline-secondary rounded-3">Cek profil driver</button>
              </div>
            </section>
          </div>
        </div>
      </div>
    </DriverMobileLayout>
  );
}
