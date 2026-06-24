import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Filter,
  Loader2,
  MapPin,
  Package,
  PackageSearch,
  QrCode,
  Search,
  Send,
  XCircle,
} from "lucide-react";

import MainLayout from "@/layouts/MainLayout";
import Greeting from "@/features/dashboard/components/Greeting";
import { NAV_ITEMS_USER } from "@/lib/constants/navUser";
import { useMyShipmentsIncomingQuery } from "@/features/shipments/hooks/useShipmentQueries";

const PAGE_LIMIT = 10;

function getStatusMeta(status) {
  const map = {
    pending: {
      label: "Menunggu",
      variant: "pending",
      icon: Clock3,
    },
    at_origin: {
      label: "Di Lokasi Asal",
      variant: "pending",
      icon: MapPin,
    },
    boxed: {
      label: "Masuk Box",
      variant: "transit",
      icon: Package,
    },
    ready_for_pickup: {
      label: "Siap Pickup",
      variant: "transit",
      icon: PackageSearch,
    },
    picked_up: {
      label: "Dipickup",
      variant: "transit",
      icon: Send,
    },
    in_transit: {
      label: "Dalam Perjalanan",
      variant: "transit",
      icon: Send,
    },
    at_location: {
      label: "Tiba di Lokasi",
      variant: "transit",
      icon: MapPin,
    },
    delivered: {
      label: "Terkirim",
      variant: "done",
      icon: CheckCircle2,
    },
    confirmed: {
      label: "Dikonfirmasi",
      variant: "done",
      icon: CheckCircle2,
    },
    completed: {
      label: "Selesai",
      variant: "done",
      icon: CheckCircle2,
    },
    return_requested: {
      label: "Retur Diminta",
      variant: "urgent",
      icon: XCircle,
    },
    returning: {
      label: "Retur Berjalan",
      variant: "transit",
      icon: Send,
    },
    cancelled: {
      label: "Dibatalkan",
      variant: "urgent",
      icon: XCircle,
    },
  };

  return (
    map[status] || {
      label: status || "Tidak Diketahui",
      variant: "pending",
      icon: Clock3,
    }
  );
}

function formatDate(value) {
  if (!value) return "-";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "-";

  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function safeText(value) {
  return value || "-";
}

function SoftCard({ children, className = "", style }) {
  return (
    <div
      className={`kpi-card ${className}`}
      style={{
        padding: "1.15rem",
        borderRadius: 8,
        border: "1px solid var(--airmail-pale)",
        boxShadow: "none",
        ...style,
      }}
    >
      {children}
    </div>
  );
}

function SearchBox({ value, onChange, onSubmit, isLoading }) {
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit();
      }}
      className="d-flex align-items-center gap-2"
      style={{
        border: "1px solid var(--airmail-pale)",
        borderRadius: 6,
        minHeight: 44,
        padding: "0 0.75rem",
        backgroundColor: "#fff",
      }}
    >
      <Search size={16} color="var(--airmail-ink)" style={{ opacity: 0.55 }} />

      <input
        type="text"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Cari kode shipment, pengirim, penerima, lokasi..."
        className="border-0 body-font flex-grow-1"
        style={{
          color: "var(--airmail-ink)",
          fontSize: "0.86rem",
          minWidth: 0,
          outline: "none",
          boxShadow: "none",
        }}
      />

      {isLoading ? (
        <Loader2 size={16} className="spin" color="var(--airmail-ink)" style={{ opacity: 0.55 }} />
      ) : (
        <button
          type="submit"
          className="btn p-0 d-flex align-items-center justify-content-center"
          style={{ color: "var(--airmail-mid)" }}
        >
          <ArrowRight size={17} />
        </button>
      )}
    </form>
  );
}

