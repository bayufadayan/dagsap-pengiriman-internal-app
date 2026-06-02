import { useState, useEffect, useMemo } from "react";
import { Bell, Loader2, SearchX, Search, SlidersHorizontal } from "lucide-react";
import DriverMobileLayout from "@/layouts/DriverMobileLayout";
import DriverStatCard from "@/components/features/driver/DriverStatCard";
import DriverTaskCard from "@/components/features/driver/DriverTaskCard";
import { getDriverTasksApi } from "@/api/shipmentService";

// Mapper: Menerjemahkan data backend ke format yang dimengerti DriverTaskCard
function mapDriverTasksData(apiData) {
  return apiData.map((item) => {
    // Cari rute yang sedang aktif (belum RECEIVED)
    const pendingRoutes = item.routes?.filter((r) => r.status !== "RECEIVED") || [];
    const currentRoute =
      pendingRoutes.length > 0 ? pendingRoutes[0] : item.routes?.[item.routes?.length - 1];

    let taskStatus = "Pickup";
    let variant = "warning"; // Kuning buat pickup
    let actionLabel = "Mulai Pickup";

    if (["IN_TRANSIT", "PARTIAL_DELIVERED"].includes(item.status)) {
      taskStatus = "Diantar";
      variant = "primary"; // Biru buat di jalan
      actionLabel = "Lihat Detail Tujuan";
    } else if (item.status === "COMPLETED") {
      taskStatus = "Selesai";
      variant = "success"; // Hijau buat kelar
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
      variant: variant,
      sender: item.creator?.fullname || "Admin",
      itemCount: item.items?.length || "-", // Fallback jika items tidak ter-join di query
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

  // Fetch Data API
  const fetchTasks = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await getDriverTasksApi();
      if (res.success) {
        const mappedData = mapDriverTasksData(res.data);
        setTasks(mappedData);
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

  // Logika Filter & Search berjalan otomatis
  const filteredTasks = useMemo(() => {
    return tasks.filter((item) => {
      // 1. Text Search (Judul, SPID, Pengirim)
      const query = searchQuery.toLowerCase();
      const matchesSearch =
        item.title.toLowerCase().includes(query) ||
        item.id.toLowerCase().includes(query) ||
        item.sender.toLowerCase().includes(query);

      // 2. Tab Filter
      let matchesFilter = true;
      if (activeFilter !== "Semua") {
        matchesFilter = item.status === activeFilter;
      }

      return matchesSearch && matchesFilter;
    });
  }, [tasks, searchQuery, activeFilter]);

  // Kalkulasi Summary (Untuk DriverStatCard)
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
      { label: "Di Jalan", value: diantarCount, description: "Sedang diantar", variant: "primary" },
      { label: "Pickup", value: pickupCount, description: "Menunggu diambil", variant: "warning" },
    ];
  }, [tasks]);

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
          {/* KOLOM KIRI (Daftar Tugas) */}
          <div className="col-12 col-xxl-8 d-flex flex-column gap-3">
            {/* Area Statistik Cards */}
            <div className="row row-cols-1 row-cols-md-3 g-3">
              {driverStats.map((item) => (
                <div key={item.label} className="col">
                  <DriverStatCard item={item} />
                </div>
              ))}
            </div>

            {/* Area Pencarian */}
            <div className="d-flex gap-2 mb-1">
              <div className="input-group bg-white border rounded-4 shadow-sm overflow-hidden">
                <span className="input-group-text bg-white border-0">
                  <Search size={20} className="text-secondary" />
                </span>
                <input
                  type="search"
                  className="form-control border-0"
                  placeholder="Cari kode SPID, judul, atau pengirim..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  style={{ minHeight: 48 }}
                />
              </div>
              <button className="btn btn-light border rounded-4 shadow-sm px-3 flex-shrink-0">
                <SlidersHorizontal size={20} />
              </button>
            </div>

            {/* Navigasi Filter Mobile */}
            <div
              className="d-flex gap-2 overflow-auto pb-2 d-xxl-none"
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

            <div className="d-flex justify-content-between align-items-center mb-1">
              <div className="fw-bold text-primary small">
                {filteredTasks.length} Tugas Ditemukan
              </div>
              <div className="small text-secondary">
                Urutkan: <span className="fw-bold text-dark">Terbaru</span>
              </div>
            </div>

            {/* AREA RENDER TUGAS */}
            {isLoading ? (
              <div className="d-flex justify-content-center align-items-center py-5">
                <Loader2 size={32} className="text-primary animate-spin" />
              </div>
            ) : error ? (
              <div className="alert alert-danger rounded-4 small fw-semibold text-center py-4">
                {error}
                <button
                  className="btn btn-outline-danger btn-sm mt-2 d-block mx-auto"
                  onClick={fetchTasks}
                >
                  Coba Lagi
                </button>
              </div>
            ) : filteredTasks.length > 0 ? (
              <div className="row row-cols-1 row-cols-xxl-2 g-3">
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
                    className="btn btn-outline-primary btn-sm rounded-3 px-4"
                    onClick={() => {
                      setSearchQuery("");
                      setActiveFilter("Semua");
                    }}
                  >
                    Reset Filter
                  </button>
                )}
              </div>
            )}
          </div>

          {/* KOLOM KANAN (Filter Cepat & Aksi Desktop) */}
          <div className="col-12 col-xxl-4 d-none d-xxl-flex flex-column gap-3">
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
              <h2 className="h5 fw-bold mb-3">Aksi Cepat</h2>
              <div className="d-grid gap-2">
                <button
                  className="btn btn-outline-primary rounded-3"
                  onClick={() => setActiveFilter("Pickup")}
                >
                  Lihat tugas pickup
                </button>
                <button className="btn btn-outline-primary rounded-3">Buka scan barang</button>
                <button className="btn btn-outline-secondary rounded-3">Cek riwayat tugas</button>
              </div>
            </section>
          </div>
        </div>
      </div>
    </DriverMobileLayout>
  );
}
