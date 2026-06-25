import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  AlertCircle,
  ArrowRight,
  Box,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Loader2,
  MapPin,
  Package,
  PackageCheck,
  RefreshCcw,
  Search,
  Truck,
  XCircle,
} from "lucide-react";

import MainLayout from "@/layouts/MainLayout";
import { NAV_ITEMS_DRIVER } from "@/lib/constants/navDriver";
import axiosInstance from "@/lib/api/axiosInstance";
import useAuthStore from "@/stores/authStore";

const PAGE_LIMIT = 100;
const ACTIVE_TRIP_STATUSES = ["preparing", "departed", "arrived", "in_transit", "picked_up"];
const HISTORY_TRIP_STATUSES = ["completed", "cancelled"];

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
        Box Driver
      </h1>
    </div>
  );
}

function safeText(value, fallback = "-") {
  if (value === null || value === undefined || value === "") return fallback;
  return value;
}

// eslint-disable-next-line no-unused-vars
function formatDate(value) {
  if (!value) return "-";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";

  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

function formatDateTime(value) {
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

function getStatusMeta(status) {
  const normalizedStatus = String(status || "preparing").toLowerCase();

  const map = {
    preparing: { label: "Menunggu Pickup", variant: "pending", icon: Clock3 },
    pending: { label: "Menunggu", variant: "pending", icon: Clock3 },
    departed: { label: "Sedang Dibawa", variant: "transit", icon: Truck },
    picked_up: { label: "Dipickup", variant: "transit", icon: Truck },
    in_transit: { label: "Dalam Perjalanan", variant: "transit", icon: Truck },
    arrived: { label: "Sampai Lokasi", variant: "transit", icon: MapPin },
    completed: { label: "Selesai", variant: "done", icon: CheckCircle2 },
    cancelled: { label: "Dibatalkan", variant: "urgent", icon: XCircle },

    open: { label: "Open", variant: "pending", icon: Box },
    locked: { label: "Terkunci", variant: "pending", icon: Box },
  };

  return (
    map[normalizedStatus] || {
      label: normalizedStatus.replaceAll("_", " ") || "Tidak Diketahui",
      variant: "pending",
      icon: Clock3,
    }
  );
}

function resolveRows(payload) {
  if (!payload) return [];

  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.rows)) return payload.rows;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.data?.rows)) return payload.data.rows;
  if (Array.isArray(payload?.data?.data)) return payload.data.data;
  if (Array.isArray(payload?.data?.trips)) return payload.data.trips;

  return [];
}

function getBoxFromTrip(trip) {
  return trip?.box || trip?.Box || trip?.currentBox || null;
}

function getLocationName(location, fallback = "-") {
  if (!location) return fallback;
  return location.name || location.code || fallback;
}

function getShipmentCount(trip) {
  const box = getBoxFromTrip(trip);

  return Number(
    trip?.shipment_count ??
      trip?.shipments_count ??
      trip?.shipments?.length ??
      box?.shipment_count ??
      box?.shipments_count ??
      box?.shipments?.length ??
      0,
  );
}

// eslint-disable-next-line no-unused-vars
function getTripDate(trip) {
  return trip?.departed_at || trip?.arrived_at || trip?.completed_at || trip?.created_at;
}

