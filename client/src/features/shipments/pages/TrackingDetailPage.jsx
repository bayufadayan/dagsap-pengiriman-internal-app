import { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Box,
  CheckCircle2,
  Clock3,
  Loader2,
  LockKeyhole,
  MapPin,
  MessageSquareWarning,
  Package,
  PackageCheck,
  RefreshCcw,
  RotateCcw,
  Send,
  Truck,
  UserRound,
  XCircle,
} from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";

import MainLayout from "@/layouts/MainLayout";
import Greeting from "@/features/dashboard/components/Greeting";
import { NAV_ITEMS_USER } from "@/lib/constants/navUser";
import axiosInstance from "@/lib/api/axiosInstance";

function getStatusMeta(status) {
  const normalizedStatus = String(status || "pending").toLowerCase();

  const map = {
    pending: {
      label: "Menunggu Diproses",
      variant: "pending",
      icon: Clock3,
      description: "Shipment sudah dibuat dan menunggu proses berikutnya.",
    },
    at_origin: {
      label: "Di Lokasi Asal",
      variant: "pending",
      icon: MapPin,
      description: "Shipment masih berada di lokasi asal.",
    },
    boxed: {
      label: "Proses Packing",
      variant: "transit",
      icon: Box,
      description: "Shipment sudah dimasukkan ke dalam box.",
    },
    ready_for_pickup: {
      label: "Siap Pickup",
      variant: "transit",
      icon: PackageCheck,
      description: "Shipment sudah siap dijemput driver.",
    },
    picked_up: {
      label: "Dipickup",
      variant: "transit",
      icon: Truck,
      description: "Shipment sudah dijemput driver.",
    },
    in_transit: {
      label: "Dalam Perjalanan",
      variant: "transit",
      icon: Send,
      description: "Shipment sedang dalam perjalanan.",
    },
    at_location: {
      label: "Tiba di Lokasi",
      variant: "transit",
      icon: MapPin,
      description: "Shipment sudah tiba di salah satu lokasi.",
    },
    delivered: {
      label: "Terkirim",
      variant: "done",
      icon: CheckCircle2,
      description: "Shipment sudah diserahkan ke penerima.",
    },
    confirmed: {
      label: "Dikonfirmasi",
      variant: "done",
      icon: CheckCircle2,
      description: "Shipment sudah dikonfirmasi diterima.",
    },
    completed: {
      label: "Selesai",
      variant: "done",
      icon: CheckCircle2,
      description: "Shipment sudah selesai diproses.",
    },
    return_requested: {
      label: "Retur Diminta",
      variant: "urgent",
      icon: RotateCcw,
      description: "Shipment menunggu proses pengiriman balik.",
    },
    returning: {
      label: "Retur Berjalan",
      variant: "transit",
      icon: RotateCcw,
      description: "Shipment sedang dikirim kembali.",
    },
    cancelled: {
      label: "Dibatalkan",
      variant: "urgent",
      icon: XCircle,
      description: "Shipment sudah dibatalkan dan tidak dilanjutkan.",
    },
  };

  return (
    map[normalizedStatus] || {
      label: normalizedStatus.replaceAll("_", " ") || "Tidak Diketahui",
      variant: "pending",
      icon: Clock3,
      description: "Status shipment belum dikenali oleh tampilan.",
    }
  );
}

