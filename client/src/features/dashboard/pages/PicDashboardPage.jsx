import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  AlertCircle,
  ArrowRight,
  Box,
  Boxes,
  CheckCircle2,
  Clock3,
  Inbox,
  Loader2,
  MapPin,
  MessageSquareWarning,
  PackageCheck,
  QrCode,
  RefreshCcw,
  ScanLine,
  Truck,
  XCircle,
} from "lucide-react";

import MainLayout from "@/layouts/MainLayout";
import Greeting from "@/features/dashboard/components/Greeting";
import { NAV_ITEMS_PIC } from "@/lib/constants/navPic";
import axiosInstance from "@/lib/api/axiosInstance";
import useAuthStore from "@/stores/authStore";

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

function safeText(value, fallback = "-") {
  if (value === null || value === undefined || value === "") return fallback;
  return value;
}

function getErrorMessage(error) {
  return (
    error?.response?.data?.message ||
    error?.response?.data?.error ||
    error?.message ||
    "Terjadi kesalahan. Silakan coba lagi."
  );
}

function getStatusMeta(status) {
  const normalizedStatus = String(status || "open").toLowerCase();

  const map = {
    open: {
      label: "Open",
      variant: "pending",
      icon: Box,
      description: "Box masih bisa diisi shipment.",
    },
    locked: {
      label: "Locked",
      variant: "transit",
      icon: CheckCircle2,
      description: "Box sudah dikunci dan siap pickup.",
    },
    picked_up: {
      label: "Picked Up",
      variant: "transit",
      icon: Truck,
      description: "Box sudah dibawa driver.",
    },
    completed: {
      label: "Selesai",
      variant: "done",
      icon: CheckCircle2,
      description: "Box sudah selesai diproses.",
    },
    cancelled: {
      label: "Batal",
      variant: "urgent",
      icon: XCircle,
      description: "Box sudah dibatalkan.",
    },
    pending: {
      label: "Pending",
      variant: "pending",
      icon: Clock3,
      description: "Shipment menunggu diproses.",
    },
    at_origin: {
      label: "Di Asal",
      variant: "pending",
      icon: MapPin,
      description: "Shipment berada di lokasi asal.",
    },
    boxed: {
      label: "Masuk Box",
      variant: "transit",
      icon: Box,
      description: "Shipment sudah masuk box.",
    },
    ready_for_pickup: {
      label: "Siap Pickup",
      variant: "transit",
      icon: PackageCheck,
      description: "Shipment siap dijemput.",
    },
    in_transit: {
      label: "Dalam Perjalanan",
      variant: "transit",
      icon: Truck,
      description: "Shipment sedang dibawa driver.",
    },
    at_location: {
      label: "Di Lokasi",
      variant: "pending",
      icon: MapPin,
      description: "Shipment berada di lokasi tujuan atau transit.",
    },
    completed_shipment: {
      label: "Selesai",
      variant: "done",
      icon: CheckCircle2,
      description: "Shipment selesai.",
    },
  };

  return (
    map[normalizedStatus] || {
      label: normalizedStatus.replaceAll("_", " ") || "-",
      variant: "pending",
      icon: Clock3,
      description: "Status belum dikenali oleh tampilan.",
    }
  );
}

function normalizeDashboardPayload(response) {
  return response?.data?.data || response?.data || null;
}

function getActiveBoxes(dashboard) {
  if (!dashboard) return [];
  if (Array.isArray(dashboard.active_boxes)) return dashboard.active_boxes;
  if (Array.isArray(dashboard.activeBoxes)) return dashboard.activeBoxes;
  if (Array.isArray(dashboard.boxes)) return dashboard.boxes;
  return [];
}

function getBoxShipmentCount(box) {
  if (!box) return 0;
  if (typeof box.shipment_count === "number") return box.shipment_count;
  if (typeof box.shipments_count === "number") return box.shipments_count;
  if (typeof box.current_count === "number") return box.current_count;
  if (Array.isArray(box.shipments)) return box.shipments.length;
  if (Array.isArray(box.boxShipments)) return box.boxShipments.length;
  return 0;
}

