import { useState, useEffect, useMemo } from "react";
import { Bell, Loader2, SearchX } from "lucide-react";
import UserLayout from "@/layouts/UserLayout";
import IncomingShipmentCard from "@/components/features/user/IncomingShipmentCard";
import SearchBar from "@/components/shared/search/SearchBar";
import { getIncomingShipmentsApi } from "@/api/shipmentService";

// Mapper: Mengubah data Backend menjadi format yang dimengerti oleh IncomingShipmentCard
function mapIncomingData(apiData) {
  return apiData.map((item) => {
    // Ambil rute yang ditujukan untuk user ini (karena di backend di-filter via recipient_user_id)
    const myRoute = item.routes?.[0] || {};

    // Tentukan status penerimaan
    let statusLabel = "Menunggu";
    let variant = "purple"; // Sesuai desain default IncomingShipmentCard kamu

    if (myRoute.status === "RECEIVED") {
      statusLabel = "Diterima";
      variant = "success";
    } else if (item.status === "CANCELLED" || item.status === "DELAYED") {
      statusLabel = "Bermasalah";
      variant = "danger";
    }

    return {
      dbId: item.id, // ID Asli database
      id: item.shipment_code, // SPID-xxxx
      title: item.title,
      status: statusLabel,
      rawStatus: item.status,
      statusVariant: variant,
      sender: item.creator?.fullname || "Admin",
      itemCount: item.items?.length || "-", // Backend getIncoming mungkin tidak bawa items count, jadi kita amankan dengan fallback
      currentPosition: `Rute Ke-${myRoute.route_order} (${myRoute.location?.name || "Tujuan"})`,
      eta:
        statusLabel === "Diterima"
          ? new Date(myRoute.receive_at).toLocaleDateString("id-ID")
          : "Menunggu update",
      type: "package",
    };
  });
}

const FILTERS = ["Semua", "Menunggu", "Diterima", "Bermasalah"];

export default function IncomingUserPage() {
  const [incoming, setIncoming] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const [activeFilter, setActiveFilter] = useState("Semua");
  const [searchQuery, setSearchQuery] = useState("");

  // Fetch Data API
  const fetchIncoming = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await getIncomingShipmentsApi();
      if (res.success) {
        const mappedData = mapIncomingData(res.data);
        setIncoming(mappedData);
      }
    // eslint-disable-next-line no-unused-vars
    } catch (err) {
      setError("Gagal mengambil data penerimaan. Silakan muat ulang.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchIncoming();
  }, []);

  // Filter & Search Otomatis
  const filteredIncoming = useMemo(() => {
    return incoming.filter((item) => {
      // 1. Text Search (Berdasarkan Judul, SPID, atau Nama Pengirim)
      const query = searchQuery.toLowerCase();
      const matchesSearch =
        item.title.toLowerCase().includes(query) ||
        item.id.toLowerCase().includes(query) ||
        item.sender.toLowerCase().includes(query);

      // 2. Tab Kategori
      let matchesFilter = true;
      if (activeFilter === "Menunggu") {
        matchesFilter = item.status === "Menunggu";
      } else if (activeFilter === "Diterima") {
        matchesFilter = item.status === "Diterima";
      } else if (activeFilter === "Bermasalah") {
        matchesFilter = item.status === "Bermasalah";
      }

      return matchesSearch && matchesFilter;
    });
  }, [incoming, searchQuery, activeFilter]);

  // Kalkulasi Ringkasan Status
  const summary = useMemo(() => {
    return {
      menunggu: incoming.filter((i) => i.status === "Menunggu").length,
      diterima: incoming.filter((i) => i.status === "Diterima").length,
      bermasalah: incoming.filter((i) => i.status === "Bermasalah").length,
    };
  }, [incoming]);

  return (
    <UserLayout>
      <div className="px-3 px-lg-4 py-3 py-lg-4">
        {/* HEADER */}
        <header className="d-flex justify-content-between align-items-start mb-4">
          <div>
            <p className="text-uppercase small fw-semibold text-primary mb-1">Penerimaan</p>
            <h1 className="display-6 fw-bold mb-1">Penerimaan Saya</h1>
            <p className="text-secondary mb-0">Lihat pengiriman yang ditujukan untuk kamu.</p>
          </div>

          <button
            type="button"
            className="btn btn-light border rounded-4 position-relative shadow-sm d-none d-lg-inline-flex align-items-center justify-content-center"
            style={{ width: 48, height: 48 }}
          >
            <Bell size={24} />
            <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger">
              3
            </span>
          </button>
        </header>

        <div className="row g-4">
          {/* KOLOM KIRI (Daftar Penerimaan) */}
          <div className="col-12 col-xxl-8 d-flex flex-column gap-3">
            <SearchBar
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari SPID, judul, atau pengirim..."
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
                  className={`btn rounded-pill px-4 flex-shrink-0 ${
                    activeFilter === filter ? "btn-primary" : "btn-light border"
                  }`}
                >
                  {filter}
                </button>
              ))}
            </div>

            <div className="d-flex justify-content-between align-items-center mb-1">
              <div className="fw-bold">
                <span className="text-primary">{filteredIncoming.length}</span> Penerimaan
              </div>
              <div className="text-secondary small">
                Urutkan: <span className="text-dark fw-bold">Terbaru</span>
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
                  onClick={fetchIncoming}
                >
                  Coba Lagi
                </button>
              </div>
            ) : filteredIncoming.length > 0 ? (
              <div className="row row-cols-1 row-cols-xxl-2 g-3">
                {filteredIncoming.map((item) => (
                  <div key={item.id} className="col">
                    <IncomingShipmentCard item={item} />
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-primary-subtle border border-primary-subtle rounded-4 p-4 mt-1 d-flex flex-column align-items-center text-center">
                <div className="bg-white p-3 rounded-circle text-primary mb-3 shadow-sm">
                  <SearchX size={32} />
                </div>
                <div className="fw-bold mb-1">Tidak ada penerimaan ditemukan</div>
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

          {/* KOLOM KANAN (Filter & Summary Desktop) */}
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
              <h2 className="h5 fw-bold mb-3">Status Hari Ini</h2>
              <div className="d-grid gap-3">
                <div className="d-flex justify-content-between align-items-center">
                  <span className="text-secondary">Menunggu</span>
                  <span className="fw-bold text-primary">{summary.menunggu}</span>
                </div>
                <div className="d-flex justify-content-between align-items-center">
                  <span className="text-secondary">Diterima</span>
                  <span className="fw-bold text-success">{summary.diterima}</span>
                </div>
                <div className="d-flex justify-content-between align-items-center">
                  <span className="text-secondary">Bermasalah</span>
                  <span className="fw-bold text-danger">{summary.bermasalah}</span>
                </div>
              </div>
            </section>
          </div>
        </div>
      </div>
    </UserLayout>
  );
}
