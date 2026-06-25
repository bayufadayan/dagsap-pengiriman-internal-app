import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Clock3,
  Filter,
  Loader2,
  MapPin,
  RefreshCcw,
  Route,
  Search,
  Truck,
  XCircle,
} from "lucide-react";

import MainLayout from "@/layouts/MainLayout";
import { NAV_ITEMS_DRIVER } from "@/lib/constants/navDriver";
import axiosInstance from "@/lib/api/axiosInstance";
import useAuthStore from "@/stores/authStore";

const PAGE_LIMIT = 10;

const STATUS_FILTERS = [
  { key: "all", label: "Semua" },
  { key: "preparing", label: "Menunggu Pickup" },
  { key: "departed", label: "Berjalan" },
  { key: "arrived", label: "Sudah Sampai" },
  { key: "completed", label: "Selesai" },
  { key: "cancelled", label: "Batal" },
];

function Greeting() {
  return (
    <div>
      <p
        className="body-font mb-0"
        style={{ color: "var(--airmail-ink)", opacity: 0.7, fontSize: "0.85rem" }}
      >
        Driver Area
      </p>
      <h1
        className="header-font fw-bold mb-0"
        style={{ color: "var(--airmail-ink)", fontSize: "1.1rem" }}
      >
        Riwayat Trip
      </h1>
    </div>
  );
}

