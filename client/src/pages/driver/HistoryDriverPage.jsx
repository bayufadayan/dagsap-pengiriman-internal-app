import { useMemo, useState } from "react";
import {
  Bell,
  Box,
  ChevronRight,
  Clock3,
  Loader2,
  Search,
  SearchX,
  SlidersHorizontal,
  UserRound,
} from "lucide-react";

import DriverMobileLayout from "@/layouts/DriverMobileLayout";
import { useDriverHistoryQuery } from "@/hooks/queries/useDriverQueries";
import { formatDateTime, getApiErrorMessage } from "@/lib/utils/driverMapper";

const FILTERS = ["Semua", "Hari Ini", "Minggu Ini", "Bulan Ini"];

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
  const [activeFilter, setActiveFilter] = useState("Semua");
  const [searchQuery, setSearchQuery] = useState("");

  const { data: histories = [], isLoading, isError, error, refetch } = useDriverHistoryQuery();

  const filteredHistories = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return histories.filter((item) => {
      const matchesSearch =
        !query ||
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
            <p className="text-secondary mb-0">Lihat tugas pengiriman yang sudah selesai.</p>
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
              <div className="col">
                <div className="bg-white border rounded-4 p-3 shadow-sm">
                  <div className="small text-secondary">Total</div>
                  <div className="fs-3 fw-bold">{histories.length}</div>
                </div>
              </div>

              <div className="col">
                <div className="bg-white border rounded-4 p-3 shadow-sm">
                  <div className="small text-secondary">Selesai</div>
                  <div className="fs-3 fw-bold text-success">{successCount}</div>
                </div>
              </div>

              <div className="col">
                <div className="bg-white border rounded-4 p-3 shadow-sm">
                  <div className="small text-secondary">Masalah</div>
                  <div className="fs-3 fw-bold text-danger">{issueCount}</div>
                </div>
              </div>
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

            {isLoading ? (
              <div className="bg-white border rounded-4 p-5 shadow-sm d-flex justify-content-center">
                <Loader2 size={32} className="text-primary animate-spin" />
              </div>
            ) : isError ? (
              <div className="alert alert-danger rounded-4 text-center">
                {getApiErrorMessage(error, "Gagal mengambil riwayat.")}

                <button
                  type="button"
                  className="btn btn-outline-danger btn-sm mt-2 d-block mx-auto"
                  onClick={() => refetch()}
                >
                  Coba Lagi
                </button>
              </div>
            ) : filteredHistories.length > 0 ? (
              <div className="d-grid gap-3">
                {filteredHistories.map((item) => (
                  <article
                    key={item.assignment_id}
                    className="bg-white border rounded-4 p-3 shadow-sm"
                  >
                    <div className="d-flex justify-content-between gap-3">
                      <div className="d-flex gap-3 overflow-hidden">
                        <div
                          className="rounded-4 bg-success-subtle text-success d-flex align-items-center justify-content-center flex-shrink-0"
                          style={{ width: 52, height: 52 }}
                        >
                          <Clock3 size={26} />
                        </div>

                        <div className="overflow-hidden">
                          <div className="fw-bold text-truncate">{item.shipment_code}</div>
                          <div className="fw-bold fs-5 line-clamp-2">{item.title}</div>

                          <div className="small text-secondary mt-2">
                            <UserRound size={15} className="me-1" />
                            {item.sender}
                          </div>

                          <div className="small text-secondary">
                            <Box size={15} className="me-1" />
                            {item.item_count} barang • {item.route_count} tujuan
                          </div>
                        </div>
                      </div>

                      <ChevronRight className="text-secondary flex-shrink-0" />
                    </div>

                    <div className="border-top pt-3 mt-3 d-flex justify-content-between gap-3 small">
                      <span className="text-secondary">
                        Selesai: {formatDateTime(item.finished_at)}
                      </span>

                      <span className="fw-semibold">{item.duration}</span>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <div className="bg-primary-subtle border border-primary-subtle rounded-4 p-4 text-center">
                <div className="bg-white p-3 rounded-circle text-primary mb-3 shadow-sm d-inline-flex">
                  <SearchX size={32} />
                </div>

                <div className="fw-bold mb-1">Riwayat tidak ditemukan</div>
                <div className="small text-secondary">Belum ada tugas selesai di filter ini.</div>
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
          </aside>
        </div>
      </div>
    </DriverMobileLayout>
  );
}
