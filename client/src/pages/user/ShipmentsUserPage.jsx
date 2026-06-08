import { useMemo, useState } from "react";
import { Bell, Loader2, SearchX } from "lucide-react";

import UserLayout from "@/layouts/UserLayout";
import ShipmentCard from "@/components/features/user/ShipmentCard";
import SearchBar from "@/components/shared/search/SearchBar";

import { useMyShipmentsQuery } from "@/hooks/queries/useShipmentQueries";
import { buildShipmentSummary, mapShipmentCard } from "@/lib/utils/shipmentMapper";

const FILTERS = ["Semua", "Aktif", "Menunggu", "Selesai", "Dibatalkan"];

function getShipmentsPayload(response) {
  return response?.data ?? response ?? {};
}

function getShipmentsRows(response) {
  const data = getShipmentsPayload(response);

  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.shipments)) return data.shipments;

  return [];
}

export default function ShipmentsUserPage() {
  const [activeFilter, setActiveFilter] = useState("Semua");
  const [searchQuery, setSearchQuery] = useState("");

  const myShipmentsQuery = useMyShipmentsQuery();

  const rawShipments = useMemo(
    () => getShipmentsRows(myShipmentsQuery.data),
    [myShipmentsQuery.data],
  );

  const shipments = useMemo(() => rawShipments.map(mapShipmentCard), [rawShipments]);

  const filteredShipments = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return shipments.filter((item) => {
      const matchesSearch =
        !query ||
        String(item.title || "")
          .toLowerCase()
          .includes(query) ||
        String(item.shipment_code || "")
          .toLowerCase()
          .includes(query) ||
        String(item.description || "")
          .toLowerCase()
          .includes(query);

      let matchesFilter = true;

      if (activeFilter === "Aktif") {
        matchesFilter = ["ASSIGNED", "DRIVER_ASSIGNED", "IN_TRANSIT", "PARTIAL_DELIVERED"].includes(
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

  const summary = useMemo(() => buildShipmentSummary(rawShipments), [rawShipments]);
  const pagination = getShipmentsPayload(myShipmentsQuery.data)?.pagination;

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
            className="btn btn-light border rounded-4 position-relative shadow-sm d-none d-lg-inline-flex"
          >
            <Bell size={20} />
            {summary.menunggu > 0 && (
              <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger">
                {summary.menunggu}
              </span>
            )}
          </button>
        </header>

        <div className="row g-4">
          <div className="col-12 col-xl-8 d-flex flex-column gap-3">
            <SearchBar
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Cari SPID, judul, atau deskripsi pengiriman..."
              showFilter={false}
            />

            <div
              className="d-flex gap-2 overflow-auto pb-2 d-xl-none"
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
                {pagination?.totalItems !== undefined && (
                  <span className="text-secondary fw-normal"> dari {pagination.totalItems}</span>
                )}
              </div>
              <div className="small text-secondary">
                Urutkan: <span className="fw-semibold text-dark">Terbaru</span>
              </div>
            </div>

            {myShipmentsQuery.isLoading ? (
              <div className="d-flex justify-content-center align-items-center py-5">
                <Loader2 size={32} className="text-primary animate-spin" />
              </div>
            ) : myShipmentsQuery.isError ? (
              <div className="alert alert-danger rounded-4 small fw-semibold text-center py-4">
                Gagal mengambil data pengiriman. Silakan muat ulang.
                <button
                  type="button"
                  className="btn btn-outline-danger btn-sm mt-2 d-block mx-auto"
                  onClick={() => myShipmentsQuery.refetch()}
                >
                  Coba Lagi
                </button>
              </div>
            ) : filteredShipments.length > 0 ? (
              <div className="row row-cols-1 row-cols-md-2 g-3">
                {filteredShipments.map((shipment) => (
                  <div key={shipment.id || shipment.shipment_code} className="col">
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

          <div className="col-12 col-xl-4 d-none d-xl-flex flex-column gap-3">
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