function safeText(value, fallback = "-") {
  if (value === null || value === undefined || value === "") return fallback;
  return value;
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

// eslint-disable-next-line no-unused-vars
function formatShortDate(value) {
  if (!value) return "-";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";

  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

function getStatusMeta(status) {
  const normalized = String(status || "preparing").toLowerCase();

  const map = {
    preparing: {
      label: "Menunggu Pickup",
      variant: "pending",
      icon: Clock3,
      description: "Trip sudah dibuat dan menunggu box dipickup oleh driver.",
    },
    departed: {
      label: "Dalam Perjalanan",
      variant: "transit",
      icon: Truck,
      description: "Driver sudah berangkat membawa box menuju lokasi tujuan.",
    },
    arrived: {
      label: "Sudah Sampai",
      variant: "transit",
      icon: MapPin,
      description: "Driver sudah sampai di lokasi tujuan, menunggu proses unload/selesai.",
    },
    completed: {
      label: "Selesai",
      variant: "done",
      icon: CheckCircle2,
      description: "Trip sudah selesai dan box sudah diproses.",
    },
    cancelled: {
      label: "Dibatalkan",
      variant: "urgent",
      icon: XCircle,
      description: "Trip dibatalkan dan tidak dilanjutkan.",
    },
  };

  return (
    map[normalized] || {
      label: normalized.replaceAll("_", " ") || "Tidak Diketahui",
      variant: "pending",
      icon: Clock3,
      description: "Status trip belum dikenali tampilan.",
    }
  );
}

function resolveListResponse(response) {
  const payload = response?.data?.data ?? response?.data ?? response;

  if (Array.isArray(payload)) {
    return {
      rows: payload,
      pagination: {
        page: 1,
        limit: payload.length,
        totalData: payload.length,
        totalPage: 1,
      },
    };
  }

  if (Array.isArray(payload?.rows)) {
    return {
      rows: payload.rows,
      pagination: payload.pagination || {
        page: 1,
        limit: payload.rows.length,
        totalData: payload.rows.length,
        totalPage: 1,
      },
    };
  }

  return {
    rows: [],
    pagination: {
      page: 1,
      limit: PAGE_LIMIT,
      totalData: 0,
      totalPage: 1,
    },
  };
}

function getLocationName(location) {
  if (typeof location === "string") return safeText(location);
  return safeText(location?.name || location?.code);
}

function getBoxCode(trip) {
  return safeText(trip?.box?.code || trip?.box_code, "Belum ada box");
}

function getShipmentCount(trip) {
  if (Number.isFinite(Number(trip?.shipment_count))) return Number(trip.shipment_count);
  if (Number.isFinite(Number(trip?.shipments_count))) return Number(trip.shipments_count);
  if (Array.isArray(trip?.shipments)) return trip.shipments.length;
  if (Array.isArray(trip?.box?.shipments)) return trip.box.shipments.length;
  return 0;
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

function SectionTitle({ icon: Icon, title, description }) {
  return (
    <div className="d-flex align-items-start gap-2 mb-3">
      <div
        className="d-flex align-items-center justify-content-center flex-shrink-0"
        style={{
          width: 34,
          height: 34,
          borderRadius: 6,
          backgroundColor: "var(--airmail-pale)",
          color: "var(--airmail-ink)",
        }}
      >
        <Icon size={17} strokeWidth={2.1} />
      </div>

      <div>
        <h2
          className="header-font fw-bold mb-1"
          style={{ color: "var(--airmail-ink)", fontSize: "1.02rem" }}
        >
          {title}
        </h2>

        {description && (
          <p
            className="body-font mb-0"
            style={{ color: "var(--airmail-ink)", opacity: 0.62, fontSize: "0.8rem" }}
          >
            {description}
          </p>
        )}
      </div>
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
        placeholder="Cari kode trip, kode box, asal, tujuan..."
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
  return (
    <div className="d-flex gap-2 overflow-auto pb-1">
      {STATUS_FILTERS.map((filter) => {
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

function StatTile({ icon: Icon, label, value, description }) {
  return (
    <div className="tracking-row d-flex align-items-start justify-content-between gap-3">
      <div>
        <div className="tracking-code mb-1">{label}</div>
        <div
          className="header-font fw-bold mb-1"
          style={{ color: "var(--airmail-ink)", fontSize: "1.35rem" }}
        >
          {value || 0}
        </div>
        <div
          className="body-font"
          style={{ color: "var(--airmail-ink)", opacity: 0.58, fontSize: "0.76rem" }}
        >
          {description}
        </div>
      </div>

      <div
        className="d-flex align-items-center justify-content-center flex-shrink-0"
        style={{
          width: 38,
          height: 38,
          borderRadius: 8,
          backgroundColor: "var(--airmail-pale)",
          color: "var(--airmail-ink)",
        }}
      >
        <Icon size={18} />
      </div>
    </div>
  );
}

function TripCard({ trip, onClick }) {
  const statusMeta = getStatusMeta(trip.status);
  const StatusIcon = statusMeta.icon;
  const shipmentCount = getShipmentCount(trip);

  return (
    <button
      type="button"
      onClick={onClick}
      className="tracking-row w-100 text-start border-0"
      style={{ backgroundColor: "#fff", borderRadius: 8, padding: "1rem" }}
    >
      <div className="d-flex align-items-start justify-content-between gap-3 mb-3">
        <div style={{ minWidth: 0 }}>
          <div className="tracking-code mb-1">{safeText(trip.code)}</div>

          <h3
            className="header-font fw-bold mb-1 text-truncate"
            style={{ color: "var(--airmail-ink)", fontSize: "1rem" }}
          >
            {getLocationName(trip.fromLocation)} → {getLocationName(trip.toLocation)}
          </h3>

          <p
            className="body-font mb-0"
            style={{ color: "var(--airmail-ink)", opacity: 0.6, fontSize: "0.78rem" }}
          >
            {getBoxCode(trip)} · {safeText(trip.driver?.name, "Driver")}
          </p>
        </div>

        <span className={`status-stamp status-stamp--${statusMeta.variant}`}>
          {statusMeta.label}
        </span>
      </div>

      <div
        className="d-flex align-items-center gap-2 mb-3 body-font"
        style={{ color: "var(--airmail-ink)", fontSize: "0.8rem", minWidth: 0 }}
      >
        <MapPin size={15} style={{ opacity: 0.65, flexShrink: 0 }} />
        <span className="text-truncate">{getLocationName(trip.fromLocation)}</span>
        <ArrowRight size={14} style={{ opacity: 0.5, flexShrink: 0 }} />
        <span className="text-truncate">{getLocationName(trip.toLocation)}</span>
      </div>

      <div className="row g-2">
        <div className="col-6 col-md-3">
          <div
            style={{
              border: "1px solid var(--airmail-pale)",
              borderRadius: 8,
              padding: "0.7rem",
              backgroundColor: "rgba(234, 241, 251, 0.35)",
            }}
          >
            <div className="tracking-code mb-1">SHIPMENT</div>
            <div
              className="body-font fw-bold"
              style={{ color: "var(--airmail-ink)", fontSize: "0.88rem" }}
            >
              {shipmentCount} barang
            </div>
          </div>
        </div>

        <div className="col-6 col-md-3">
          <div
            style={{
              border: "1px solid var(--airmail-pale)",
              borderRadius: 8,
              padding: "0.7rem",
              backgroundColor: "rgba(234, 241, 251, 0.35)",
            }}
          >
            <div className="tracking-code mb-1">BERANGKAT</div>
            <div
              className="body-font fw-semibold text-truncate"
              style={{ color: "var(--airmail-ink)", fontSize: "0.78rem" }}
            >
              {formatDate(trip.departed_at)}
            </div>
          </div>
        </div>

        <div className="col-6 col-md-3">
          <div
            style={{
              border: "1px solid var(--airmail-pale)",
              borderRadius: 8,
              padding: "0.7rem",
              backgroundColor: "rgba(234, 241, 251, 0.35)",
            }}
          >
            <div className="tracking-code mb-1">SAMPAI</div>
            <div
              className="body-font fw-semibold text-truncate"
              style={{ color: "var(--airmail-ink)", fontSize: "0.78rem" }}
            >
              {formatDate(trip.arrived_at)}
            </div>
          </div>
        </div>

        <div className="col-6 col-md-3">
          <div
            style={{
              border: "1px solid var(--airmail-pale)",
              borderRadius: 8,
              padding: "0.7rem",
              backgroundColor: "rgba(234, 241, 251, 0.35)",
            }}
          >
            <div className="tracking-code mb-1">SELESAI</div>
            <div
              className="body-font fw-semibold text-truncate"
              style={{ color: "var(--airmail-ink)", fontSize: "0.78rem" }}
            >
              {formatDate(trip.completed_at)}
            </div>
          </div>
        </div>
      </div>

      <div
        className="d-flex align-items-center justify-content-between gap-2 mt-3 pt-3"
        style={{ borderTop: "1px solid var(--airmail-pale)" }}
      >
        <div className="d-flex align-items-center gap-2" style={{ minWidth: 0 }}>
          <StatusIcon size={16} color="var(--airmail-ink)" style={{ opacity: 0.72 }} />
          <span
            className="body-font text-truncate"
            style={{ color: "var(--airmail-ink)", opacity: 0.68, fontSize: "0.78rem" }}
          >
            {statusMeta.description}
          </span>
        </div>

        <ArrowRight size={17} color="var(--airmail-mid)" className="flex-shrink-0" />
      </div>
    </button>
  );
}

function LoadingState() {
  return (
    <SoftCard>
      <div className="d-flex align-items-center justify-content-center gap-2 py-5">
        <Loader2 size={18} className="spin" color="var(--airmail-ink)" />
        <span
          className="body-font"
          style={{ color: "var(--airmail-ink)", opacity: 0.68, fontSize: "0.86rem" }}
        >
          Memuat riwayat trip...
        </span>
      </div>
    </SoftCard>
  );
}

function ErrorState({ message, onRetry }) {
  return (
    <SoftCard>
      <div className="text-center py-5">
        <AlertCircle size={30} color="#c8482a" className="mb-2" />
        <h2
          className="header-font fw-bold mb-1"
          style={{ color: "var(--airmail-ink)", fontSize: "1rem" }}
        >
          Gagal memuat riwayat trip
        </h2>
        <p
          className="body-font mb-3"
          style={{ color: "var(--airmail-ink)", opacity: 0.62, fontSize: "0.84rem" }}
        >
          {message || "Silakan coba muat ulang."}
        </p>
        <button
          type="button"
          onClick={onRetry}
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
  );
}

function EmptyState({ isFiltered }) {
  return (
    <SoftCard>
      <div className="text-center py-5">
        <Route size={36} color="var(--airmail-ink)" style={{ opacity: 0.45 }} />
        <h2
          className="header-font fw-bold mt-3 mb-1"
          style={{ color: "var(--airmail-ink)", fontSize: "1rem" }}
        >
          {isFiltered ? "Trip tidak ditemukan" : "Belum ada riwayat trip"}
        </h2>
        <p
          className="body-font mb-0"
          style={{ color: "var(--airmail-ink)", opacity: 0.62, fontSize: "0.84rem" }}
        >
          {isFiltered
            ? "Coba ubah kata kunci atau filter status."
            : "Trip yang pernah dilakukan driver akan muncul di sini."}
        </p>
      </div>
    </SoftCard>
  );
}

export default function DriverTripsPage() {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);

  const [page, setPage] = useState(1);
  const [activeFilter, setActiveFilter] = useState("all");
  const [searchInput, setSearchInput] = useState("");
  const [searchKeyword, setSearchKeyword] = useState("");
  const [trips, setTrips] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: PAGE_LIMIT,
    totalData: 0,
    totalPage: 1,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isFetching, setIsFetching] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const driverId = user?.id || user?.user?.id || user?.data?.id;

  const queryParams = useMemo(() => {
    return {
      page,
      limit: PAGE_LIMIT,
      ...(driverId ? { driver_id: driverId } : {}),
      ...(activeFilter !== "all" ? { status: activeFilter } : {}),
      ...(searchKeyword.trim() ? { q: searchKeyword.trim() } : {}),
    };
  }, [activeFilter, driverId, page, searchKeyword]);

  const fetchTrips = useCallback(async () => {
    setErrorMessage("");
    setIsFetching(true);

    try {
      const response = await axiosInstance.get("/driver-trips", { params: queryParams });
      const result = resolveListResponse(response);

      setTrips(result.rows);
      setPagination({
        page: result.pagination?.page || page,
        limit: result.pagination?.limit || PAGE_LIMIT,
        totalData: result.pagination?.totalData || result.rows.length,
        totalPage: result.pagination?.totalPage || 1,
      });
    } catch (error) {
      setTrips([]);
      setPagination({ page, limit: PAGE_LIMIT, totalData: 0, totalPage: 1 });
      setErrorMessage(
        error?.response?.data?.message || error?.message || "Gagal memuat data trip.",
      );
    } finally {
      setIsLoading(false);
      setIsFetching(false);
    }
  }, [page, queryParams]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchTrips();
  }, [fetchTrips]);

  function handleSearchSubmit() {
    setSearchKeyword(searchInput);
    setPage(1);
  }

  function handleChangeFilter(filter) {
    setActiveFilter(filter);
    setPage(1);
  }

  function handleResetFilter() {
    setSearchInput("");
    setSearchKeyword("");
    setActiveFilter("all");
    setPage(1);
  }

  const summary = useMemo(() => {
    return {
      total: pagination.totalData || 0,
      active: trips.filter((item) => ["preparing", "departed", "arrived"].includes(item.status))
        .length,
      completed: trips.filter((item) => item.status === "completed").length,
      cancelled: trips.filter((item) => item.status === "cancelled").length,
    };
  }, [pagination.totalData, trips]);

  const isFiltered = activeFilter !== "all" || Boolean(searchKeyword.trim());

  return (
    <MainLayout navItems={NAV_ITEMS_DRIVER} greeting={<Greeting />}>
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
                Riwayat perjalanan box {isFetching && !isLoading ? "· memperbarui..." : ""}
              </p>
              <h1
                className="header-font fw-bold mb-0"
                style={{ color: "var(--airmail-ink)", fontSize: "1.35rem" }}
              >
                Riwayat Trip
              </h1>
            </div>

            <button
              type="button"
              onClick={() => navigate("/driver/scan")}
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
              <Truck size={16} />
              Scan Box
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
                      onClick={handleResetFilter}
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

              {isLoading && <LoadingState />}

              {!isLoading && errorMessage && (
                <ErrorState message={errorMessage} onRetry={fetchTrips} />
              )}

              {!isLoading && !errorMessage && trips.length === 0 && (
                <EmptyState isFiltered={isFiltered} />
              )}

              {!isLoading && !errorMessage && trips.length > 0 && (
                <>
                  <div className="d-flex flex-column gap-2">
                    {trips.map((trip) => (
                      <TripCard
                        key={trip.id}
                        trip={trip}
                        onClick={() => navigate(`/driver/trips/${trip.id}`)}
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
                  <SectionTitle
                    icon={Route}
                    title="Ringkasan Riwayat"
                    description="Angka status dihitung dari data halaman ini. Total mengikuti pagination backend."
                  />

                  <div className="d-flex flex-column gap-2">
                    <StatTile
                      icon={Route}
                      label="TOTAL HASIL"
                      value={summary.total}
                      description="Seluruh trip sesuai filter"
                    />
                    <StatTile
                      icon={Truck}
                      label="AKTIF"
                      value={summary.active}
                      description="Preparing / departed / arrived"
                    />
                    <StatTile
                      icon={CheckCircle2}
                      label="SELESAI"
                      value={summary.completed}
                      description="Trip completed pada halaman ini"
                    />
                    <StatTile
                      icon={XCircle}
                      label="DIBATALKAN"
                      value={summary.cancelled}
                      description="Trip cancelled pada halaman ini"
                    />
                  </div>
                </SoftCard>

                <SoftCard
                  className="mt-3 d-none d-lg-block"
                  style={{ backgroundColor: "rgba(234, 241, 251, 0.45)" }}
                >
                  <div className="d-flex align-items-center gap-2 mb-2">
                    <RefreshCcw size={16} color="var(--airmail-ink)" />
                    <div className="tracking-code">CATATAN</div>
                  </div>
                  <p
                    className="body-font mb-0"
                    style={{ color: "var(--airmail-ink)", opacity: 0.68, fontSize: "0.8rem" }}
                  >
                    Klik salah satu trip untuk melihat detail perjalanan, box, shipment, dan
                    timeline operasionalnya.
                  </p>
                </SoftCard>

                <button
                  type="button"
                  onClick={() => navigate("/driver/scan")}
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
                  <Truck size={17} />
                  Scan Box
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