function StatusFilter({ activeFilter, onChange }) {
  const filters = [
    { key: "all", label: "Semua" },
    { key: "pending", label: "Pending" },
    { key: "at_origin", label: "Di Asal" },
    { key: "boxed", label: "Boxed" },
    { key: "in_transit", label: "Berjalan" },
    { key: "completed", label: "Selesai" },
    { key: "cancelled", label: "Batal" },
  ];

  return (
    <div className="d-flex gap-2 overflow-auto pb-1">
      {filters.map((filter) => {
        const isActive = activeFilter === filter.key;

        return (
          <button
            key={filter.key}
            type="button"
            onClick={() => onChange(filter.key)}
            className="btn body-font fw-semibold flex-shrink-0"
            style={{
              backgroundColor: isActive ? "var(--airmail-mid)" : "#fff",
              color: isActive ? "var(--airmail-white)" : "var(--airmail-ink)",
              border: "1px solid var(--airmail-pale)",
              borderRadius: 999,
              padding: "0.45rem 0.85rem",
              fontSize: "0.78rem",
            }}
          >
            {filter.label}
          </button>
        );
      })}
    </div>
  );
}

function ShipmentCard({ shipment, onClick }) {
  const statusMeta = getStatusMeta(shipment.status);
  const StatusIcon = statusMeta.icon;

  return (
    <button
      type="button"
      onClick={onClick}
      className="tracking-row w-100 text-start border-0"
      style={{
        backgroundColor: "#fff",
        borderRadius: 8,
        padding: "1rem",
      }}
    >
      <div className="d-flex align-items-start justify-content-between gap-3">
        <div style={{ minWidth: 0 }}>
          <div className="tracking-code mb-1">{safeText(shipment.code)}</div>

          <div
            className="body-font fw-semibold mb-2"
            style={{ color: "var(--airmail-ink)", fontSize: "0.92rem" }}
          >
            {safeText(shipment.sender_name)} → {safeText(shipment.recipient_name)}
          </div>
        </div>

        <span className={`status-stamp status-stamp--${statusMeta.variant}`}>
          {statusMeta.label}
        </span>
      </div>

      <div
        className="d-flex align-items-center gap-2 mb-2 body-font"
        style={{ color: "var(--airmail-ink)", fontSize: "0.8rem", minWidth: 0 }}
      >
        <MapPin size={15} style={{ opacity: 0.65, flexShrink: 0 }} />
        <span className="text-truncate">{safeText(shipment.origin_location)}</span>
        <ArrowRight size={14} style={{ opacity: 0.5, flexShrink: 0 }} />
        <span className="text-truncate">{safeText(shipment.destination_location)}</span>
      </div>

      <div
        className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-2 mt-3 pt-3"
        style={{ borderTop: "1px solid var(--airmail-pale)" }}
      >
        <div className="d-flex align-items-center gap-2" style={{ minWidth: 0 }}>
          <StatusIcon
            size={16}
            color="var(--airmail-ink)"
            style={{ opacity: 0.7, flexShrink: 0 }}
          />
          <span
            className="body-font text-truncate"
            style={{ color: "var(--airmail-ink)", opacity: 0.68, fontSize: "0.78rem" }}
          >
            Posisi: {safeText(shipment.current_location)}
          </span>
        </div>

        <div
          className="d-flex align-items-center gap-1 body-font flex-shrink-0"
          style={{ color: "var(--airmail-ink)", opacity: 0.62, fontSize: "0.76rem" }}
        >
          <CalendarDays size={14} />
          {formatDate(shipment.created_at)}
        </div>
      </div>
    </button>
  );
}

function EmptyState({ isFiltered }) {
  return (
    <SoftCard>
      <div className="text-center py-4">
        <div
          className="d-inline-flex align-items-center justify-content-center mb-3"
          style={{
            width: 54,
            height: 54,
            borderRadius: 12,
            backgroundColor: "var(--airmail-pale)",
            color: "var(--airmail-ink)",
          }}
        >
          <PackageSearch size={24} />
        </div>

        <h2
          className="header-font fw-bold mb-1"
          style={{ color: "var(--airmail-ink)", fontSize: "1rem" }}
        >
          {isFiltered ? "Shipment tidak ditemukan" : "Belum ada shipment"}
        </h2>

        <p
          className="body-font mb-0"
          style={{ color: "var(--airmail-ink)", opacity: 0.62, fontSize: "0.84rem" }}
        >
          {isFiltered
            ? "Coba ubah kata kunci atau status filter."
            : "Shipment yang Anda buat akan muncul di sini."}
        </p>
      </div>
    </SoftCard>
  );
}

