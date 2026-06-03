import { useState, useEffect, useMemo } from "react";
import { Bell, Loader2, SearchX, Search, SlidersHorizontal } from "lucide-react";
import DriverMobileLayout from "@/layouts/DriverMobileLayout";
import DriverStatCard from "@/components/features/driver/DriverStatCard";
import DriverTaskCard from "@/components/features/driver/DriverTaskCard";
import { getDriverTasksApi } from "@/api/shipmentService";

function mapDriverTasksData(apiData) {
  return apiData.map((item) => {
    const pendingRoutes = item.routes?.filter((r) => r.status !== "RECEIVED") || [];
    const currentRoute =
      pendingRoutes.length > 0 ? pendingRoutes[0] : item.routes?.[item.routes?.length - 1];

    let taskStatus = "Pickup";
    let variant = "warning";
    let actionLabel = "Mulai Pickup";

    if (["IN_TRANSIT", "PARTIAL_DELIVERED"].includes(item.status)) {
      taskStatus = "Diantar";
      variant = "primary";
      actionLabel = "Lihat Detail Tujuan";
    } else if (item.status === "COMPLETED") {
      taskStatus = "Selesai";
      variant = "success";
      actionLabel = "Lihat Riwayat";
    } else if (item.status === "CANCELLED") {
      taskStatus = "Dibatalkan";
      variant = "danger";
      actionLabel = "Tugas Dibatalkan";
    }

    return {
      dbId: item.id,
      id: item.shipment_code,
      title: item.title,
      status: taskStatus,
      rawStatus: item.status,
      variant,
      sender: item.creator?.fullname || "Admin",
      itemCount: item.items?.length || "-",
      routeCount: item.routes?.length || 0,
      currentDestination: currentRoute?.location?.name || "Lokasi Akhir",
      pickupLocation: "Lokasi Pengirim",
      address: currentRoute?.location?.building || "Kantor Pusat Dagsap",
      eta: "Segera",
      action: actionLabel,
    };
  });
}

const FILTERS = ["Semua", "Pickup", "Diantar", "Selesai"];

export default function TasksDriverPage() {
  const [tasks, setTasks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeFilter, setActiveFilter] = useState("Semua");
  const [searchQuery, setSearchQuery] = useState("");

  const fetchTasks = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const res = await getDriverTasksApi();

      if (res.success) {
        setTasks(mapDriverTasksData(res.data));
      }
    // eslint-disable-next-line no-unused-vars
    } catch (err) {
      setError("Gagal mengambil data tugas. Silakan muat ulang halaman.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchTasks();
  }, []);

  const filteredTasks = useMemo(() => {
    return tasks.filter((item) => {
      const query = searchQuery.toLowerCase();

      const matchesSearch =
        item.title.toLowerCase().includes(query) ||
        item.id.toLowerCase().includes(query) ||
        item.sender.toLowerCase().includes(query);

      const matchesFilter = activeFilter === "Semua" || item.status === activeFilter;

      return matchesSearch && matchesFilter;
    });
  }, [tasks, searchQuery, activeFilter]);

  const driverStats = useMemo(() => {
    const pickupCount = tasks.filter((i) => i.status === "Pickup").length;
    const diantarCount = tasks.filter((i) => i.status === "Diantar").length;
    const selesaiCount = tasks.filter((i) => i.status === "Selesai").length;

    return [
      {
        label: "Selesai",
        value: selesaiCount,
        description: "Total pengiriman",
        variant: "success",
      },
      {
        label: "Di Jalan",
        value: diantarCount,
        description: "Sedang diantar",
        variant: "primary",
      },
      {
        label: "Pickup",
        value: pickupCount,
        description: "Menunggu diambil",
        variant: "warning",
      },
    ];
  }, [tasks]);

  const resetFilter = () => {
    setSearchQuery("");
    setActiveFilter("Semua");
  };

  return (
    <DriverMobileLayout>
      <div className="px-3 px-lg-4 py-3 py-lg-4 mx-auto" style={{ maxWidth: 1440 }}>
        <header className="d-flex justify-content-between align-items-start gap-3 mb-4">
          <div>
            <p className="text-uppercase small fw-semibold text-primary mb-1">Driver</p>
            <h1 className="h2 fw-bold mb-1">Tugas Saya</h1>
            <p className="text-secondary mb-0">Pantau pickup dan pengiriman aktifmu.</p>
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
            <div className="row row-cols-1 row-cols-md-3 g-3">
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
                    onChange={(e) => setSearchQuery(e.target.value)}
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
              <div className="bg-white border rounded-4 p-5 shadow-sm d-flex justify-content-center align-items-center">
                <Loader2 size={32} className="text-primary animate-spin" />
              </div>
            ) : error ? (
              <div className="alert alert-danger rounded-4 small fw-semibold text-center py-4 mb-0">
                {error}
                <button
                  type="button"
                  className="btn btn-outline-danger btn-sm mt-2 d-block mx-auto"
                  onClick={fetchTasks}
                >
                  Coba Lagi
                </button>
              </div>
            ) : filteredTasks.length > 0 ? (
              <div className="row row-cols-1 row-cols-lg-2 row-cols-xxl-3 g-3">
                {filteredTasks.map((task) => (
                  <div key={task.id} className="col">
                    <DriverTaskCard task={task} />
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-primary-subtle border border-primary-subtle rounded-4 p-4 mt-1 d-flex flex-column align-items-center text-center">
                <div className="bg-white p-3 rounded-circle text-primary mb-3 shadow-sm">
                  <SearchX size={32} />
                </div>
                <div className="fw-bold mb-1">Tidak ada tugas ditemukan</div>
                <div className="small text-secondary mb-3">
                  Kamu tidak memiliki tugas di kategori ini, atau coba ubah kata kunci pencarian.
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
              <h2 className="h5 fw-bold mb-3">Ringkasan Tugas</h2>

              <div className="d-grid gap-3">
                <div className="d-flex justify-content-between">
                  <span className="text-secondary">Total tugas</span>
                  <span className="fw-bold">{tasks.length}</span>
                </div>
                <div className="d-flex justify-content-between">
                  <span className="text-secondary">Pickup</span>
                  <span className="fw-bold text-warning">{driverStats[2]?.value || 0}</span>
                </div>
                <div className="d-flex justify-content-between">
                  <span className="text-secondary">Di jalan</span>
                  <span className="fw-bold text-primary">{driverStats[1]?.value || 0}</span>
                </div>
                <div className="d-flex justify-content-between">
                  <span className="text-secondary">Selesai</span>
                  <span className="fw-bold text-success">{driverStats[0]?.value || 0}</span>
                </div>
              </div>
            </section>

            <section className="bg-white border rounded-4 p-3 p-lg-4 shadow-sm">
              <h2 className="h5 fw-bold mb-3">Aksi Cepat</h2>

              <div className="d-grid gap-2">
                <button
                  type="button"
                  className="btn btn-outline-primary rounded-3"
                  onClick={() => setActiveFilter("Pickup")}
                >
                  Lihat tugas pickup
                </button>
                <button type="button" className="btn btn-outline-primary rounded-3">
                  Buka scan barang
                </button>
                <button type="button" className="btn btn-outline-secondary rounded-3">
                  Cek riwayat tugas
                </button>
              </div>
            </section>
          </aside>
        </div>
      </div>
    </DriverMobileLayout>
  );
}