function getEventMeta(eventType) {
  const normalizedEvent = String(eventType || "created").toLowerCase();

  const map = {
    created: {
      label: "Shipment Dibuat",
      icon: Package,
      variant: "pending",
    },
    scanned_by_origin_pic: {
      label: "Scan PIC Asal",
      icon: PackageCheck,
      variant: "pending",
    },
    added_to_box: {
      label: "Proses Packing",
      icon: Box,
      variant: "transit",
    },
    re_added_to_box: {
      label: "Masuk Ulang Box",
      icon: Box,
      variant: "transit",
    },
    box_locked: {
      label: "Menunggu Pengiriman",
      icon: LockKeyhole,
      variant: "transit",
    },
    pickup_scanned_by_driver: {
      label: "Pickup Driver",
      icon: Truck,
      variant: "transit",
    },
    driver_destination_set: {
      label: "Tujuan Driver Diset",
      icon: MapPin,
      variant: "transit",
    },
    departed: {
      label: "Dalam pengiriman driver",
      icon: Truck,
      variant: "transit",
    },
    arrived_at_location: {
      label: "Tiba di Lokasi",
      icon: MapPin,
      variant: "transit",
    },
    scanned_by_pic_at_location: {
      label: "Scan PIC Lokasi",
      icon: PackageCheck,
      variant: "done",
    },
    sorted_at_location: {
      label: "Disortir di Lokasi",
      icon: PackageCheck,
      variant: "done",
    },
    forwarded_to_next_box: {
      label: "Diteruskan ke Box Berikutnya",
      icon: Box,
      variant: "transit",
    },
    arrived_at_destination: {
      label: "Tiba di Tujuan",
      icon: MapPin,
      variant: "done",
    },
    handed_to_recipient: {
      label: "Diserahkan ke Penerima",
      icon: UserRound,
      variant: "done",
    },
    confirmed_by_recipient: {
      label: "Dikonfirmasi Penerima",
      icon: CheckCircle2,
      variant: "done",
    },
    return_requested: {
      label: "Retur Diminta",
      icon: RotateCcw,
      variant: "urgent",
    },
    return_shipment_created: {
      label: "Shipment Retur Dibuat",
      icon: RotateCcw,
      variant: "transit",
    },
    complaint_created: {
      label: "Komplain Dibuat",
      icon: MessageSquareWarning,
      variant: "urgent",
    },
    status_changed: {
      label: "Status Berubah",
      icon: RefreshCcw,
      variant: "pending",
    },
    cancelled: {
      label: "Shipment Dibatalkan",
      icon: XCircle,
      variant: "urgent",
    },
  };

  return (
    map[normalizedEvent] || {
      label: normalizedEvent.replaceAll("_", " "),
      icon: Clock3,
      variant: "pending",
    }
  );
}

