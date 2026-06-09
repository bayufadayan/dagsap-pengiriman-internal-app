import { useMemo, useState } from "react";
import {
  Bell,
  CheckCircle2,
  Inbox,
  Loader2,
  PackageCheck,
  SearchX,
  TimerReset,
} from "lucide-react";

import UserLayout from "@/layouts/UserLayout";
import IncomingShipmentCard from "@/components/features/user/IncomingShipmentCard";
import SearchBar from "@/components/shared/search/SearchBar";

import { useIncomingShipmentsQuery } from "@/hooks/queries/useShipmentQueries";
import { buildIncomingSummary, mapIncomingCard } from "@/lib/utils/shipmentMapper";

const FILTERS = ["Semua", "Menunggu", "Siap Diterima", "Diterima", "Bermasalah"];

function getIncomingPayload(response) {
  return response?.data ?? response ?? {};
}

function getIncomingRows(response) {
  const data = getIncomingPayload(response);

  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.incoming)) return data.incoming;

  return [];
}

function SummaryTile({ label, value, icon: Icon, variant = "primary" }) {
  const classNameMap = {
    primary: "bg-primary-subtle text-primary border-primary-subtle",
    warning: "bg-warning-subtle text-warning-emphasis border-warning-subtle",
    success: "bg-success-subtle text-success border-success-subtle",
    secondary: "bg-secondary-subtle text-secondary border-secondary-subtle",
  };

  return (
    <article className="bg-white border rounded-4 p-3 shadow-sm h-100">
      <div className="d-flex align-items-center justify-content-between gap-3">
        <div>
          <div className="small text-secondary mb-1">{label}</div>
          <div className="fs-4 fw-bold mb-0">{value}</div>
        </div>

        <span
          className={`rounded-4 border d-inline-flex align-items-center justify-content-center ${classNameMap[variant]}`}
          style={{ width: 44, height: 44 }}
        >
          <Icon size={21} />
        </span>
      </div>
    </article>
  );
}

