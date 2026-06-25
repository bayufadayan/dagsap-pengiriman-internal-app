import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Box,
  CalendarDays,
  CheckCircle2,
  Clock3,
  FileText,
  Loader2,
  MapPin,
  Package,
  PackageCheck,
  Route,
  Truck,
  UserRound,
  XCircle,
} from "lucide-react";

import MainLayout from "@/layouts/MainLayout";
import { NAV_ITEMS_DRIVER } from "@/lib/constants/navDriver";
import axiosInstance from "@/lib/api/axiosInstance";

function Greeting() {
  return (
    <div>
      <p
        className="body-font mb-0"
        style={{ color: "var(--airmail-ink)", opacity: 0.7, fontSize: "0.85rem" }}
      >
        Detail
      </p>
      <h1
        className="header-font fw-bold mb-0"
        style={{ color: "var(--airmail-ink)", fontSize: "1.1rem" }}
      >
        Trip Driver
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

function getStatusMeta(status) {
  const normalized = String(status || "preparing").toLowerCase();

  const map = {
    preparing: {
      label: "Menunggu Pickup",
      variant: "pending",
      icon: Clock3,
      description: "Trip dibuat dan menunggu box dipickup driver.",
    },
    departed: {
      label: "Dalam Perjalanan",
      variant: "transit",
      icon: Truck,
      description: "Driver sedang membawa box menuju lokasi tujuan.",
    },
    arrived: {
      label: "Sudah Sampai",
      variant: "transit",
      icon: MapPin,
      description: "Driver sudah sampai di lokasi tujuan.",
    },
    completed: {
      label: "Selesai",
      variant: "done",
      icon: CheckCircle2,
      description: "Trip sudah selesai diproses.",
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

function getShipmentStatusMeta(status) {
  const normalized = String(status || "pending").toLowerCase();

  const map = {
    pending: { label: "Pending", variant: "pending" },
    at_origin: { label: "Di Asal", variant: "pending" },
    boxed: { label: "Dalam Box", variant: "transit" },
    ready_for_pickup: { label: "Siap Pickup", variant: "transit" },
    picked_up: { label: "Dipickup", variant: "transit" },
    in_transit: { label: "Perjalanan", variant: "transit" },
    at_location: { label: "Di Lokasi", variant: "transit" },
    delivered: { label: "Terkirim", variant: "done" },
    confirmed: { label: "Dikonfirmasi", variant: "done" },
    completed: { label: "Selesai", variant: "done" },
    cancelled: { label: "Batal", variant: "urgent" },
  };

  return map[normalized] || { label: normalized.replaceAll("_", " "), variant: "pending" };
}

function resolveDetailResponse(response) {
  const payload = response?.data?.data ?? response?.data ?? response;
  if (payload?.id) return payload;
  return null;
}

function resolveShipmentsResponse(response) {
  const payload = response?.data?.data ?? response?.data ?? response;
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.shipments)) return payload.shipments;
  if (Array.isArray(payload?.rows)) return payload.rows;
  if (Array.isArray(payload?.boxShipments)) {
    return payload.boxShipments.map((item) => item.shipment || item).filter(Boolean);
  }
  return [];
}

function getLocationName(location) {
  if (typeof location === "string") return safeText(location);
  return safeText(location?.name || location?.code);
}

function getLocationSubtitle(location) {
  const codeAndType = [location?.code, location?.type].filter(Boolean).join(" · ");
  return codeAndType || location?.address || "Tidak ada detail lokasi";
}

function getShipmentCount(trip, shipments) {
  if (Array.isArray(shipments) && shipments.length > 0) return shipments.length;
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

function InfoRow({ icon: Icon, label, value }) {
  return (
    <div className="tracking-row d-flex align-items-start gap-3">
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
        <Icon size={16} />
      </div>

      <div style={{ minWidth: 0 }}>
        <div className="tracking-code mb-1">{label}</div>
        <div
          className="body-font"
          style={{ color: "var(--airmail-ink)", fontSize: "0.84rem", wordBreak: "break-word" }}
        >
          {safeText(value)}
        </div>
      </div>
    </div>
  );
}

function RoutePoint({ title, location, icon: Icon = MapPin }) {
  return (
    <div
      style={{
        border: "1px solid var(--airmail-pale)",
        borderRadius: 8,
        padding: "0.9rem",
        backgroundColor: "rgba(234, 241, 251, 0.35)",
        height: "100%",
      }}
    >
      <div className="d-flex align-items-center gap-2 mb-2">
        <Icon size={15} color="var(--airmail-ink)" />
        <span className="tracking-code">{title}</span>
      </div>

      <h3
        className="header-font fw-bold mb-1"
        style={{ color: "var(--airmail-ink)", fontSize: "0.95rem" }}
      >
        {getLocationName(location)}
      </h3>

      <p
        className="body-font mb-0"
        style={{ color: "var(--airmail-ink)", opacity: 0.58, fontSize: "0.76rem" }}
      >
        {getLocationSubtitle(location)}
      </p>
    </div>
  );
}

function TimelineItem({ icon: Icon, title, description, time, active, danger, isLast }) {
  return (
    <div className="d-flex gap-3">
      <div className="d-flex flex-column align-items-center flex-shrink-0" style={{ width: 30 }}>
        <div
          className="d-flex align-items-center justify-content-center"
          style={{
            width: 30,
            height: 30,
            borderRadius: "50%",
            backgroundColor: danger
              ? "rgba(200, 72, 42, 0.12)"
              : active
                ? "var(--airmail-mid)"
                : "#fff",
            color: danger ? "#c8482a" : active ? "var(--airmail-white)" : "var(--airmail-ink)",
            border: active || danger ? "none" : "1px solid var(--airmail-pale)",
            opacity: active || danger ? 1 : 0.55,
          }}
        >
          <Icon size={15} />
        </div>

        {!isLast && (
          <div
            style={{
              width: 2,
              flex: 1,
              minHeight: 48,
              backgroundColor: active ? "var(--airmail-mid)" : "var(--airmail-pale)",
              opacity: active ? 0.65 : 1,
              marginTop: 6,
            }}
          />
        )}
      </div>

      <div className="pb-3" style={{ minWidth: 0 }}>
        <div
          className="body-font fw-semibold mb-1"
          style={{ color: danger ? "#c8482a" : "var(--airmail-ink)", fontSize: "0.84rem" }}
        >
          {title}
        </div>
        <div
          className="body-font"
          style={{ color: "var(--airmail-ink)", opacity: 0.62, fontSize: "0.76rem" }}
        >
          {description}
        </div>
        <div className="tracking-code mt-1">{formatDate(time)}</div>
      </div>
    </div>
  );
}

function ShipmentRow({ shipment, onClick }) {
  const meta = getShipmentStatusMeta(shipment.status);

  return (
    <button
      type="button"
      onClick={onClick}
      className="tracking-row w-100 text-start border-0 d-flex align-items-start justify-content-between gap-3"
      style={{ backgroundColor: "#fff", borderRadius: 8 }}
    >
      <div style={{ minWidth: 0 }}>
        <div className="tracking-code mb-1">{safeText(shipment.code)}</div>
        <div
          className="body-font fw-semibold mb-1"
          style={{ color: "var(--airmail-ink)", fontSize: "0.86rem" }}
        >
          {safeText(shipment.sender_name)} → {safeText(shipment.recipient_name)}
        </div>
        <div
          className="body-font d-flex align-items-center gap-1"
          style={{ color: "var(--airmail-ink)", opacity: 0.62, fontSize: "0.78rem" }}
        >
          <MapPin size={14} />
          {getLocationName(shipment.destinationLocation || shipment.destination_location)}
        </div>
      </div>

      <span className={`status-stamp status-stamp--${meta.variant}`}>{meta.label}</span>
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
          Memuat detail trip...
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
          Gagal memuat detail trip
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

function EmptyState() {
  return (
    <SoftCard>
      <div className="text-center py-5">
        <Route size={36} color="var(--airmail-ink)" style={{ opacity: 0.45 }} />
        <h2
          className="header-font fw-bold mt-3 mb-1"
          style={{ color: "var(--airmail-ink)", fontSize: "1rem" }}
        >
          Detail trip tidak ditemukan
        </h2>
        <p
          className="body-font mb-0"
          style={{ color: "var(--airmail-ink)", opacity: 0.62, fontSize: "0.84rem" }}
        >
          Data trip kosong atau sudah tidak tersedia.
        </p>
      </div>
    </SoftCard>
  );
}

export default function DetailDriverTripPage() {
  const navigate = useNavigate();
  const { id } = useParams();

  const [trip, setTrip] = useState(null);
  const [shipments, setShipments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isFetching, setIsFetching] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const fetchDetail = useCallback(async () => {
    if (!id) return;

    setErrorMessage("");
    setIsFetching(true);

    try {
      const [detailResponse, shipmentsResponse] = await Promise.all([
        axiosInstance.get(`/driver-trips/${id}`),
        axiosInstance.get(`/driver-trips/${id}/shipments`).catch((error) => {
          if (error?.response?.status === 404) return null;
          throw error;
        }),
      ]);

      const detail = resolveDetailResponse(detailResponse);
      setTrip(detail);
      setShipments(shipmentsResponse ? resolveShipmentsResponse(shipmentsResponse) : []);
    } catch (error) {
      setTrip(null);
      setShipments([]);
      setErrorMessage(
        error?.response?.data?.message || error?.message || "Gagal memuat detail trip.",
      );
    } finally {
      setIsLoading(false);
      setIsFetching(false);
    }
  }, [id]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchDetail();
  }, [fetchDetail]);

  const statusMeta = getStatusMeta(trip?.status);
  const StatusIcon = statusMeta.icon;
  const shipmentCount = getShipmentCount(trip, shipments);

  const timeline = useMemo(() => {
    if (!trip) return [];

    const steps = [
      {
        key: "created",
        icon: Route,
        title: "Trip Dibuat",
        description: "Trip driver dibuat oleh sistem/PIC.",
        time: trip.created_at,
        active: Boolean(trip.created_at),
      },
      {
        key: "departed",
        icon: Truck,
        title: "Driver Pickup / Berangkat",
        description: `Box ${safeText(trip.box?.code, "-")} mulai dibawa driver.`,
        time: trip.departed_at,
        active: Boolean(trip.departed_at),
      },
      {
        key: "arrived",
        icon: MapPin,
        title: "Driver Sampai Lokasi",
        description: `Driver sampai di ${getLocationName(trip.toLocation)}.`,
        time: trip.arrived_at,
        active: Boolean(trip.arrived_at),
      },
      {
        key: "completed",
        icon: CheckCircle2,
        title: "Trip Selesai",
        description: "Semua proses delivery/unload sudah diselesaikan.",
        time: trip.completed_at,
        active: Boolean(trip.completed_at),
      },
    ];

    if (trip.status === "cancelled") {
      steps.push({
        key: "cancelled",
        icon: XCircle,
        title: "Trip Dibatalkan",
        description: trip.notes || "Trip dibatalkan.",
        time: trip.updated_at || trip.created_at,
        active: true,
        danger: true,
      });
    }

    return steps;
  }, [trip]);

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
              <button
                type="button"
                onClick={() => navigate(-1)}
                className="btn d-inline-flex align-items-center gap-2 fw-semibold mb-2"
                style={{
                  border: "1px solid var(--airmail-pale)",
                  color: "var(--airmail-ink)",
                  borderRadius: 6,
                  minHeight: 38,
                  fontSize: "0.8rem",
                }}
              >
                <ArrowLeft size={15} />
                Kembali
              </button>

              <p
                className="body-font mb-1"
                style={{ color: "var(--airmail-ink)", opacity: 0.65, fontSize: "0.8rem" }}
              >
                Detail trip / {id} {isFetching && !isLoading ? "· memperbarui..." : ""}
              </p>

              <div className="d-flex align-items-center gap-2 flex-wrap">
                <h1
                  className="header-font fw-bold mb-0"
                  style={{ color: "var(--airmail-ink)", fontSize: "1.35rem" }}
                >
                  {safeText(trip?.code, "Detail Trip")}
                </h1>

                {trip && (
                  <span className={`status-stamp status-stamp--${statusMeta.variant}`}>
                    {statusMeta.label}
                  </span>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={fetchDetail}
              disabled={isFetching}
              className="btn d-none d-md-flex align-items-center justify-content-center gap-2 fw-semibold"
              style={{
                border: "1px solid var(--airmail-pale)",
                color: "var(--airmail-ink)",
                borderRadius: 6,
                padding: "0.7rem 1.15rem",
                fontSize: "0.86rem",
                opacity: isFetching ? 0.6 : 1,
              }}
            >
              <Clock3 size={16} />
              Refresh
            </button>
          </div>

          {isLoading && <LoadingState />}
          {!isLoading && errorMessage && (
            <ErrorState message={errorMessage} onRetry={fetchDetail} />
          )}
          {!isLoading && !errorMessage && !trip && <EmptyState />}

          {!isLoading && !errorMessage && trip && (
            <>
              <SoftCard className="mb-4">
                <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3">
                  <div className="d-flex align-items-start gap-3">
                    <div
                      className="d-flex align-items-center justify-content-center flex-shrink-0"
                      style={{
                        width: 44,
                        height: 44,
                        borderRadius: 8,
                        backgroundColor:
                          trip.status === "cancelled"
                            ? "rgba(200, 72, 42, 0.08)"
                            : "var(--airmail-pale)",
                        color: trip.status === "cancelled" ? "#c8482a" : "var(--airmail-ink)",
                      }}
                    >
                      <StatusIcon size={21} />
                    </div>

                    <div>
                      <div className="tracking-code mb-1">STATUS TRIP</div>
                      <h2
                        className="header-font fw-bold mb-1"
                        style={{ color: "var(--airmail-ink)", fontSize: "1.05rem" }}
                      >
                        {statusMeta.label}
                      </h2>
                      <p
                        className="body-font mb-0"
                        style={{ color: "var(--airmail-ink)", opacity: 0.62, fontSize: "0.8rem" }}
                      >
                        {statusMeta.description}
                      </p>
                    </div>
                  </div>

                  <div
                    className="tracking-code align-self-start align-self-md-center"
                    style={{
                      backgroundColor: "var(--airmail-pale)",
                      borderRadius: 999,
                      padding: "0.42rem 0.7rem",
                      color: "var(--airmail-mid)",
                    }}
                  >
                    {shipmentCount} SHIPMENT
                  </div>
                </div>
              </SoftCard>

              <div className="row g-4">
                <div className="col-12 col-lg-8">
                  <div className="d-flex flex-column gap-3">
                    <SoftCard>
                      <SectionTitle
                        icon={Route}
                        title="Rute Trip"
                        description="Lokasi asal, tujuan, dan box yang dibawa driver."
                      />

                      <div className="row g-3 align-items-stretch">
                        <div className="col-12 col-md-5">
                          <RoutePoint title="ASAL" location={trip.fromLocation} />
                        </div>
                        <div className="col-12 col-md-2 d-flex align-items-center justify-content-center">
                          <ArrowRight
                            size={22}
                            color="var(--airmail-ink)"
                            style={{ opacity: 0.45 }}
                          />
                        </div>
                        <div className="col-12 col-md-5">
                          <RoutePoint title="TUJUAN" location={trip.toLocation} />
                        </div>
                      </div>
                    </SoftCard>

                    <SoftCard>
                      <SectionTitle
                        icon={Box}
                        title="Informasi Box"
                        description="Box yang dibawa dalam trip ini."
                      />

                      <div className="row g-2">
                        <div className="col-12 col-md-6">
                          <InfoRow icon={Box} label="KODE BOX" value={trip.box?.code} />
                        </div>
                        <div className="col-12 col-md-6">
                          <InfoRow
                            icon={PackageCheck}
                            label="STATUS BOX"
                            value={trip.box?.status}
                          />
                        </div>
                        <div className="col-12 col-md-6">
                          <InfoRow
                            icon={CalendarDays}
                            label="TANGGAL BOX"
                            value={trip.box?.box_date}
                          />
                        </div>
                        <div className="col-12 col-md-6">
                          <InfoRow
                            icon={Package}
                            label="TOTAL SHIPMENT"
                            value={`${shipmentCount} shipment`}
                          />
                        </div>
                      </div>
                    </SoftCard>

                    <SoftCard>
                      <SectionTitle
                        icon={Package}
                        title="Daftar Shipment"
                        description="Shipment yang terkait dengan trip driver ini."
                      />

                      <div className="d-flex flex-column gap-2">
                        {shipments.length === 0 && (
                          <p
                            className="body-font mb-0 text-center py-3"
                            style={{
                              color: "var(--airmail-ink)",
                              opacity: 0.55,
                              fontSize: "0.84rem",
                            }}
                          >
                            Belum ada shipment yang bisa ditampilkan.
                          </p>
                        )}

                        {shipments.map((shipment, index) => (
                          <ShipmentRow
                            key={shipment.id || index}
                            shipment={shipment}
                            onClick={() =>
                              shipment?.id && navigate(`/driver/shipments/${shipment.id}`)
                            }
                          />
                        ))}
                      </div>
                    </SoftCard>

                    <SoftCard>
                      <SectionTitle
                        icon={Clock3}
                        title="Timeline Trip"
                        description="Urutan waktu operasional trip."
                      />

                      <div className="mt-3">
                        {timeline.map((item, index) => (
                          <TimelineItem
                            key={item.key}
                            icon={item.icon}
                            title={item.title}
                            description={item.description}
                            time={item.time}
                            active={item.active}
                            danger={item.danger}
                            isLast={index === timeline.length - 1}
                          />
                        ))}
                      </div>
                    </SoftCard>
                  </div>
                </div>

                <div className="col-12 col-lg-4">
                  <div className="position-sticky" style={{ top: 24 }}>
                    <SoftCard>
                      <div
                        className="airmail-stripe mb-3"
                        style={{ height: 6, borderRadius: 999 }}
                      />
                      <SectionTitle
                        icon={Truck}
                        title="Ringkasan Trip"
                        description="Data utama dari perjalanan driver."
                      />

                      <div className="d-flex flex-column gap-2">
                        <InfoRow icon={Route} label="KODE TRIP" value={trip.code} />
                        <InfoRow icon={UserRound} label="DRIVER" value={trip.driver?.name} />
                        <InfoRow icon={Box} label="BOX" value={trip.box?.code} />
                        <InfoRow
                          icon={MapPin}
                          label="ASAL"
                          value={getLocationName(trip.fromLocation)}
                        />
                        <InfoRow
                          icon={MapPin}
                          label="TUJUAN"
                          value={getLocationName(trip.toLocation)}
                        />
                        <InfoRow icon={Truck} label="STATUS" value={statusMeta.label} />
                      </div>
                    </SoftCard>

                    <SoftCard className="mt-3">
                      <SectionTitle
                        icon={CalendarDays}
                        title="Waktu Operasional"
                        description="Timestamp perjalanan driver."
                      />

                      <div className="d-flex flex-column gap-2">
                        <InfoRow
                          icon={CalendarDays}
                          label="DIBUAT"
                          value={formatDate(trip.created_at)}
                        />
                        <InfoRow
                          icon={Truck}
                          label="BERANGKAT"
                          value={formatDate(trip.departed_at)}
                        />
                        <InfoRow icon={MapPin} label="SAMPAI" value={formatDate(trip.arrived_at)} />
                        <InfoRow
                          icon={CheckCircle2}
                          label="SELESAI"
                          value={formatDate(trip.completed_at)}
                        />
                      </div>
                    </SoftCard>

                    <SoftCard
                      className="mt-3"
                      style={{ backgroundColor: "rgba(234, 241, 251, 0.45)" }}
                    >
                      <div className="d-flex align-items-center gap-2 mb-2">
                        <FileText size={16} color="var(--airmail-ink)" />
                        <div className="tracking-code">CATATAN</div>
                      </div>
                      <p
                        className="body-font mb-0"
                        style={{
                          color: "var(--airmail-ink)",
                          opacity: 0.68,
                          fontSize: "0.8rem",
                          lineHeight: 1.55,
                        }}
                      >
                        {trip.notes || "Tidak ada catatan untuk trip ini."}
                      </p>
                    </SoftCard>

                    {trip.box?.id && (
                      <button
                        type="button"
                        onClick={() => navigate(`/driver/box/${trip.box.id}`)}
                        className="btn d-flex align-items-center justify-content-center gap-2 w-100 fw-semibold mt-3"
                        style={{
                          backgroundColor: "var(--airmail-mid)",
                          color: "var(--airmail-white)",
                          borderRadius: 6,
                          border: "none",
                          minHeight: 46,
                          fontSize: "0.86rem",
                        }}
                      >
                        <Box size={16} />
                        Lihat Detail Box
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </MainLayout>
  );
}
