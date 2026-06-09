import { useMemo, useState } from "react";
import { Bell, Loader2, Search, SearchX, SlidersHorizontal } from "lucide-react";

import DriverMobileLayout from "@/layouts/DriverMobileLayout";
import DriverStatCard from "@/components/features/driver/DriverStatCard";
import DriverTaskCard from "@/components/features/driver/DriverTaskCard";
import { useDriverTasksQuery } from "@/hooks/queries/useDriverQueries";
import { getApiErrorMessage } from "@/lib/utils/driverMapper";

const FILTERS = ["Semua", "Pickup", "Delivery", "Selesai", "Dibatalkan"];

export default function TasksDriverPage() {
  const [activeFilter, setActiveFilter] = useState("Semua");
  const [searchQuery, setSearchQuery] = useState("");

  const { data: tasks = [], isLoading, isError, error, refetch } = useDriverTasksQuery();

  const filteredTasks = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return tasks.filter((item) => {
      const matchesSearch =
        !query ||
        String(item.title || "")
          .toLowerCase()
          .includes(query) ||
        String(item.shipmentCode || "")
          .toLowerCase()
          .includes(query) ||
        String(item.sender || "")
          .toLowerCase()
          .includes(query);

      const matchesFilter = activeFilter === "Semua" || item.status === activeFilter;

      return matchesSearch && matchesFilter;
    });
  }, [tasks, searchQuery, activeFilter]);

  const driverStats = useMemo(() => {
    const pickupCount = tasks.filter((item) => item.status === "Pickup").length;
    const deliveryCount = tasks.filter((item) => item.status === "Delivery").length;
    const doneCount = tasks.filter((item) => item.status === "Selesai").length;

    return [
      {
        label: "Pickup",
        value: pickupCount,
        description: "Menunggu diambil",
        variant: "warning",
      },
      {
        label: "Delivery",
        value: deliveryCount,
        description: "Sedang diantar",
        variant: "primary",
      },
      {
        label: "Selesai",
        value: doneCount,
        description: "Tugas selesai",
        variant: "success",
      },
    ];
  }, [tasks]);

  function resetFilter() {
    setSearchQuery("");
    setActiveFilter("Semua");
  }

  return (
    <DriverMobileLayout>
      <div className="px-3 px-lg-4 py-3 py-lg-4 mx-auto" style={{ maxWidth: 1440 }}>
        <header className="d-flex justify-content-between align-items-start gap-3 mb-4">
          <div>
            <p className="text-uppercase small fw-semibold text-primary mb-1">Driver</p>
            <h1 className="h2 fw-bold mb-1">Tugas Saya</h1>
            <p className="text-secondary mb-0">Pantau pickup dan delivery aktifmu.</p>
          </div>

          <button
            type="button"
            className="btn btn-light border rounded-4 position-relative shadow-sm d-none d-lg-inline-flex align-items-center justify-content-center flex-shrink-0"
            style={{ width: 48, height: 48 }}
          >
            <Bell size={22} />
          </button>
        </header>

        <div className="row g-3 g-xl-4">
          <div className="col-12 col-xl-8 col-xxl-9 d-flex flex-column gap-3">
            <div className="row row-cols-3 g-2 g-md-3">
              {driverStats.map((item) => (
                <div key={item.label} className="col">
                  <DriverStatCard item={item} />
                </div>
              ))}
            </div>

            <section className="bg-white border rounded-4 p-3 shadow-sm">
              <div className="d-flex flex-column flex-lg-row gap-2">
                <div className="input-group border rounded-4 overflow-hidden flex-grow-1">
                  <span className="input-group-text bg-white border-0">
                    <Search size={20} className="text-secondary" />
                  </span>

                  <input
                    type="search"
                    className="form-control border-0"
                    placeholder="Cari kode SPID, judul, atau pengirim..."
                    value={searchQuery}
                    onChange={(event) => setSearchQuery(event.target.value)}
                    style={{ minHeight: 46 }}
                  />
                </div>

                <button type="button" className="btn btn-light border rounded-4 px-3">
                  <SlidersHorizontal size={20} className="me-lg-2" />
                  <span className="d-none d-lg-inline">Filter</span>
                </button>
              </div>

              <div className="d-flex gap-2 overflow-auto pt-3 scrollbar-thin-x">
                {FILTERS.map((filter) => (
                  <button
                    key={filter}
                    type="button"
                    onClick={() => setActiveFilter(filter)}
                    className={`btn rounded-pill px-4 flex-shrink-0 ${
                      activeFilter === filter ? "btn-primary" : "btn-light border"
                    }`}
                  >
                    {filter}
                  </button>
                ))}
              </div>
            </section>

            <div className="d-flex justify-content-between align-items-center">
              <div className="fw-bold">{filteredTasks.length} Tugas Ditemukan</div>
              <div className="small text-secondary">
                Urutkan: <span className="fw-bold text-dark">Terbaru</span>
              </div>
            </div>

            {isLoading ? (
              <div className="bg-white border rounded-4 p-5 shadow-sm d-flex justify-content-center">
                <Loader2 size={32} className="text-primary animate-spin" />
              </div>
            ) : isError ? (
              <div className="alert alert-danger rounded-4 small fw-semibold text-center py-4 mb-0">
                {getApiErrorMessage(error, "Gagal mengambil data tugas.")}

                <button
                  type="button"
                  className="btn btn-outline-danger btn-sm mt-2 d-block mx-auto"
                  onClick={() => refetch()}
                >
                  Coba Lagi
                </button>
              </div>
            ) : filteredTasks.length > 0 ? (
              <div className="row row-cols-1 row-cols-lg-2 row-cols-xxl-3 g-3">
                {filteredTasks.map((task) => (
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

                <div className="fw-bold mb-1">Tidak ada tugas ditemukan</div>

                <div className="small text-secondary mb-3">
                  Kamu tidak memiliki tugas di kategori ini.
                </div>

                {(searchQuery || activeFilter !== "Semua") && (
                  <button
                    type="button"
                    className="btn btn-outline-primary btn-sm rounded-3 px-4"
                    onClick={resetFilter}
                  >
                    Reset Filter
                  </button>
                )}
              </div>
            )}
          </div>

          <aside className="col-12 col-xl-4 col-xxl-3 d-none d-xl-flex flex-column gap-3">
            <section className="bg-white border rounded-4 p-3 p-lg-4 shadow-sm">
              <h2 className="h5 fw-bold mb-3">Filter Cepat</h2>

              <div className="d-grid gap-2">
                {FILTERS.map((filter) => (
                  <button
                    key={filter}
                    type="button"
                    onClick={() => setActiveFilter(filter)}
                    className={`btn text-start rounded-3 ${
                      activeFilter === filter ? "btn-primary" : "btn-light border"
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
                <div className="d-flex justify-content-between">
                  <span className="text-secondary">Total aktif</span>
                  <span className="fw-bold">{tasks.length}</span>
                </div>

                <div className="d-flex justify-content-between">
                  <span className="text-secondary">Pickup</span>
                  <span className="fw-bold text-warning">{driverStats[0].value}</span>
                </div>

                <div className="d-flex justify-content-between">
                  <span className="text-secondary">Delivery</span>
                  <span className="fw-bold text-primary">{driverStats[1].value}</span>
                </div>

                <div className="d-flex justify-content-between">
                  <span className="text-secondary">Selesai</span>
                  <span className="fw-bold text-success">{driverStats[2].value}</span>
                </div>
              </div>
            </section>
          </aside>
        </div>
      </div>
    </DriverMobileLayout>
  );
}
