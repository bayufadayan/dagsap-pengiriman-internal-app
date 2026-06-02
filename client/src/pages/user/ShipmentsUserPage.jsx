import { useState, useEffect, useMemo } from "react";
import { Bell, Loader2, SearchX } from "lucide-react";
import UserLayout from "@/layouts/UserLayout";
import ShipmentCard from "@/components/features/user/ShipmentCard";
import SearchBar from "@/components/shared/search/SearchBar";
import { getMyShipmentsApi } from "@/api/shipmentService";

// Helper Format Tanggal
function formatDateTime(isoString) {
  const date = new Date(isoString);
  return date.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

// Mapper: Menerjemahkan data dari Backend agar sesuai dengan format UI (ShipmentCard)
function mapShipmentData(apiData) {
  return apiData.map((item) => {
    // Penentuan warna UI berdasarkan status backend
    const getStatusVariant = (status) => {
      if (status === "PENDING") return "warning";
      if (status === "COMPLETED") return "success";
      if (status === "CANCELLED") return "danger";
      return "primary";
    };

    // Penentuan label bahasa Indonesia
    const getStatusLabel = (status) => {
      const map = {
        PENDING: "Menunggu",
        DRIVER_ASSIGNED: "Driver Ditugaskan",
        IN_TRANSIT: "Dalam Perjalanan",
        PARTIAL_DELIVERED: "Sebagian Selesai",
        COMPLETED: "Selesai",
        CANCELLED: "Dibatalkan",
      };
      return map[status] || status;
    };

    // Cek apakah ada assignment driver yang aktif (bukan cancelled)
    const activeAssignment = item.assignments?.find((a) => a.status !== "CANCELLED");
    const driverName = activeAssignment?.driver?.fullname || null;

    return {
      dbId: item.id, // ID Angka (BIGINT)
      id: item.shipment_code, // SPID-xxxx (Ini yang akan dipakai di URL)
      title: item.title,
      status: getStatusLabel(item.status),
      rawStatus: item.status,
      statusVariant: getStatusVariant(item.status),
      itemCount: item.itemCount || 0,
      routeCount: item.routeCount || 0,
      currentRoute: item.status === "PENDING" ? "Menunggu admin" : "Sedang diproses",
      driver: driverName,
      time: formatDateTime(item.createdAt),
      type: "package",
    };
  });
}

const FILTERS = ["Semua", "Aktif", "Menunggu", "Selesai", "Dibatalkan"];

export default function ShipmentsUserPage() {
  const [shipments, setShipments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const [activeFilter, setActiveFilter] = useState("Semua");
  const [searchQuery, setSearchQuery] = useState("");

  // Fungsi Fetch API
  const fetchShipments = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await getMyShipmentsApi();
      if (res.success) {
        const mappedData = mapShipmentData(res.data);
        setShipments(mappedData);
      }
    // eslint-disable-next-line no-unused-vars
    } catch (err) {
      setError("Gagal mengambil data pengiriman. Silakan muat ulang.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchShipments();
  }, []);

  // Logika Filter & Search otomatis update
  const filteredShipments = useMemo(() => {
    return shipments.filter((item) => {
      // 1. Text Search (Judul atau SPID)
      const matchesSearch =
        item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.id.toLowerCase().includes(searchQuery.toLowerCase());

      // 2. Tab Kategori
      let matchesFilter = true;
      if (activeFilter === "Aktif") {
        matchesFilter = ["DRIVER_ASSIGNED", "IN_TRANSIT", "PARTIAL_DELIVERED"].includes(
          item.rawStatus,
        );
      } else if (activeFilter === "Menunggu") {
        matchesFilter = item.rawStatus === "PENDING";
      } else if (activeFilter === "Selesai") {
        matchesFilter = item.rawStatus === "COMPLETED";
      } else if (activeFilter === "Dibatalkan") {
        matchesFilter = item.rawStatus === "CANCELLED";
      }

      return matchesSearch && matchesFilter;
    });
  }, [shipments, searchQuery, activeFilter]);

  // Kalkulasi Angka Summary
  const summary = useMemo(() => {
    return {
      aktif: shipments.filter((i) =>
        ["DRIVER_ASSIGNED", "IN_TRANSIT", "PARTIAL_DELIVERED"].includes(i.rawStatus),
      ).length,
      menunggu: shipments.filter((i) => i.rawStatus === "PENDING").length,
      selesai: shipments.filter((i) => i.rawStatus === "COMPLETED").length,
      dibatalkan: shipments.filter((i) => i.rawStatus === "CANCELLED").length,
    };
  }, [shipments]);

  return (
    <UserLayout>
      <div className="px-3 px-lg-4 py-3 py-lg-4">
        <header className="d-flex justify-content-between align-items-start mb-4">
          <div>
            <p className="text-uppercase small fw-semibold text-primary mb-1">Pengiriman</p>
            <h1 className="display-6 fw-bold mb-1">Pengiriman Saya</h1>
            <p className="text-secondary mb-0">Pantau semua pengiriman yang kamu buat.</p>
          </div>

          <button
            type="button"
            className="btn btn-light border rounded-4 position-relative shadow-sm d-none d-lg-inline-flex align-items-center justify-content-center"
            style={{ width: 48, height: 48 }}
          >
            <Bell size={20} />
            <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger">
              3
            </span>
          </button>
        </header>

        <div className="row g-4">
          {/* KOLOM DAFTAR PENGIRIMAN */}
          <div className="col-12 col-xxl-8 d-flex flex-column gap-3">
            <SearchBar
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari SPID atau judul pengiriman..."
            />

            <div
              className="d-flex gap-2 overflow-auto pb-2 d-xxl-none"
              style={{ scrollbarWidth: "none" }}
            >
              {FILTERS.map((filter) => (
                <button
                  key={filter}
                  type="button"
                  onClick={() => setActiveFilter(filter)}
                  className={`btn btn-sm rounded-pill px-3 flex-shrink-0 ${
                    activeFilter === filter ? "btn-primary" : "btn-light border"
                  }`}
                >
                  {filter}
                </button>
              ))}
            </div>

            <div className="d-flex justify-content-between align-items-center mb-1">
              <div className="fw-bold text-primary small">
                {filteredShipments.length} Pengiriman
              </div>
              <div className="small text-secondary">
                Urutkan: <span className="fw-semibold text-dark">Terbaru</span>
              </div>
            </div>

            {/* AREA RENDER */}
            {isLoading ? (
              <div className="d-flex justify-content-center align-items-center py-5">
                <Loader2 size={32} className="text-primary animate-spin" />
              </div>
            ) : error ? (
              <div className="alert alert-danger rounded-4 small fw-semibold text-center py-4">
                {error}
                <button
                  className="btn btn-outline-danger btn-sm mt-2 d-block mx-auto"
                  onClick={fetchShipments}
                >
                  Coba Lagi
                </button>
              </div>
            ) : filteredShipments.length > 0 ? (
              <div className="row row-cols-1 row-cols-xxl-2 g-3">
                {filteredShipments.map((shipment) => (
                  <div key={shipment.id} className="col">
                    <ShipmentCard shipment={shipment} />
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-primary-subtle border border-primary-subtle rounded-4 p-4 mt-1 d-flex flex-column align-items-center text-center">
                <div className="bg-white p-3 rounded-circle text-primary mb-3 shadow-sm">
                  <SearchX size={32} />
                </div>
                <div className="fw-bold mb-1">Tidak menemukan pengiriman</div>
                <div className="small text-secondary mb-3">
                  Coba gunakan kata kunci lain atau reset filter pencarian.
                </div>
                {(searchQuery || activeFilter !== "Semua") && (
                  <button
                    className="btn btn-outline-primary btn-sm rounded-3 px-4"
                    onClick={() => {
                      setSearchQuery("");
                      setActiveFilter("Semua");
                    }}
                  >
                    Reset Pencarian
                  </button>
                )}
              </div>
            )}
          </div>

          {/* KOLOM KANAN (Desktop Filter & Summary) */}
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
              <h2 className="h5 fw-bold mb-3">Ringkasan Status</h2>
              <div className="d-grid gap-3">
                <div className="d-flex justify-content-between align-items-center">
                  <span className="text-secondary">Aktif / Perjalanan</span>
                  <span className="fw-bold text-primary">{summary.aktif}</span>
                </div>
                <div className="d-flex justify-content-between align-items-center">
                  <span className="text-secondary">Menunggu Driver</span>
                  <span className="fw-bold text-warning">{summary.menunggu}</span>
                </div>
                <div className="d-flex justify-content-between align-items-center">
                  <span className="text-secondary">Selesai</span>
                  <span className="fw-bold text-success">{summary.selesai}</span>
                </div>
                <div className="d-flex justify-content-between align-items-center">
                  <span className="text-secondary">Dibatalkan</span>
                  <span className="fw-bold text-danger">{summary.dibatalkan}</span>
                </div>
              </div>
            </section>
          </div>
        </div>
      </div>
    </UserLayout>
  );
}