// [BARU] Menghasilkan label seperti "Tiba di Sentul (Transit)" atau
// "Tiba di Sentul (Sampai Tujuan)" khusus untuk event kedatangan di lokasi.
function getArrivalLocationLabel(log, shipment) {
  const eventType = String(log?.event_type || "").toLowerCase();

  if (!["arrived_at_location", "arrived_at_destination"].includes(eventType)) {
    return null;
  }

  const locationName = log?.location?.name;
  if (!locationName) return null;

  const destinationId = shipment?.destination_location_id || shipment?.destinationLocation?.id || null;

  let isFinalDestination;

  if (typeof log?.metadata?.is_final_destination === "boolean") {
    isFinalDestination = log.metadata.is_final_destination;
  } else if (log?.location?.id && destinationId) {
    isFinalDestination = log.location.id === destinationId;
  } else {
    isFinalDestination = eventType === "arrived_at_destination";
  }

  return `Tiba di ${locationName} (${isFinalDestination ? "Sampai Tujuan" : "Transit"})`;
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

function safeText(value, fallback = "-") {
  if (value === null || value === undefined || value === "") return fallback;
  return value;
}

function getReadableRole(role) {
  const map = {
    user: "User",
    pic: "PIC",
    driver: "Driver",
    super_admin: "Admin",
  };

  return map[role] || role || "-";
}

function unwrapResponse(response) {
  return response?.data?.data || response?.data || null;
}

function getTimelineFromResponse(trackingResponse, detail) {
  if (Array.isArray(trackingResponse?.timeline)) return trackingResponse.timeline;
  if (Array.isArray(trackingResponse?.data?.timeline)) return trackingResponse.data.timeline;
  if (Array.isArray(detail?.trackingLogs)) return detail.trackingLogs;
  return [];
}

function getLatestValue(timeline, key) {
  for (let index = timeline.length - 1; index >= 0; index -= 1) {
    if (timeline[index]?.[key]) return timeline[index][key];
  }

  return null;
}

function getLastDoneIndex(steps) {
  for (let index = steps.length - 1; index >= 0; index -= 1) {
    if (steps[index].isDone) return index;
  }

  return -1;
}

function locationTitle(location) {
  return location?.name || location || "-";
}

function locationSubtitle(location) {
  return [location?.code, location?.type].filter(Boolean).join(" · ") || location?.address || "-";
}

function SoftCard({ children, className = "", style }) {
  return (
    <div
      className={`kpi-card ${className} bg-white`}
      style={{
        padding: "1.15rem",
        borderRadius: 8,
        border: "1px solid #c3c6d6",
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
          <Icon size={17} strokeWidth={2.1} />
        </div>

        <div>
          <h2 className="header-font fw-bold mb-1" style={{ color: "var(--airmail-ink)", fontSize: "1.02rem" }}>
            {title}
          </h2>

          {description && (
            <p className="body-font mb-0" style={{ color: "var(--airmail-ink)", opacity: 0.62, fontSize: "0.8rem" }}>
              {description}
            </p>
          )}
        </div>
      </div>

      {action}
    </div>
  );
}

function InfoRow({ label, value }) {
  return (
    <div className="tracking-row">
      <div className="tracking-code mb-1">{label}</div>
      <div className="body-font" style={{ color: "var(--airmail-ink)", fontSize: "0.84rem" }}>
        {safeText(value)}
      </div>
    </div>
  );
}

function MiniInfo({ label, value }) {
  return (
    <div
      style={{
        border: "1px solid var(--airmail-pale)",
        borderRadius: 8,
        padding: "0.75rem",
        backgroundColor: "#fff",
        height: "100%",
      }}
    >
      <div className="tracking-code mb-1">{label}</div>
      <div className="body-font fw-semibold" style={{ color: "var(--airmail-ink)", fontSize: "0.8rem" }}>
        {safeText(value)}
      </div>
    </div>
  );
}

function PersonCard({ label, name, phone, location }) {
  return (
    <div
      style={{
        border: "1px solid var(--airmail-pale)",
        borderRadius: 8,
        padding: "0.9rem",
        backgroundColor: "#fff",
        height: "100%",
      }}
    >
      <div className="tracking-code mb-2">{label}</div>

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
          <UserRound size={16} />
        </div>

        <div style={{ minWidth: 0 }}>
          <div
            className="body-font fw-semibold text-truncate"
            style={{ color: "var(--airmail-ink)", fontSize: "0.9rem" }}
          >
            {safeText(name)}
          </div>

          <div
            className="body-font text-truncate"
            style={{ color: "var(--airmail-ink)", opacity: 0.6, fontSize: "0.78rem" }}
          >
            {safeText(phone, "No. HP tidak tersedia")}
          </div>

          <div
            className="body-font text-truncate mt-1"
            style={{ color: "var(--airmail-ink)", opacity: 0.58, fontSize: "0.76rem" }}
          >
            {safeText(locationTitle(location))}
          </div>
        </div>
      </div>
    </div>
  );
}

function LoadingState() {
  return (
    <SoftCard>
      <div className="d-flex align-items-center justify-content-center gap-2 py-5">
        <Loader2 size={18} className="spin" color="var(--airmail-ink)" />
        <span className="body-font" style={{ color: "var(--airmail-ink)", opacity: 0.68, fontSize: "0.86rem" }}>
          Memuat detail tracking...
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

        <h2 className="header-font fw-bold mb-1" style={{ color: "var(--airmail-ink)", fontSize: "1rem" }}>
          Gagal memuat tracking
        </h2>

        <p className="body-font mb-3" style={{ color: "var(--airmail-ink)", opacity: 0.62, fontSize: "0.84rem" }}>
          {message || "Silakan coba muat ulang halaman."}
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
        <Package size={30} color="var(--airmail-ink)" className="mb-2" />

        <h2 className="header-font fw-bold mb-1" style={{ color: "var(--airmail-ink)", fontSize: "1rem" }}>
          Tracking tidak ditemukan
        </h2>

        <p className="body-font mb-0" style={{ color: "var(--airmail-ink)", opacity: 0.62, fontSize: "0.84rem" }}>
          Data tracking kosong atau shipment sudah tidak tersedia.
        </p>
      </div>
    </SoftCard>
  );
}

function TimelineEvent({ item, isLast, shipment }) {
  const eventMeta = getEventMeta(item.event_type);
  const statusMeta = getStatusMeta(item.shipment_status);
  const Icon = eventMeta.icon;

  // [BARU] Override label default dengan label lokasi (Transit/Sampai Tujuan) jika relevan
  const arrivalLabel = getArrivalLocationLabel(item, shipment);
  const displayLabel = arrivalLabel || eventMeta.label;

  return (
    <div className="d-flex gap-3">
      <div className="d-flex flex-column align-items-center flex-shrink-0" style={{ width: 30 }}>
        <div
          className="d-flex align-items-center justify-content-center"
          style={{
            width: 30,
            height: 30,
            borderRadius: "50%",
            backgroundColor: eventMeta.variant === "urgent" ? "rgba(200, 72, 42, 0.12)" : "var(--airmail-pale)",
            color: eventMeta.variant === "urgent" ? "#c8482a" : "var(--airmail-mid)",
            border: "1px solid var(--airmail-pale)",
          }}
        >
          <Icon size={15} />
        </div>

        {!isLast && (
          <div
            style={{
              width: 2,
              flex: 1,
              minHeight: 82,
              backgroundColor: "var(--airmail-pale)",
              marginTop: 7,
            }}
          />
        )}
      </div>

      <div className="flex-grow-1 pb-4" style={{ minWidth: 0 }}>
        <div
          className="tracking-row"
          style={{
            borderRadius: 8,
            padding: "0.95rem",
            backgroundColor: eventMeta.variant === "urgent" ? "rgba(200, 72, 42, 0.04)" : "#fff",
          }}
        >
          <div className="d-flex align-items-start justify-content-between gap-3 mb-2">
            <div style={{ minWidth: 0 }}>
              <div className="tracking-code mb-1">{displayLabel}</div>

              <h3 className="header-font fw-bold mb-1" style={{ color: "var(--airmail-ink)", fontSize: "0.95rem" }}>
                {safeText(item.notes, "Tidak ada catatan tracking")}
              </h3>

              <div className="body-font" style={{ color: "var(--airmail-ink)", opacity: 0.58, fontSize: "0.76rem" }}>
                {formatDate(item.created_at)}
              </div>
            </div>

            <span className={`status-stamp status-stamp--${statusMeta.variant} flex-shrink-0`}>{statusMeta.label}</span>
          </div>

          <div className="row g-2 mt-2">
            <div className="col-12 col-md-6">
              <MiniInfo label="LOKASI" value={item.location?.name} />
            </div>

            <div className="col-12 col-md-6 d-none">
              <MiniInfo
                label="AKTOR"
                value={
                  item.actor?.name
                    ? `${item.actor.name} · ${getReadableRole(item.actor.role)}`
                    : "Sistem / tidak tercatat"
                }
              />
            </div>

            {/* {item.actor?.position && (
              <div className="col-12 col-md-6">
                <MiniInfo label="POSISI AKTOR" value={item.actor.position} />
              </div>
            )} */}

            {item.box?.code && (
              <div className="col-12 col-md-6">
                <MiniInfo label="BOX" value={`${item.box.code} · ${item.box.status || "-"}`} />
              </div>
            )}

            {item.driverTrip?.code && (
              <div className="col-12 col-md-6">
                <MiniInfo label="TRIP" value={`${item.driverTrip.code} · ${item.driverTrip.status || "-"}`} />
              </div>
            )}

            {item.fromLocation?.name && item.toLocation?.name && (
              <div className="col-12">
                <MiniInfo label="RUTE EVENT" value={`${item.fromLocation.name} → ${item.toLocation.name}`} />
              </div>
            )}

            {item.metadata?.reason && (
              <div className="col-12">
                <MiniInfo label="ALASAN" value={item.metadata.reason} />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function TrackingStep({ icon: Icon, title, description, isDone, isActive, isCancelled, isLast }) {
  return (
    <div className="d-flex gap-3">
      <div className="d-flex flex-column align-items-center flex-shrink-0" style={{ width: 26 }}>
        <div
          className="d-flex align-items-center justify-content-center"
          style={{
            width: 26,
            height: 26,
            borderRadius: "50%",
            backgroundColor: isCancelled
              ? "rgba(200, 72, 42, 0.12)"
              : isDone || isActive
                ? "var(--airmail-mid)"
                : "#fff",
            color: isCancelled ? "#c8482a" : isDone || isActive ? "var(--airmail-white)" : "var(--airmail-ink)",
            border: isDone || isActive || isCancelled ? "none" : "1px solid var(--airmail-pale)",
            opacity: isDone || isActive || isCancelled ? 1 : 0.5,
          }}
        >
          <Icon size={13} />
        </div>

        {!isLast && (
          <div
            style={{
              width: 2,
              flex: 1,
              minHeight: 44,
              backgroundColor: isDone || isActive ? "var(--airmail-mid)" : "var(--airmail-pale)",
              opacity: isDone || isActive ? 0.7 : 1,
              marginTop: 5,
            }}
          />
        )}
      </div>

      <div className="pb-3">
        <div
          className="body-font fw-semibold mb-1"
          style={{
            color: isCancelled ? "#c8482a" : "var(--airmail-ink)",
            fontSize: "0.84rem",
            opacity: isDone || isActive || isCancelled ? 1 : 0.5,
          }}
        >
          {title}
        </div>

        <div
          className="body-font"
          style={{
            color: "var(--airmail-ink)",
            fontSize: "0.76rem",
            opacity: isDone || isActive || isCancelled ? 0.62 : 0.42,
          }}
        >
          {description}
        </div>
      </div>
    </div>
  );
}

export default function TrackingDetailPage() {
  const navigate = useNavigate();
  const { id } = useParams();

  const [shipment, setShipment] = useState(null);
  const [timeline, setTimeline] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  async function fetchTrackingDetail() {
    if (!id) return;

    setIsLoading(true);
    setErrorMessage("");

    try {
      const [detailResponse, trackingResponse] = await Promise.all([
        axiosInstance.get(`/shipments/${id}/detail`),
        axiosInstance.get(`/shipments/${id}/tracking`),
      ]);

      const detailData = unwrapResponse(detailResponse);
      const trackingData = unwrapResponse(trackingResponse);
      const trackingTimeline = getTimelineFromResponse(trackingData, detailData);

      setShipment(detailData || trackingData?.shipment || null);
      setTimeline(Array.isArray(trackingTimeline) ? trackingTimeline : []);
    } catch (error) {
      setErrorMessage(error?.response?.data?.message || error?.message || "Gagal memuat detail tracking.");
      setShipment(null);
      setTimeline([]);
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchTrackingDetail();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const statusMeta = getStatusMeta(shipment?.status);
  const StatusIcon = statusMeta.icon;

  const firstTimeline = timeline[0] || null;
  const lastTimeline = timeline[timeline.length - 1] || null;
  const latestBox = getLatestValue(timeline, "box");
  const latestTrip = getLatestValue(timeline, "driverTrip");

  const progressSteps = useMemo(() => {
    const hasCreated = timeline.some((item) => item.event_type === "created");
    const hasBoxed = timeline.some((item) =>
      ["added_to_box", "re_added_to_box", "box_locked"].includes(item.event_type),
    );
    const hasDeparted = timeline.some((item) => ["pickup_scanned_by_driver", "departed"].includes(item.event_type));
    const hasArrived = timeline.some((item) =>
      [
        "arrived_at_location",
        "arrived_at_destination",
        "scanned_by_pic_at_location",
        "handed_to_recipient",
        "confirmed_by_recipient",
      ].includes(item.event_type),
    );
    const hasCompleted = ["delivered", "confirmed", "completed"].includes(shipment?.status);
    const hasCancelled = shipment?.status === "cancelled" || timeline.some((item) => item.event_type === "cancelled");

    if (hasCancelled) {
      return [
        {
          key: "created",
          title: "Shipment Dibuat",
          description: "Request shipment sudah dicatat oleh sistem.",
          icon: Package,
          isDone: hasCreated,
        },
        {
          key: "boxed",
          title: "Proses Packing",
          description: "Shipment sudah masuk proses box atau sortir.",
          icon: Box,
          isDone: hasBoxed,
        },
        {
          key: "departed",
          title: "Dalam pengiriman driver",
          description: "Shipment mulai dibawa menuju lokasi tujuan.",
          icon: Truck,
          isDone: hasDeparted,
        },
        {
          key: "cancelled",
          title: "Dibatalkan",
          description: lastTimeline?.metadata?.reason || "Shipment dibatalkan.",
          icon: XCircle,
          isDone: true,
          isCancelled: true,
        },
      ];
    }

    return [
      {
        key: "created",
        title: "Shipment Dibuat",
        description: "Request shipment sudah dicatat oleh sistem.",
        icon: Package,
        isDone: hasCreated,
      },
      {
        key: "boxed",
        title: "Proses Packing",
        description: "Shipment sudah masuk box atau siap diproses PIC.",
        icon: Box,
        isDone: hasBoxed,
      },
      {
        key: "departed",
        title: "Dalam pengiriman driver",
        description: "Shipment sedang dibawa menuju lokasi tujuan.",
        icon: Truck,
        isDone: hasDeparted,
      },
      {
        key: "arrived",
        title: "Tiba di Lokasi",
        description: "Shipment sudah tercatat sampai di lokasi tujuan.",
        icon: MapPin,
        isDone: hasArrived,
      },
      {
        key: "completed",
        title: "Selesai",
        description: "Shipment sudah diterima dan selesai diproses.",
        icon: CheckCircle2,
        isDone: hasCompleted,
      },
    ];
  }, [lastTimeline?.metadata?.reason, shipment?.status, timeline]);

  const activeStepIndex = getLastDoneIndex(progressSteps);

  return (
    <MainLayout navItems={NAV_ITEMS_USER} greeting={<Greeting />}>
      <div className="min-vh-100 min-vh-md-auto pb-5 pb-md-0">
        <div className="airmail-stripe airmail-stripe--top d-md-none" style={{ height: "10px" }} />

        <div className="pt-4 pb-2 d-none">
          <Greeting />
        </div>

        <div className="px-md-0">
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

              <p className="body-font mb-1" style={{ color: "var(--airmail-ink)", opacity: 0.65, fontSize: "0.8rem" }}>
                Detail tracking / {id}
              </p>

              <div className="d-flex align-items-center gap-2 flex-wrap">
                <h1 className="header-font fw-bold mb-0" style={{ color: "var(--airmail-ink)", fontSize: "1.35rem" }}>
                  {safeText(shipment?.code, "Tracking Detail")}
                </h1>

                {shipment && (
                  <span className={`status-stamp status-stamp--${statusMeta.variant}`}>{statusMeta.label}</span>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={fetchTrackingDetail}
              disabled={isLoading}
              className="btn d-none d-md-flex align-items-center justify-content-center gap-2 fw-semibold"
              style={{
                border: "1px solid var(--airmail-pale)",
                color: "var(--airmail-ink)",
                borderRadius: 6,
                minHeight: 42,
                padding: "0 1rem",
                fontSize: "0.84rem",
                opacity: isLoading ? 0.55 : 1,
              }}
            >
              {isLoading ? <Loader2 size={15} className="spin" /> : <RefreshCcw size={15} />}
              Refresh
            </button>
          </div>

          {isLoading && <LoadingState />}

          {!isLoading && errorMessage && <ErrorState message={errorMessage} onRetry={fetchTrackingDetail} />}

          {!isLoading && !errorMessage && !shipment && <EmptyState />}

          {!isLoading && !errorMessage && shipment && (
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
                          statusMeta.variant === "urgent" ? "rgba(200, 72, 42, 0.08)" : "var(--airmail-pale)",
                        color: statusMeta.variant === "urgent" ? "#c8482a" : "var(--airmail-ink)",
                      }}
                    >
                      <StatusIcon size={21} />
                    </div>

                    <div>
                      <div className="tracking-code mb-1">STATUS TRACKING</div>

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
                        {lastTimeline?.location?.name
                          ? `Update terakhir tercatat di ${lastTimeline.location.name}.`
                          : statusMeta.description}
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
                    {timeline.length} EVENT
                  </div>
                </div>
              </SoftCard>

              <SoftCard className="mb-4">
                <SectionTitle
                  icon={UserRound}
                  title="Pengirim & Penerima"
                  description="Informasi singkat pihak yang terlibat dalam shipment ini."
                />

                <div className="row g-3">
                  <div className="col-12 col-lg-6">
                    <PersonCard
                      label="PENGIRIM"
                      name={shipment.sender_name}
                      phone={shipment.sender_phone}
                      location={shipment.originLocation || firstTimeline?.location}
                    />
                  </div>

                  <div className="col-12 col-lg-6">
                    <PersonCard
                      label="PENERIMA"
                      name={shipment.recipient_name}
                      phone={shipment.recipient_phone}
                      location={shipment.destinationLocation || firstTimeline?.toLocation}
                    />
                  </div>
                </div>

                <div
                  className="mt-3"
                  style={{
                    border: "1px solid var(--airmail-pale)",
                    borderRadius: 8,
                    padding: "0.9rem",
                    backgroundColor: "rgba(234, 241, 251, 0.35)",
                  }}
                >
                  <div className="row g-3 align-items-center">
                    <div className="col-12 col-md-5">
                      <div className="tracking-code mb-1">ASAL</div>
                      <div
                        className="body-font fw-semibold"
                        style={{ color: "var(--airmail-ink)", fontSize: "0.88rem" }}
                      >
                        {locationTitle(shipment.originLocation || firstTimeline?.location)}
                      </div>
                      <div
                        className="body-font"
                        style={{ color: "var(--airmail-ink)", opacity: 0.58, fontSize: "0.76rem" }}
                      >
                        {locationSubtitle(shipment.originLocation || firstTimeline?.location)}
                      </div>
                    </div>

                    <div className="col-12 col-md-2 d-flex justify-content-md-center">
                      <ArrowRight size={20} color="var(--airmail-ink)" style={{ opacity: 0.45 }} />
                    </div>

                    <div className="col-12 col-md-5">
                      <div className="tracking-code mb-1">TUJUAN</div>
                      <div
                        className="body-font fw-semibold"
                        style={{ color: "var(--airmail-ink)", fontSize: "0.88rem" }}
                      >
                        {locationTitle(shipment.destinationLocation || firstTimeline?.toLocation)}
                      </div>
                      <div
                        className="body-font"
                        style={{ color: "var(--airmail-ink)", opacity: 0.58, fontSize: "0.76rem" }}
                      >
                        {locationSubtitle(shipment.destinationLocation || firstTimeline?.toLocation)}
                      </div>
                    </div>
                  </div>
                </div>
              </SoftCard>

              <div className="row g-4">
                <div className="col-12 col-lg-8">
                  <SoftCard>
                    <SectionTitle
                      icon={Package}
                      title="Timeline Shipment"
                      description="Riwayat lengkap pergerakan shipment, termasuk lokasi, box, trip"
                    />

                    {timeline.length === 0 && (
                      <p
                        className="body-font mb-0 text-center py-4"
                        style={{ color: "var(--airmail-ink)", opacity: 0.55, fontSize: "0.84rem" }}
                      >
                        Belum ada riwayat tracking untuk shipment ini.
                      </p>
                    )}

                    {timeline.length > 0 && (
                      <div className="mt-4">
                        {timeline.map((item, index) => (
                          <TimelineEvent
                            key={item.id || `${item.event_type}-${index}`}
                            item={item}
                            isLast={index === timeline.length - 1}
                            shipment={shipment}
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
                        icon={MapPin}
                        title="Ringkasan Tracking"
                        description="Informasi terakhir dari perjalanan shipment."
                      />

                      <div className="d-flex flex-column gap-2">
                        <InfoRow label="KODE SHIPMENT" value={shipment.code} />
                        <InfoRow label="STATUS" value={statusMeta.label} />
                        <InfoRow
                          label="LOKASI SAAT INI"
                          value={locationTitle(shipment.currentLocation || lastTimeline?.location)}
                        />
                        <InfoRow
                          label="BOX TERAKHIR"
                          value={latestBox?.code || shipment.currentBox?.code || "Tidak ada box aktif"}
                        />
                        <InfoRow
                          label="TRIP TERAKHIR"
                          value={latestTrip?.code || shipment.currentDriverTrip?.code || "Tidak ada trip aktif"}
                        />
                        <InfoRow label="UPDATE TERAKHIR" value={formatDate(lastTimeline?.created_at)} />
                      </div>
                    </SoftCard>

                    <SoftCard className="mt-3">
                      <SectionTitle icon={Truck} title="Progress" description="Gambaran tahap perjalanan shipment." />

                      <div className="mt-3">
                        {progressSteps.map((step, index) => (
                          <TrackingStep
                            key={step.key}
                            icon={step.icon}
                            title={step.title}
                            description={step.description}
                            isDone={step.isDone}
                            isActive={index === activeStepIndex}
                            isCancelled={step.isCancelled}
                            isLast={index === progressSteps.length - 1}
                          />
                        ))}
                      </div>
                    </SoftCard>

                    <button
                      type="button"
                      onClick={() => navigate(`/user/shipments/${shipment.id}`)}
                      className="btn d-flex align-items-center justify-content-center gap-2 w-100 fw-semibold mt-3"
                      style={{
                        border: "1px solid var(--airmail-pale)",
                        color: "var(--airmail-ink)",
                        borderRadius: 6,
                        minHeight: 44,
                        fontSize: "0.84rem",
                      }}
                    >
                      <Package size={16} />
                      Buka Detail Shipment
                    </button>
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