export default function IncomingUserPage() {
  const [activeFilter, setActiveFilter] = useState("Semua");
  const [searchQuery, setSearchQuery] = useState("");

  const incomingShipmentsQuery = useIncomingShipmentsQuery();

  const rawIncoming = useMemo(
    () => getIncomingRows(incomingShipmentsQuery.data),
    [incomingShipmentsQuery.data],
  );

  const incoming = useMemo(() => rawIncoming.map(mapIncomingCard), [rawIncoming]);

  const filteredIncoming = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return incoming.filter((item) => {
      const matchesSearch =
        !query ||
        String(item.shipmentTitle || item.title || "")
          .toLowerCase()
          .includes(query) ||
        String(item.shipmentCode || item.id || "")
          .toLowerCase()
          .includes(query) ||
        String(item.sender || "")
          .toLowerCase()
          .includes(query) ||
        String(item.locationName || "")
          .toLowerCase()
          .includes(query);

      let matchesFilter = true;

      if (activeFilter === "Menunggu") {
        matchesFilter = item.status === "Menunggu";
      } else if (activeFilter === "Siap Diterima") {
        matchesFilter = item.status === "Menunggu Konfirmasi";
      } else if (activeFilter === "Diterima") {
        matchesFilter = item.status === "Diterima";
      } else if (activeFilter === "Bermasalah") {
        matchesFilter = item.status === "Bermasalah";
      }

      return matchesSearch && matchesFilter;
    });
  }, [incoming, searchQuery, activeFilter]);

  const summary = useMemo(() => buildIncomingSummary(incoming), [incoming]);
  const pagination = getIncomingPayload(incomingShipmentsQuery.data)?.pagination;

  return (
    <UserLayout>
      <div className="px-3 px-lg-4 py-3 py-lg-4">
        <header className="d-flex flex-column flex-lg-row justify-content-between align-items-start gap-3 mb-4">
          <div>
            <p className="text-uppercase small fw-semibold text-primary mb-1">Penerimaan</p>
            <h1 className="display-6 fw-bold mb-1 header-font">Penerimaan Saya</h1>
            <p className="text-secondary mb-0">
              Pantau barang yang ditujukan ke kamu dan konfirmasi ketika sudah diterima.
            </p>
          </div>

          <button
            type="button"
            className="btn btn-light border rounded-4 position-relative shadow-sm d-none d-lg-inline-flex align-items-center gap-2 px-3"
          >
            <Bell size={20} />
            Notifikasi
            {summary.siapDiterima > 0 && (
              <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger">
                {summary.siapDiterima}
              </span>
            )}
          </button>
        </header>

        <div className="row row-cols-2 row-cols-xl-4 g-3 mb-4">
          <div className="col">
            <SummaryTile label="Total" value={summary.total} icon={Inbox} variant="primary" />
          </div>
          <div className="col">
            <SummaryTile
              label="Siap Diterima"
              value={summary.siapDiterima}
              icon={PackageCheck}
              variant="warning"
            />
          </div>
          <div className="col">
            <SummaryTile
              label="Menunggu"
              value={summary.menunggu}
              icon={TimerReset}
              variant="secondary"
            />
          </div>
          <div className="col">
            <SummaryTile
              label="Diterima"
              value={summary.diterima}
              icon={CheckCircle2}
              variant="success"
            />
          </div>
        </div>

        <div className="row g-4 align-items-start">
          <div className="col-12 col-xl-9 d-flex flex-column gap-3">
            <section className="bg-white border rounded-4 p-3 p-lg-4 shadow-sm">
              <div className="row g-3 align-items-center">
                <div className="col-12 col-lg">
                  <SearchBar
                    value={searchQuery}
                    onChange={(event) => setSearchQuery(event.target.value)}
                    placeholder="Cari SPID, judul, pengirim, atau lokasi..."
                    showFilter={false}
                  />
                </div>

                <div className="col-12 col-lg-auto">
                  <div
                    className="d-flex gap-2 overflow-auto pb-1 pb-lg-0"
                    style={{ scrollbarWidth: "thin" }}
                  >
                    {FILTERS.map((filter) => (
                      <button
                        key={filter}
                        type="button"
                        onClick={() => setActiveFilter(filter)}
                        className={`btn rounded-pill px-3 flex-shrink-0 ${
                          activeFilter === filter ? "btn-primary" : "btn-light border"
                        }`}
                      >
                        {filter}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </section>

            <div className="d-flex justify-content-between align-items-center mb-1">
              <div className="fw-bold">
                <span className="text-primary">{filteredIncoming.length}</span> Penerimaan
                {pagination?.totalItems !== undefined && (
                  <span className="text-secondary fw-normal"> dari {pagination.totalItems}</span>
                )}
              </div>

              <div className="text-secondary small">
                Urutkan: <span className="text-dark fw-bold">Terbaru</span>
              </div>
            </div>

            {incomingShipmentsQuery.isLoading ? (
              <div className="bg-white border rounded-4 d-flex justify-content-center align-items-center py-5 shadow-sm">
                <Loader2 size={32} className="text-primary animate-spin" />
              </div>
            ) : incomingShipmentsQuery.isError ? (
              <div className="alert alert-danger rounded-4 small fw-semibold text-center py-4">
                Gagal mengambil data penerimaan. Silakan muat ulang.
                <button
                  type="button"
                  className="btn btn-outline-danger btn-sm mt-2 d-block mx-auto"
                  onClick={() => incomingShipmentsQuery.refetch()}
                >
                  Coba Lagi
                </button>
              </div>
            ) : filteredIncoming.length > 0 ? (
              <div className="row row-cols-1 row-cols-lg-2 row-cols-xxl-3 g-3">
                {filteredIncoming.map((item) => (
                  <div key={item.recipientId || item.id} className="col">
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
                    type="button"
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

          <aside className="col-12 col-xl-3">
            <div className="d-flex flex-column gap-3 position-sticky" style={{ top: 24 }}>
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
                <h2 className="h5 fw-bold mb-3">Status Penerimaan</h2>

                <div className="d-grid gap-3">
                  <div className="d-flex justify-content-between align-items-center">
                    <span className="text-secondary">Siap Diterima</span>
                    <span className="fw-bold text-primary">{summary.siapDiterima}</span>
                  </div>

                  <div className="d-flex justify-content-between align-items-center">
                    <span className="text-secondary">Menunggu</span>
                    <span className="fw-bold text-secondary">{summary.menunggu}</span>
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
          </aside>
        </div>
      </div>
    </UserLayout>
  );
}