function isSameDay(value, reference = new Date()) {
  if (!value) return false;

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return false;

  return (
    date.getFullYear() === reference.getFullYear() &&
    date.getMonth() === reference.getMonth() &&
    date.getDate() === reference.getDate()
  );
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

function SectionTitle({ icon: Icon, title, description, action }) {
  return (
    <div className="d-flex align-items-start justify-content-between gap-3 mb-3">
      <div className="d-flex align-items-start gap-2">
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
          <Icon size={17} />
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

      {action}
    </div>
  );
}

function StatCard({ icon: Icon, label, value, description }) {
  return (
    <SoftCard>
      <div className="d-flex align-items-start justify-content-between gap-3">
        <div>
          <p
            className="body-font mb-1"
            style={{ color: "var(--airmail-ink)", opacity: 0.62, fontSize: "0.78rem" }}
          >
            {label}
          </p>

          <h2
            className="header-font fw-bold mb-1"
            style={{ color: "var(--airmail-ink)", fontSize: "1.45rem" }}
          >
            {value ?? 0}
          </h2>

          <p
            className="body-font mb-0"
            style={{ color: "var(--airmail-ink)", opacity: 0.55, fontSize: "0.76rem" }}
          >
            {description}
          </p>
        </div>

        <div
          className="d-flex align-items-center justify-content-center flex-shrink-0"
          style={{
            width: 42,
            height: 42,
            borderRadius: 8,
            backgroundColor: "var(--airmail-pale)",
            color: "var(--airmail-ink)",
          }}
        >
          <Icon size={20} />
        </div>
      </div>
    </SoftCard>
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
        placeholder="Cari kode box, kode trip, lokasi..."
        className="border-0 body-font flex-grow-1"
        style={{
          color: "var(--airmail-ink)",
          fontSize: "0.86rem",
          minWidth: 0,
          outline: "none",
          boxShadow: "none",
        }}
      />

      <button
        type="submit"
        disabled={isLoading}
        className="btn p-0 d-flex align-items-center justify-content-center"
        style={{ color: "var(--airmail-mid)", opacity: isLoading ? 0.55 : 1 }}
      >
        {isLoading ? <Loader2 size={16} className="spin" /> : <ArrowRight size={17} />}
      </button>
    </form>
  );
}

function BoxTripCard({ trip, onDetail, compact = false }) {
  const box = getBoxFromTrip(trip);
  const tripMeta = getStatusMeta(trip?.status);
  const TripIcon = tripMeta.icon;
  const shipmentCount = getShipmentCount(trip);

  return (
    <button
      type="button"
      onClick={onDetail}
      className="tracking-row w-100 text-start border-0"
      style={{ backgroundColor: "#fff", borderRadius: 8, padding: "1rem" }}
    >
      <div className="d-flex align-items-start justify-content-between gap-3 mb-3">
        <div style={{ minWidth: 0 }}>
          <div className="tracking-code mb-1">{safeText(trip?.code, "TRIP")}</div>

          <h3
            className="header-font fw-bold text-truncate mb-1"
            style={{ color: "var(--airmail-ink)", fontSize: compact ? "0.95rem" : "1rem" }}
          >
            {safeText(box?.code, "Box tidak tersedia")}
          </h3>

          <p
            className="body-font mb-0"
            style={{ color: "var(--airmail-ink)", opacity: 0.58, fontSize: "0.76rem" }}
          >
            {getLocationName(trip?.fromLocation || trip?.from_location)} →{" "}
            {getLocationName(trip?.toLocation || trip?.to_location)}
          </p>
        </div>

        <span className={`status-stamp status-stamp--${tripMeta.variant}`}>{tripMeta.label}</span>
      </div>

      <div className="row g-2">
        <div className="col-6 col-md-3">
          <div
            style={{
              border: "1px solid var(--airmail-pale)",
              borderRadius: 8,
              padding: "0.72rem",
              backgroundColor: "rgba(234, 241, 251, 0.35)",
            }}
          >
            <div className="tracking-code mb-1">SHIPMENT</div>
            <div
              className="body-font fw-bold"
              style={{ color: "var(--airmail-ink)", fontSize: "0.92rem" }}
            >
              {shipmentCount}
            </div>
          </div>
        </div>

        <div className="col-6 col-md-3">
          <div
            style={{
              border: "1px solid var(--airmail-pale)",
              borderRadius: 8,
              padding: "0.72rem",
              backgroundColor: "rgba(234, 241, 251, 0.35)",
            }}
          >
            <div className="tracking-code mb-1">BOX</div>
            <div
              className="body-font fw-bold text-truncate"
              style={{ color: "var(--airmail-ink)", fontSize: "0.82rem" }}
            >
              {safeText(box?.status, "-")}
            </div>
          </div>
        </div>

        <div className="col-12 col-md-6">
          <div
            style={{
              border: "1px solid var(--airmail-pale)",
              borderRadius: 8,
              padding: "0.72rem",
              backgroundColor: "rgba(234, 241, 251, 0.35)",
            }}
          >
            <div className="tracking-code mb-1">UPDATE</div>
            <div
              className="body-font fw-bold text-truncate"
              style={{ color: "var(--airmail-ink)", fontSize: "0.82rem" }}
            >
              {formatDateTime(
                trip?.completed_at || trip?.arrived_at || trip?.departed_at || trip?.created_at,
              )}
            </div>
          </div>
        </div>
      </div>

      <div
        className="d-flex align-items-center justify-content-between gap-2 mt-3 pt-3"
        style={{ borderTop: "1px solid var(--airmail-pale)" }}
      >
        <div
          className="d-flex align-items-center gap-2 body-font"
          style={{ color: "var(--airmail-ink)", opacity: 0.65, fontSize: "0.78rem" }}
        >
          <TripIcon size={15} />
          {tripMeta.label}
        </div>

        <span
          className="body-font fw-semibold d-inline-flex align-items-center gap-1"
          style={{ color: "var(--airmail-mid)", fontSize: "0.78rem" }}
        >
          Detail
          <ArrowRight size={14} />
        </span>
      </div>
    </button>
  );
}

function EmptyState({ title, description }) {
  return (
    <div className="text-center py-4">
      <Box size={32} color="var(--airmail-ink)" style={{ opacity: 0.45 }} className="mb-2" />
      <h3
        className="header-font fw-bold mb-1"
        style={{ color: "var(--airmail-ink)", fontSize: "1rem" }}
      >
        {title}
      </h3>
      <p
        className="body-font mb-0"
        style={{ color: "var(--airmail-ink)", opacity: 0.62, fontSize: "0.84rem" }}
      >
        {description}
      </p>
    </div>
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
          Gagal memuat box driver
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

export default function DriverBoxHistoryPage() {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);

  const [trips, setTrips] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isFetching, setIsFetching] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [keywordInput, setKeywordInput] = useState("");
  const [keyword, setKeyword] = useState("");

  // eslint-disable-next-line react-hooks/preserve-manual-memoization
  const fetchTrips = useCallback(async () => {
    setErrorMessage("");
    setIsFetching(true);

    try {
      const response = await axiosInstance.get("/driver-trips", {
        params: {
          page: 1,
          limit: PAGE_LIMIT,
          ...(keyword.trim() ? { q: keyword.trim() } : {}),
        },
      });

      const rows = resolveRows(response.data);
      const driverRows = rows.filter((trip) => {
        const driverId = trip?.driver_id || trip?.driver?.id || trip?.Driver?.id;
        if (!user?.id || !driverId) return true;
        return driverId === user.id;
      });

      setTrips(driverRows);
    } catch (error) {
      setErrorMessage(error?.response?.data?.message || error?.message || "Gagal memuat data box.");
    } finally {
      setIsLoading(false);
      setIsFetching(false);
    }
  }, [keyword, user?.id]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchTrips();
  }, [fetchTrips]);

  const filteredTrips = useMemo(() => {
    const normalizedKeyword = keyword.trim().toLowerCase();

    if (!normalizedKeyword) return trips;

    return trips.filter((trip) => {
      const box = getBoxFromTrip(trip);
      const values = [
        trip?.code,
        trip?.status,
        box?.code,
        box?.status,
        trip?.fromLocation?.name,
        trip?.toLocation?.name,
        trip?.from_location?.name,
        trip?.to_location?.name,
      ];

      return values.some((value) =>
        String(value || "")
          .toLowerCase()
          .includes(normalizedKeyword),
      );
    });
  }, [keyword, trips]);

  const activeTrips = useMemo(() => {
    return filteredTrips.filter((trip) =>
      ACTIVE_TRIP_STATUSES.includes(String(trip?.status || "").toLowerCase()),
    );
  }, [filteredTrips]);

  const historyTrips = useMemo(() => {
    return filteredTrips.filter((trip) =>
      HISTORY_TRIP_STATUSES.includes(String(trip?.status || "").toLowerCase()),
    );
  }, [filteredTrips]);

  const stats = useMemo(() => {
    return {
      activeBox: activeTrips.length,
      activeShipment: activeTrips.reduce((total, trip) => total + getShipmentCount(trip), 0),
      completedToday: trips.filter(
        (trip) => trip?.status === "completed" && isSameDay(trip?.completed_at),
      ).length,
      totalHistory: historyTrips.length,
    };
  }, [activeTrips, historyTrips.length, trips]);

  function handleSearchSubmit() {
    setKeyword(keywordInput);
  }

  function handleOpenDetail(trip) {
    const box = getBoxFromTrip(trip);
    const boxId = box?.id || trip?.box_id || trip?.boxId;

    if (!boxId) return;

    navigate(`/driver/box/${boxId}?tripId=${trip.id}`);
  }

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
                Box yang sedang dan pernah kamu bawa{" "}
                {isFetching && !isLoading ? "· memperbarui..." : ""}
              </p>

              <h1
                className="header-font fw-bold mb-0"
                style={{ color: "var(--airmail-ink)", fontSize: "1.35rem" }}
              >
                Driver Box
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
              <PackageCheck size={16} />
              Scan Box
            </button>
          </div>

          <div className="row g-3 mb-4">
            <div className="col-6 col-lg-3">
              <StatCard
                icon={Truck}
                label="Box Dibawa"
                value={stats.activeBox}
                description="Trip aktif / berjalan"
              />
            </div>
            <div className="col-6 col-lg-3">
              <StatCard
                icon={Package}
                label="Shipment Dibawa"
                value={stats.activeShipment}
                description="Total dari box aktif"
              />
            </div>
            <div className="col-6 col-lg-3">
              <StatCard
                icon={CheckCircle2}
                label="Selesai Hari Ini"
                value={stats.completedToday}
                description="Trip completed hari ini"
              />
            </div>
            <div className="col-6 col-lg-3">
              <StatCard
                icon={CalendarDays}
                label="Riwayat"
                value={stats.totalHistory}
                description="Box yang pernah dibawa"
              />
            </div>
          </div>

          <SoftCard className="mb-4">
            <div className="row g-2 align-items-center">
              <div className="col-12 col-md-9">
                <SearchBox
                  value={keywordInput}
                  onChange={setKeywordInput}
                  onSubmit={handleSearchSubmit}
                  isLoading={isFetching}
                />
              </div>

              <div className="col-12 col-md-3">
                <button
                  type="button"
                  onClick={() => {
                    setKeywordInput("");
                    setKeyword("");
                  }}
                  className="btn d-flex align-items-center justify-content-center gap-2 w-100 fw-semibold"
                  style={{
                    border: "1px solid var(--airmail-pale)",
                    color: "var(--airmail-ink)",
                    borderRadius: 6,
                    minHeight: 44,
                    fontSize: "0.84rem",
                  }}
                >
                  <RefreshCcw size={16} />
                  Reset
                </button>
              </div>
            </div>
          </SoftCard>

          {isLoading && (
            <SoftCard>
              <div className="d-flex align-items-center justify-content-center gap-2 py-5">
                <Loader2 size={18} className="spin" color="var(--airmail-ink)" />
                <span
                  className="body-font"
                  style={{ color: "var(--airmail-ink)", opacity: 0.68, fontSize: "0.86rem" }}
                >
                  Memuat box driver...
                </span>
              </div>
            </SoftCard>
          )}

          {!isLoading && errorMessage && <ErrorState message={errorMessage} onRetry={fetchTrips} />}

          {!isLoading && !errorMessage && (
            <div className="row g-4">
              <div className="col-12 col-lg-8">
                <SoftCard className="mb-4">
                  <SectionTitle
                    icon={Truck}
                    title="Box yang Sedang Dibawa"
                    description="Box dengan trip aktif, sedang pickup, atau sedang delivery."
                    action={
                      <span className="status-stamp status-stamp--transit">
                        {activeTrips.length}
                      </span>
                    }
                  />

                  {activeTrips.length === 0 && (
                    <EmptyState
                      title="Tidak ada box aktif"
                      description="Box yang sedang kamu bawa akan muncul di bagian ini."
                    />
                  )}

                  {activeTrips.length > 0 && (
                    <div className="d-flex flex-column gap-2">
                      {activeTrips.map((trip) => (
                        <BoxTripCard
                          key={trip.id}
                          trip={trip}
                          onDetail={() => handleOpenDetail(trip)}
                        />
                      ))}
                    </div>
                  )}
                </SoftCard>

                <SoftCard>
                  <SectionTitle
                    icon={CheckCircle2}
                    title="Riwayat Box Selesai"
                    description="Box yang sudah pernah dibawa dan trip-nya sudah selesai."
                    action={
                      <span className="status-stamp status-stamp--done">{historyTrips.length}</span>
                    }
                  />

                  {historyTrips.length === 0 && (
                    <EmptyState
                      title="Belum ada riwayat"
                      description="Trip yang selesai atau batal akan muncul di sini."
                    />
                  )}

                  {historyTrips.length > 0 && (
                    <div className="d-flex flex-column gap-2">
                      {historyTrips.map((trip) => (
                        <BoxTripCard
                          key={trip.id}
                          trip={trip}
                          compact
                          onDetail={() => handleOpenDetail(trip)}
                        />
                      ))}
                    </div>
                  )}
                </SoftCard>
              </div>

              <div className="col-12 col-lg-4">
                <div className="position-sticky" style={{ top: 24 }}>
                  <SoftCard>
                    <div className="airmail-stripe mb-3" style={{ height: 6, borderRadius: 999 }} />

                    <SectionTitle
                      icon={PackageCheck}
                      title="Aksi Cepat"
                      description="Aksi utama untuk proses pickup dan delivery box."
                    />

                    <div className="d-flex flex-column gap-2">
                      <button
                        type="button"
                        onClick={() => navigate("/driver/scan")}
                        className="btn text-start d-flex align-items-center gap-3"
                        style={{
                          border: "1px solid var(--airmail-pale)",
                          borderRadius: 8,
                          padding: "0.85rem",
                          color: "var(--airmail-ink)",
                          backgroundColor: "#fff",
                        }}
                      >
                        <div
                          className="d-flex align-items-center justify-content-center flex-shrink-0"
                          style={{
                            width: 38,
                            height: 38,
                            borderRadius: 8,
                            backgroundColor: "var(--airmail-pale)",
                          }}
                        >
                          <PackageCheck size={18} />
                        </div>
                        <div>
                          <div className="body-font fw-semibold" style={{ fontSize: "0.84rem" }}>
                            Scan Box
                          </div>
                          <div className="body-font" style={{ opacity: 0.58, fontSize: "0.75rem" }}>
                            Pickup atau delivery box.
                          </div>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={fetchTrips}
                        className="btn text-start d-flex align-items-center gap-3"
                        style={{
                          border: "1px solid var(--airmail-pale)",
                          borderRadius: 8,
                          padding: "0.85rem",
                          color: "var(--airmail-ink)",
                          backgroundColor: "#fff",
                        }}
                      >
                        <div
                          className="d-flex align-items-center justify-content-center flex-shrink-0"
                          style={{
                            width: 38,
                            height: 38,
                            borderRadius: 8,
                            backgroundColor: "var(--airmail-pale)",
                          }}
                        >
                          <RefreshCcw size={18} />
                        </div>
                        <div>
                          <div className="body-font fw-semibold" style={{ fontSize: "0.84rem" }}>
                            Refresh Data
                          </div>
                          <div className="body-font" style={{ opacity: 0.58, fontSize: "0.75rem" }}>
                            Sinkron ulang trip driver.
                          </div>
                        </div>
                      </button>
                    </div>
                  </SoftCard>

                  <SoftCard
                    className="mt-3"
                    style={{ backgroundColor: "rgba(234, 241, 251, 0.45)" }}
                  >
                    <div className="tracking-code mb-2">CATATAN</div>
                    <p
                      className="body-font mb-0"
                      style={{
                        color: "var(--airmail-ink)",
                        opacity: 0.68,
                        fontSize: "0.8rem",
                        lineHeight: 1.55,
                      }}
                    >
                      Halaman ini mengambil data dari trip driver. Kalau backend sudah membatasi
                      data sesuai driver login, filter frontend ini tetap aman sebagai cadangan.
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
                    <PackageCheck size={17} />
                    Scan Box
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </MainLayout>
  );
}