function getBoxLocation(box) {
  return box?.location || box?.currentLocation || box?.originLocation || null;
}

function getBoxShipments(box) {
  if (Array.isArray(box?.shipments)) return box.shipments;
  if (Array.isArray(box?.boxShipments)) {
    return box.boxShipments.map((item) => item.shipment || item.Shipment || item).filter(Boolean);
  }
  return [];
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

function StatCard({ icon: Icon, label, value, description }) {
  return (
    <SoftCard>
      <div className="d-flex align-items-start justify-content-between gap-3">
        <div style={{ minWidth: 0 }}>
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

function InfoRow({ label, value, badgeVariant }) {
  return (
    <div className="tracking-row d-flex align-items-center justify-content-between gap-3">
      <div style={{ minWidth: 0 }}>
        <div className="tracking-code mb-1">{label}</div>
        <div
          className="body-font text-truncate"
          style={{ color: "var(--airmail-ink)", fontSize: "0.84rem" }}
        >
          {safeText(value)}
        </div>
      </div>

      {badgeVariant && (
        <span className={`status-stamp status-stamp--${badgeVariant}`}>{safeText(value, 0)}</span>
      )}
    </div>
  );
}

function BoxCard({ box, onClick }) {
  const statusMeta = getStatusMeta(box?.status);
  const StatusIcon = statusMeta.icon;
  const location = getBoxLocation(box);
  const shipments = getBoxShipments(box);
  const shipmentCount = getBoxShipmentCount(box);

  return (
    <button
      type="button"
      onClick={onClick}
      className="tracking-row w-100 border-0 text-start"
      style={{
        backgroundColor: "#fff",
        borderRadius: 8,
        padding: "1rem",
      }}
    >
      <div className="d-flex align-items-start justify-content-between gap-3 mb-3">
        <div style={{ minWidth: 0 }}>
          <div className="tracking-code mb-1">
            {safeText(location?.code || box?.location_code || box?.location_id, "BOX")}
          </div>

          <h3
            className="body-font fw-bold text-truncate mb-1"
            style={{ color: "var(--airmail-ink)", fontSize: "0.95rem" }}
          >
            {safeText(box?.code)}
          </h3>

          <p
            className="body-font mb-0 text-truncate"
            style={{ color: "var(--airmail-ink)", opacity: 0.58, fontSize: "0.76rem" }}
          >
            {safeText(location?.name || box?.location_name, "Lokasi PIC")} ·{" "}
            {formatDate(box?.box_date)}
          </p>
        </div>

        <span className={`status-stamp status-stamp--${statusMeta.variant}`}>
          {statusMeta.label}
        </span>
      </div>

      <div className="row g-2 mb-3">
        <div className="col-6">
          <div
            style={{
              border: "1px solid var(--airmail-pale)",
              borderRadius: 8,
              padding: "0.75rem",
              backgroundColor: "rgba(234, 241, 251, 0.35)",
            }}
          >
            <div className="tracking-code mb-1">SHIPMENT</div>
            <div
              className="body-font fw-bold"
              style={{ color: "var(--airmail-ink)", fontSize: "1.05rem" }}
            >
              {shipmentCount}
            </div>
          </div>
        </div>

        <div className="col-6">
          <div
            style={{
              border: "1px solid var(--airmail-pale)",
              borderRadius: 8,
              padding: "0.75rem",
              backgroundColor: "rgba(234, 241, 251, 0.35)",
            }}
          >
            <div className="tracking-code mb-1">STATUS</div>
            <div
              className="d-flex align-items-center gap-1 body-font fw-bold text-truncate"
              style={{ color: "var(--airmail-ink)", fontSize: "0.86rem" }}
            >
              <StatusIcon size={14} />
              {statusMeta.label}
            </div>
          </div>
        </div>
      </div>

      <div className="d-flex flex-column gap-2">
        <InfoRow label="LOCKED AT" value={formatDateTime(box?.locked_at)} />
        {box?.picked_up_at && (
          <InfoRow label="PICKED UP" value={formatDateTime(box.picked_up_at)} />
        )}
      </div>

      {box?.notes && (
        <p
          className="body-font mb-0 mt-3"
          style={{ color: "var(--airmail-ink)", opacity: 0.62, fontSize: "0.78rem" }}
        >
          {box.notes}
        </p>
      )}

      {shipments.length > 0 && (
        <div className="d-flex flex-column gap-2 mt-3">
          {shipments.slice(0, 3).map((shipment) => {
            const shipmentStatus = getStatusMeta(shipment?.status);

            return (
              <div
                key={shipment?.id || shipment?.code}
                className="d-flex align-items-center justify-content-between gap-2"
                style={{
                  borderTop: "1px solid var(--airmail-pale)",
                  paddingTop: "0.65rem",
                }}
              >
                <div style={{ minWidth: 0 }}>
                  <div className="tracking-code mb-1">{safeText(shipment?.code)}</div>
                  <div
                    className="body-font text-truncate"
                    style={{ color: "var(--airmail-ink)", fontSize: "0.8rem" }}
                  >
                    {safeText(shipment?.sender_name)} → {safeText(shipment?.recipient_name)}
                  </div>
                </div>

                <span className={`status-stamp status-stamp--${shipmentStatus.variant}`}>
                  {shipmentStatus.label}
                </span>
              </div>
            );
          })}
        </div>
      )}

      {shipments.length > 3 && (
        <p
          className="body-font mb-0 mt-2"
          style={{ color: "var(--airmail-mid)", fontSize: "0.78rem" }}
        >
          +{shipments.length - 3} shipment lainnya
        </p>
      )}

      <div
        className="d-flex align-items-center gap-2 mt-3 pt-3 body-font fw-semibold"
        style={{
          color: "var(--airmail-mid)",
          fontSize: "0.8rem",
          borderTop: "1px solid var(--airmail-pale)",
        }}
      >
        Detail Box
        <ArrowRight size={15} />
      </div>
    </button>
  );
}

function QuickAction({ icon: Icon, label, description, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="btn w-100 text-start d-flex align-items-center gap-3"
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
        <Icon size={18} />
      </div>

      <div style={{ minWidth: 0 }}>
        <div className="body-font fw-semibold" style={{ fontSize: "0.84rem" }}>
          {label}
        </div>
        <div className="body-font" style={{ opacity: 0.58, fontSize: "0.75rem" }}>
          {description}
        </div>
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
          Memuat dashboard PIC...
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
          Gagal memuat dashboard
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

function EmptyBoxState() {
  return (
    <div className="text-center py-4">
      <Box size={30} color="var(--airmail-ink)" className="mb-2" />

      <h2
        className="header-font fw-bold mb-1"
        style={{ color: "var(--airmail-ink)", fontSize: "1rem" }}
      >
        Belum ada box aktif
      </h2>

      <p
        className="body-font mb-0"
        style={{ color: "var(--airmail-ink)", opacity: 0.62, fontSize: "0.84rem" }}
      >
        Box open, locked, atau picked up di lokasi PIC akan muncul di sini.
      </p>
    </div>
  );
}

export default function PicDashboardPage() {
  const navigate = useNavigate();
  const currentUser = useAuthStore((state) => state.user);

  const [dashboard, setDashboard] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isError, setIsError] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const fetchDashboard = useCallback(async ({ silent = false } = {}) => {
    try {
      if (silent) {
        setIsRefreshing(true);
      } else {
        setIsLoading(true);
      }

      setIsError(false);
      setErrorMessage("");

      const response = await axiosInstance.get("/dashboard/pic");
      setDashboard(normalizeDashboardPayload(response));
    } catch (error) {
      setIsError(true);
      setErrorMessage(getErrorMessage(error));
      setDashboard(null);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchDashboard();
  }, [fetchDashboard]);

  const stats = dashboard?.stats || {};
  const activeBoxes = useMemo(() => getActiveBoxes(dashboard), [dashboard]);

  const locationName =
    dashboard?.location?.name ||
    dashboard?.location_name ||
    activeBoxes[0]?.location?.name ||
    currentUser?.defaultLocation?.name ||
    currentUser?.location?.name ||
    "Lokasi PIC";

  const totalShipmentInBox = useMemo(() => {
    return activeBoxes.reduce((total, box) => total + Number(getBoxShipmentCount(box) || 0), 0);
  }, [activeBoxes]);

  const openBoxCount = useMemo(() => {
    return activeBoxes.filter((box) => box.status === "open").length;
  }, [activeBoxes]);

  const lockedBoxCount = useMemo(() => {
    return activeBoxes.filter((box) => box.status === "locked").length;
  }, [activeBoxes]);

  const incomingBoxTotal = stats.incoming_boxes ?? stats.incoming_trips ?? stats.incomingBoxes ?? 0;

  return (
    <MainLayout navItems={NAV_ITEMS_PIC} greeting={<Greeting />}>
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
                Operasional PIC {isRefreshing ? "· memperbarui..." : ""}
              </p>

              <h1
                className="header-font fw-bold mb-1"
                style={{ color: "var(--airmail-ink)", fontSize: "1.35rem" }}
              >
                Dashboard PIC
              </h1>

              <div className="d-flex align-items-center gap-2">
                <MapPin size={15} color="var(--airmail-ink)" style={{ opacity: 0.58 }} />
                <span
                  className="body-font"
                  style={{ color: "var(--airmail-ink)", opacity: 0.62, fontSize: "0.8rem" }}
                >
                  {locationName}
                </span>
              </div>
            </div>

            <div className="d-none d-md-flex align-items-center gap-2">
              <button
                type="button"
                onClick={() => fetchDashboard({ silent: true })}
                disabled={isRefreshing || isLoading}
                className="btn d-flex align-items-center justify-content-center gap-2 fw-semibold"
                style={{
                  border: "1px solid var(--airmail-pale)",
                  color: "var(--airmail-ink)",
                  borderRadius: 6,
                  padding: "0.7rem 1rem",
                  fontSize: "0.84rem",
                  opacity: isRefreshing || isLoading ? 0.65 : 1,
                }}
              >
                <RefreshCcw size={15} className={isRefreshing ? "spin" : ""} />
                Refresh
              </button>

              <button
                type="button"
                onClick={() => navigate("/pic/scan")}
                className="btn d-flex align-items-center justify-content-center gap-2 fw-semibold"
                style={{
                  backgroundColor: "var(--airmail-mid)",
                  color: "var(--airmail-white)",
                  borderRadius: 6,
                  border: "none",
                  padding: "0.7rem 1.15rem",
                  fontSize: "0.86rem",
                }}
              >
                <ScanLine size={16} />
                Scan Cepat
              </button>
            </div>
          </div>

          {isLoading && <LoadingState />}

          {isError && !isLoading && (
            <ErrorState message={errorMessage} onRetry={() => fetchDashboard()} />
          )}

          {!isLoading && !isError && dashboard && (
            <div className="row g-4">
              <div className="col-12 col-lg-8">
                <div className="row g-3 mb-4">
                  <div className="col-12 col-md-6">
                    <StatCard
                      icon={Inbox}
                      label="Shipment di Lokasi"
                      value={stats.shipment_at_location ?? stats.shipmentAtLocation ?? 0}
                      description="Total shipment yang sedang berada di lokasi PIC."
                    />
                  </div>

                  <div className="col-12 col-md-6">
                    <StatCard
                      icon={PackageCheck}
                      label="Belum Masuk Box"
                      value={stats.ready_for_box ?? stats.readyForBox ?? 0}
                      description="Shipment yang perlu discan dan dimasukkan ke box."
                    />
                  </div>

                  <div className="col-12 col-md-6">
                    <StatCard
                      icon={Truck}
                      label="Incoming Box"
                      value={incomingBoxTotal}
                      description="Box/trip yang menuju ke lokasi PIC."
                    />
                  </div>

                  <div className="col-12 col-md-6">
                    <StatCard
                      icon={MessageSquareWarning}
                      label="Komplain"
                      value={stats.complaints ?? stats.active_complaints ?? 0}
                      description="Komplain aktif yang perlu dicek PIC."
                    />
                  </div>
                </div>

                <SoftCard>
                  <SectionTitle
                    icon={Boxes}
                    title="Box Aktif di Lokasi"
                    description="Daftar box aktif beserta jumlah shipment di dalamnya."
                  />

                  {activeBoxes.length === 0 && <EmptyBoxState />}

                  {activeBoxes.length > 0 && (
                    <div className="d-flex flex-column gap-2">
                      {activeBoxes.map((box) => (
                        <BoxCard
                          key={box.id || box.code}
                          box={box}
                          onClick={() => navigate(`/pic/boxes/${box.id}`)}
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
                      icon={QrCode}
                      title="Aksi Cepat"
                      description="Shortcut kerja utama PIC di lokasi."
                    />

                    <div className="d-flex flex-column gap-2">
                      <QuickAction
                        icon={ScanLine}
                        label="Scan Cepat"
                        description="Scan shipment untuk proses masuk / keluar lokasi."
                        onClick={() => navigate("/pic/scan")}
                      />

                      <QuickAction
                        icon={Box}
                        label="Kelola Box"
                        description="Lihat, isi, dan kunci box aktif."
                        onClick={() => navigate("/pic/boxes")}
                      />

                      <QuickAction
                        icon={Truck}
                        label="Daftar Trips Aktif"
                        description="Cek trip driver yang sedang menuju lokasi."
                        onClick={() => navigate("/pic/trips")}
                      />

                      <QuickAction
                        icon={MessageSquareWarning}
                        label="Daftar Komplain"
                        description="Tangani komplain yang masuk ke PIC."
                        onClick={() => navigate("/pic/complaints")}
                      />
                    </div>
                  </SoftCard>

                  <SoftCard className="mt-3">
                    <SectionTitle
                      icon={Clock3}
                      title="Ringkasan Hari Ini"
                      description="Gambaran cepat kondisi operasional."
                    />

                    <div className="d-flex flex-column gap-2">
                      <InfoRow
                        label="TOTAL BOX AKTIF"
                        value={activeBoxes.length}
                        badgeVariant="transit"
                      />
                      <InfoRow label="BOX OPEN" value={openBoxCount} badgeVariant="pending" />
                      <InfoRow label="BOX LOCKED" value={lockedBoxCount} badgeVariant="transit" />
                      <InfoRow
                        label="SHIPMENT DALAM BOX"
                        value={totalShipmentInBox}
                        badgeVariant="pending"
                      />
                    </div>
                  </SoftCard>

                  <SoftCard
                    className="mt-3 d-none d-lg-block"
                    style={{ backgroundColor: "rgba(234, 241, 251, 0.45)" }}
                  >
                    <div className="d-flex align-items-center gap-2 mb-2">
                      <RefreshCcw size={16} color="var(--airmail-ink)" />
                      <div className="tracking-code">INFO OPERASIONAL</div>
                    </div>

                    <p
                      className="body-font mb-0"
                      style={{ color: "var(--airmail-ink)", opacity: 0.68, fontSize: "0.8rem" }}
                    >
                      Prioritaskan shipment yang belum masuk box, lalu kunci box jika sudah siap
                      untuk pickup driver.
                    </p>
                  </SoftCard>

                  <button
                    type="button"
                    onClick={() => navigate("/pic/scan")}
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
                    <ScanLine size={17} />
                    Scan Cepat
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
