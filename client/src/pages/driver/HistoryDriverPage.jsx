import { useEffect, useMemo, useState } from "react";
import {
  Bell,
  Search,
  SlidersHorizontal,
  ChevronRight,
  UserRound,
  Box,
  Clock3,
  Loader2,
  SearchX,
} from "lucide-react";
import DriverMobileLayout from "@/layouts/DriverMobileLayout";
import { getDriverHistoryApi } from "@/api/driverService";

const filters = ["Semua", "Hari Ini", "Minggu Ini", "Bulan Ini"];

function formatDateTime(value) {
  if (!value) return "-";

  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

function isToday(dateValue) {
  if (!dateValue) return false;

  const date = new Date(dateValue);
  const today = new Date();

  return date.toDateString() === today.toDateString();
}

function isThisWeek(dateValue) {
  if (!dateValue) return false;

  const date = new Date(dateValue);
  const today = new Date();
  const sevenDaysAgo = new Date();

  sevenDaysAgo.setDate(today.getDate() - 7);

  return date >= sevenDaysAgo && date <= today;
}

function isThisMonth(dateValue) {
  if (!dateValue) return false;

  const date = new Date(dateValue);
  const today = new Date();

  return date.getMonth() === today.getMonth() && date.getFullYear() === today.getFullYear();
}

export default function HistoryDriverPage() {
  const [histories, setHistories] = useState([]);
  const [activeFilter, setActiveFilter] = useState("Semua");
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchHistories = async () => {
    setIsLoading(true);
    setError("");

    try {
      const res = await getDriverHistoryApi();

      if (res.success) {
        setHistories(res.data || []);
      }
    } catch (err) {
      setError(err.message || "Gagal mengambil riwayat driver.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchHistories();
  }, []);

  const filteredHistories = useMemo(() => {
    return histories.filter((item) => {
      const query = searchQuery.toLowerCase();

      const matchesSearch =
        item.shipment_code?.toLowerCase().includes(query) ||
        item.title?.toLowerCase().includes(query) ||
        item.sender?.toLowerCase().includes(query);

      let matchesFilter = true;

      if (activeFilter === "Hari Ini") {
        matchesFilter = isToday(item.finished_at);
      } else if (activeFilter === "Minggu Ini") {
        matchesFilter = isThisWeek(item.finished_at);
      } else if (activeFilter === "Bulan Ini") {
        matchesFilter = isThisMonth(item.finished_at);
      }

      return matchesSearch && matchesFilter;
    });
  }, [histories, activeFilter, searchQuery]);

  const successCount = histories.filter((item) => item.status === "Selesai").length;
  const issueCount = histories.filter((item) =>
    ["Dibatalkan", "Gagal"].includes(item.status),
  ).length;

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
                    type="search"
                    className="form-control border-0"
                    placeholder="Cari kode, judul, atau tujuan"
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
                {filters.map((filter) => (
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
              <div className="fw-bold">{filteredHistories.length} Riwayat</div>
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
                  onClick={fetchHistories}
                >
                  Coba Lagi
                </button>
              </div>
            ) : filteredHistories.length > 0 ? (
              <div className="row row-cols-1 row-cols-lg-2 row-cols-xxl-3 g-3">
                {filteredHistories.map((item) => (
                  <div key={item.assignment_id} className="col">
                    <article className="bg-white border rounded-4 p-3 shadow-sm h-100">
                      <div className="d-flex justify-content-between align-items-start gap-3">
                        <div className="flex-grow-1">
                          <div className="fw-bold small text-primary">{item.shipment_code}</div>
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
                        {item.item_count} barang • {item.route_count} tujuan
                      </div>

                      <div className="border-top mt-3 pt-3">
                        <div className="small text-secondary mb-1">
                          <Clock3 size={16} className="me-1" />
                          Selesai: {formatDateTime(item.finished_at)}
                        </div>
                        <div className="small text-secondary">
                          Durasi: <span className="fw-semibold text-dark">{item.duration}</span>
                        </div>
                      </div>

                      {item.note && (
                        <div className="small text-danger mt-3 fw-semibold">
                          Catatan: {item.note}
                        </div>
                      )}
                    </article>
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-primary-subtle border border-primary-subtle rounded-4 p-4 mt-1 d-flex flex-column align-items-center text-center">
                <div className="bg-white p-3 rounded-circle text-primary mb-3 shadow-sm">
                  <SearchX size={32} />
                </div>
                <div className="fw-bold mb-1">Belum ada riwayat</div>
                <div className="small text-secondary">
                  Riwayat tugas yang selesai akan muncul di sini.
                </div>
              </div>
            )}
          </div>

          <aside className="col-12 col-xl-4 col-xxl-3 d-none d-xl-flex flex-column gap-3">
            <section className="bg-white border rounded-4 p-3 p-lg-4 shadow-sm">
              <h2 className="h5 fw-bold mb-3">Filter Cepat</h2>

              <div className="d-grid gap-2">
                {filters.map((filter) => (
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
                <div className="d-flex justify-content-between align-items-center">
                  <span className="text-secondary">Berhasil</span>
                  <span className="fw-bold text-success">{successCount}</span>
                </div>
                <div className="d-flex justify-content-between align-items-center">
                  <span className="text-secondary">Bermasalah</span>
                  <span className="fw-bold text-danger">{issueCount}</span>
                </div>
                <div className="d-flex justify-content-between align-items-center">
                  <span className="text-secondary">Total selesai</span>
                  <span className="fw-bold text-dark">{histories.length}</span>
                </div>
              </div>
            </section>
          </aside>
        </div>
      </div>
    </DriverMobileLayout>
  );
}