export default function MyShipmentPage() {
  const navigate = useNavigate();

  const [page, setPage] = useState(1);
  const [activeFilter, setActiveFilter] = useState("all");
  const [searchInput, setSearchInput] = useState("");
  const [searchKeyword, setSearchKeyword] = useState("");

  const queryParams = useMemo(() => {
    return {
      page,
      limit: PAGE_LIMIT,
      ...(activeFilter !== "all" ? { status: activeFilter } : {}),
      ...(searchKeyword.trim() ? { q: searchKeyword.trim() } : {}),
    };
  }, [page, activeFilter, searchKeyword]);

  const {
    data: response,
    isPending,
    isFetching,
    isError,
    error,
    refetch,
  } = useMyShipmentsIncomingQuery(queryParams);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const shipments = response?.data?.rows || [];
  const pagination = response?.data?.pagination || {
    page,
    limit: PAGE_LIMIT,
    totalData: 0,
    totalPage: 1,
  };

  const summary = useMemo(() => {
    return {
      total: pagination.totalData || 0,
      pending: shipments.filter((item) => item.status === "pending").length,
      completed: shipments.filter((item) =>
        ["completed", "confirmed", "delivered"].includes(item.status),
      ).length,
      cancelled: shipments.filter((item) => item.status === "cancelled").length,
    };
  }, [shipments, pagination.totalData]);

  function handleChangeFilter(filter) {
    setActiveFilter(filter);
    setPage(1);
  }

  function handleSearchSubmit() {
    setSearchKeyword(searchInput);
    setPage(1);
  }

  function handleResetSearch() {
    setSearchInput("");
    setSearchKeyword("");
    setActiveFilter("all");
    setPage(1);
  }

  const isFiltered = activeFilter !== "all" || Boolean(searchKeyword.trim());

  return (
    <MainLayout navItems={NAV_ITEMS_USER} greeting={<Greeting />}>
      <div className="min-vh-100 min-vh-md-auto pb-5 pb-md-0">
        <div className="airmail-stripe airmail-stripe--top d-md-none" style={{ height: "10px" }} />

        <div className="px-3 pt-4 pb-2 d-md-none">
          <Greeting />
        </div>

        <div className="px-3 px-md-0">
          <div className="d-flex align-items-start justify-content-between gap-3 mt-3 mt-md-0 mb-4">
            <div>
              <p
                className="body-font mb-1"
                style={{ color: "var(--airmail-ink)", opacity: 0.65, fontSize: "0.8rem" }}
              >
                Riwayat pengiriman Anda
              </p>

              <h1
                className="header-font fw-bold mb-0"
                style={{ color: "var(--airmail-ink)", fontSize: "1.35rem" }}
              >
                My Shipments
              </h1>
            </div>

            <button
              type="button"
              onClick={() => navigate("/user/create-shipment")}
              className="btn d-none d-md-flex align-items-center justify-content-center gap-2 fw-semibold"
              style={{
                backgroundColor: "var(--airmail-mid)",
                color: "var(--airmail-white)",
                borderRadius: 6,
                border: "none",
                padding: "0.7rem 1.15rem",
                fontSize: "0.86rem",
              }}
            >
              <Package size={16} />
              Buat Shipment
            </button>
          </div>

          <div className="row g-4">
            <div className="col-12 col-lg-8">
              <SoftCard className="mb-3">
                <div className="row g-2 align-items-center">
                  <div className="col-12 col-md-8">
                    <SearchBox
                      value={searchInput}
                      onChange={setSearchInput}
                      onSubmit={handleSearchSubmit}
                      isLoading={isFetching}
                    />
                  </div>

                  <div className="col-12 col-md-4">
                    <button
                      type="button"
                      onClick={handleResetSearch}
                      className="btn d-flex align-items-center justify-content-center gap-2 w-100 fw-semibold"
                      style={{
                        border: "1px solid var(--airmail-pale)",
                        color: "var(--airmail-ink)",
                        borderRadius: 6,
                        minHeight: 44,
                        fontSize: "0.84rem",
                      }}
                    >
                      <Filter size={16} />
                      Reset Filter
                    </button>
                  </div>
                </div>

                <div className="mt-3">
                  <StatusFilter activeFilter={activeFilter} onChange={handleChangeFilter} />
                </div>
              </SoftCard>

              {isPending && (
                <SoftCard>
                  <div className="d-flex align-items-center justify-content-center gap-2 py-4">
                    <Loader2 size={18} className="spin" color="var(--airmail-ink)" />
                    <span
                      className="body-font"
                      style={{ color: "var(--airmail-ink)", opacity: 0.68, fontSize: "0.86rem" }}
                    >
                      Memuat shipment...
                    </span>
                  </div>
                </SoftCard>
              )}

              {isError && !isPending && (
                <SoftCard>
                  <div className="text-center py-4">
                    <XCircle size={28} color="#c8482a" className="mb-2" />
                    <h2
                      className="header-font fw-bold mb-1"
                      style={{ color: "var(--airmail-ink)", fontSize: "1rem" }}
                    >
                      Gagal memuat shipment
                    </h2>
                    <p
                      className="body-font mb-3"
                      style={{ color: "var(--airmail-ink)", opacity: 0.62, fontSize: "0.84rem" }}
                    >
                      {error?.response?.data?.message || "Silakan coba lagi."}
                    </p>

                    <button
                      type="button"
                      onClick={() => refetch()}
                      className="btn fw-semibold"
                      style={{
                        backgroundColor: "var(--airmail-mid)",
                        color: "var(--airmail-white)",
                        borderRadius: 6,
                        border: "none",
                        minHeight: 42,
                        padding: "0 1rem",
                        fontSize: "0.84rem",
                      }}
                    >
                      Muat Ulang
                    </button>
                  </div>
                </SoftCard>
              )}

              {!isPending && !isError && shipments.length === 0 && (
                <EmptyState isFiltered={isFiltered} />
              )}

              {!isPending && !isError && shipments.length > 0 && (
                <>
                  <div className="d-flex flex-column gap-2">
                    {shipments.map((shipment) => (
                      <ShipmentCard
                        key={shipment.id}
                        shipment={shipment}
                        onClick={() => navigate(`/user/shipments/${shipment.id}`)}
                      />
                    ))}
                  </div>

                  <div className="d-flex align-items-center justify-content-between gap-3 mt-3">
                    <button
                      type="button"
                      disabled={pagination.page <= 1 || isFetching}
                      onClick={() => setPage((current) => Math.max(current - 1, 1))}
                      className="btn fw-semibold"
                      style={{
                        border: "1px solid var(--airmail-pale)",
                        color: "var(--airmail-ink)",
                        borderRadius: 6,
                        minHeight: 40,
                        padding: "0 0.9rem",
                        fontSize: "0.82rem",
                        opacity: pagination.page <= 1 || isFetching ? 0.5 : 1,
                      }}
                    >
                      Sebelumnya
                    </button>

                    <div
                      className="body-font"
                      style={{ color: "var(--airmail-ink)", opacity: 0.66, fontSize: "0.8rem" }}
                    >
                      Page {pagination.page} / {pagination.totalPage || 1}
                    </div>

                    <button
                      type="button"
                      disabled={pagination.page >= pagination.totalPage || isFetching}
                      onClick={() => setPage((current) => current + 1)}
                      className="btn fw-semibold"
                      style={{
                        border: "1px solid var(--airmail-pale)",
                        color: "var(--airmail-ink)",
                        borderRadius: 6,
                        minHeight: 40,
                        padding: "0 0.9rem",
                        fontSize: "0.82rem",
                        opacity: pagination.page >= pagination.totalPage || isFetching ? 0.5 : 1,
                      }}
                    >
                      Berikutnya
                    </button>
                  </div>
                </>
              )}
            </div>

            <div className="col-12 col-lg-4">
              <div className="position-sticky" style={{ top: 24 }}>
                <SoftCard>
                  <div className="airmail-stripe mb-3" style={{ height: 6, borderRadius: 999 }} />

                  <h2
                    className="header-font fw-bold mb-2"
                    style={{ color: "var(--airmail-ink)", fontSize: "1.05rem" }}
                  >
                    Ringkasan Shipment
                  </h2>

                  <p
                    className="body-font mb-3"
                    style={{ color: "var(--airmail-ink)", opacity: 0.62, fontSize: "0.8rem" }}
                  >
                    Total mengikuti hasil filter. Angka status kecil dihitung dari data halaman ini.
                  </p>

                  <div className="d-flex flex-column gap-2">
                    <div className="tracking-row d-flex align-items-center justify-content-between">
                      <div>
                        <div className="tracking-code">TOTAL HASIL</div>
                        <div
                          className="body-font"
                          style={{ color: "var(--airmail-ink)", fontSize: "0.84rem" }}
                        >
                          Semua shipment sesuai filter
                        </div>
                      </div>

                      <strong style={{ color: "var(--airmail-ink)" }}>{summary.total}</strong>
                    </div>

                    <div className="tracking-row d-flex align-items-center justify-content-between">
                      <div>
                        <div className="tracking-code">PENDING</div>
                        <div
                          className="body-font"
                          style={{ color: "var(--airmail-ink)", fontSize: "0.84rem" }}
                        >
                          Di halaman ini
                        </div>
                      </div>

                      <span className="status-stamp status-stamp--pending">{summary.pending}</span>
                    </div>

                    <div className="tracking-row d-flex align-items-center justify-content-between">
                      <div>
                        <div className="tracking-code">SELESAI</div>
                        <div
                          className="body-font"
                          style={{ color: "var(--airmail-ink)", fontSize: "0.84rem" }}
                        >
                          Delivered / confirmed / completed
                        </div>
                      </div>

                      <span className="status-stamp status-stamp--done">{summary.completed}</span>
                    </div>

                    <div className="tracking-row d-flex align-items-center justify-content-between">
                      <div>
                        <div className="tracking-code">DIBATALKAN</div>
                        <div
                          className="body-font"
                          style={{ color: "var(--airmail-ink)", fontSize: "0.84rem" }}
                        >
                          Tidak dilanjutkan
                        </div>
                      </div>

                      <span className="status-stamp status-stamp--urgent">{summary.cancelled}</span>
                    </div>
                  </div>
                </SoftCard>

                <SoftCard
                  className="mt-3 d-none d-lg-block"
                  style={{ backgroundColor: "rgba(234, 241, 251, 0.45)" }}
                >
                  <div className="d-flex align-items-center gap-2 mb-2">
                    <QrCode size={16} color="var(--airmail-ink)" />
                    <div className="tracking-code">CATATAN</div>
                  </div>

                  <p
                    className="body-font mb-0"
                    style={{ color: "var(--airmail-ink)", opacity: 0.68, fontSize: "0.8rem" }}
                  >
                    Klik salah satu shipment untuk membuka detail, QR, item barang, dan tracking
                    timeline.
                  </p>
                </SoftCard>

                <button
                  type="button"
                  onClick={() => navigate("/user/create-shipment")}
                  className="btn d-md-none d-flex align-items-center justify-content-center gap-2 w-100 fw-semibold mt-3"
                  style={{
                    backgroundColor: "var(--airmail-mid)",
                    color: "var(--airmail-white)",
                    borderRadius: 6,
                    border: "none",
                    minHeight: 48,
                    fontSize: "0.9rem",
                  }}
                >
                  <Package size={17} />
                  Buat Shipment
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
