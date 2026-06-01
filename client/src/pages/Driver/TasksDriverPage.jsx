import { Bell, Search, SlidersHorizontal } from "lucide-react";
import DriverMobileLayout from "@/layouts/DriverMobileLayout";
import DriverStatCard from "@/components/driver/DriverStatCard";
import DriverTaskCard from "@/components/driver/DriverTaskCard";
import { driverStats, driverTasks } from "@/data/driverDummyData";

const filters = ["Semua", "Pickup", "Diantar", "Selesai"];

export default function TasksDriverPage() {
  return (
    <DriverMobileLayout>
      <div className="px-3 pt-4 pb-3">
        <header className="d-flex justify-content-between align-items-start mb-4">
          <div>
            <h1 className="h3 fw-bold mb-1">Tugas Saya</h1>
            <p className="text-secondary mb-0">Pantau pickup dan pengiriman aktifmu.</p>
          </div>

          <button
            type="button"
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
          {driverStats.map((item) => (
            <DriverStatCard key={item.label} item={item} />
          ))}
        </div>

        <div className="d-flex gap-2 mb-3">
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

        <div className="d-flex gap-2 overflow-auto pb-2 mb-3">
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

        <div className="d-flex justify-content-between align-items-center mb-3">
          <div className="fw-bold">4 Tugas Aktif</div>
          <div className="small text-secondary">
            Urutkan: <span className="fw-bold text-dark">Terbaru</span>
          </div>
        </div>

        <div className="d-flex flex-column gap-2">
          {driverTasks.map((task) => (
            <DriverTaskCard key={task.id} task={task} />
          ))}
        </div>
      </div>
    </DriverMobileLayout>
  );
}
