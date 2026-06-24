import { useMemo, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Box,
  CalendarDays,
  CheckCircle2,
  Clock3,
  FileImage,
  Loader2,
  MapPin,
  MessageSquareWarning,
  Package,
  PackageCheck,
  QrCode,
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
import { useShipmentDetailsQuery } from "@/features/shipments/hooks/useShipmentQueries";

function getStatusMeta(status) {
  const normalizedStatus = String(status || "pending").toLowerCase();

  const map = {
    pending: {
      label: "Menunggu Diproses",
      variant: "pending",
      icon: Clock3,
      description: "Shipment sudah dibuat dan menunggu diproses oleh PIC.",
    },
    at_origin: {
      label: "Di Lokasi Asal",
      variant: "pending",
      icon: MapPin,
      description: "Shipment masih berada di lokasi asal.",
    },
    boxed: {
      label: "Masuk Box",
      variant: "transit",
      icon: Package,
      description: "Shipment sudah dimasukkan ke dalam box.",
    },
    ready_for_pickup: {
      label: "Siap Pickup",
      variant: "transit",
      icon: PackageCheck,
      description: "Shipment sudah siap dijemput oleh driver.",
    },
    picked_up: {
      label: "Dipickup",
      variant: "transit",
      icon: Truck,
      description: "Shipment sudah dijemput oleh driver.",
    },
    in_transit: {
      label: "Dalam Perjalanan",
      variant: "transit",
      icon: Send,
      description: "Shipment sedang dibawa menuju lokasi berikutnya.",
    },
    at_location: {
      label: "Tiba di Lokasi",
      variant: "transit",
      icon: MapPin,
      description: "Shipment sudah tiba di salah satu lokasi tujuan.",
    },
    delivered: {
      label: "Terkirim",
      variant: "done",
      icon: CheckCircle2,
      description: "Shipment sudah diterima oleh penerima.",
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
      description: "Shipment sedang menunggu proses retur.",
    },
    returning: {
      label: "Retur Berjalan",
      variant: "transit",
      icon: RotateCcw,
      description: "Shipment sedang dalam proses dikembalikan.",
    },
    cancelled: {
      label: "Dibatalkan",
      variant: "urgent",
      icon: XCircle,
      description: "Shipment tidak dilanjutkan atau sudah dibatalkan.",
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

function resolveAssetUrl(url) {
  if (!url) return "";
  if (/^https?:\/\//i.test(url)) return url;

  const baseUrl = import.meta.env.VITE_API_BASE_URL || window.location.origin;

  try {
    return new URL(url, baseUrl).href;
  } catch {
    return url;
  }
}

function resolveShipmentResponse(response) {
  if (!response) return null;
  if (response?.data?.id) return response.data;
  if (response?.id) return response;
  return response?.data || null;
}

function getLocationSubtitle(location) {
  const codeAndType = [location?.code, location?.type].filter(Boolean).join(" · ");
  return codeAndType || location?.address || "Tidak ada detail lokasi";
}

function buildTimeline(shipment) {
  if (!shipment) return [];

  const currentTrip = shipment.currentDriverTrip;

  return [
    {
      key: "created",
      title: "Shipment dibuat",
      description: "Request shipment berhasil dibuat oleh pengirim.",
      time: shipment.created_at,
      icon: Package,
      isDone: Boolean(shipment.created_at),
    },
    {
      key: "confirmed",
      title: "Shipment dikonfirmasi",
      description: "Shipment sudah masuk ke tahap konfirmasi awal.",
      time: shipment.confirmed_at,
      icon: CheckCircle2,
      isDone: Boolean(shipment.confirmed_at),
    },
    {
      key: "departed",
      title: "Driver berangkat",
      description: currentTrip?.code
        ? `Trip ${currentTrip.code} mulai berjalan.`
        : "Shipment mulai dibawa oleh driver.",
      time: currentTrip?.departed_at,
      icon: Truck,
      isDone: Boolean(currentTrip?.departed_at),
    },
    {
      key: "arrived",
      title: "Driver tiba",
      description: currentTrip?.code
        ? `Trip ${currentTrip.code} sudah tiba di lokasi tujuan.`
        : "Shipment tiba di lokasi berikutnya.",
      time: currentTrip?.arrived_at,
      icon: MapPin,
      isDone: Boolean(currentTrip?.arrived_at),
    },
    {
      key: "completed",
      title: "Shipment selesai",
      description: "Shipment sudah diselesaikan.",
      time: shipment.completed_at,
      icon: CheckCircle2,
      isDone: Boolean(shipment.completed_at),
    },
    {
      key: "cancelled",
      title: "Shipment dibatalkan",
      description: "Shipment dibatalkan dan tidak dilanjutkan.",
      time: shipment.cancelled_at,
      icon: XCircle,
      isDone: Boolean(shipment.cancelled_at),
      isDanger: true,
    },
  ].filter((item) => item.time);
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

function RoutePoint({ title, location, isCurrent }) {
  return (
    <div
      style={{
        border: "1px solid var(--airmail-pale)",
        borderRadius: 8,
        padding: "0.9rem",
        backgroundColor: isCurrent ? "rgba(234, 241, 251, 0.55)" : "#fff",
        height: "100%",
      }}
    >
      <div className="d-flex align-items-center gap-2 mb-2">
        <MapPin size={15} color="var(--airmail-ink)" />
        <span className="tracking-code">{title}</span>
      </div>

      <h3
        className="header-font fw-bold mb-1"
        style={{ color: "var(--airmail-ink)", fontSize: "0.95rem" }}
      >
        {safeText(location?.name)}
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

function ItemCard({ item, index }) {
  const imageUrl = resolveAssetUrl(item?.img_item_url);

  return (
    <div
      className="tracking-row d-flex align-items-center justify-content-between gap-3"
      style={{ borderRadius: 8 }}
    >
      <div className="d-flex align-items-center gap-3" style={{ minWidth: 0 }}>
        <div
          className="d-flex align-items-center justify-content-center flex-shrink-0"
          style={{
            width: 44,
            height: 44,
            borderRadius: 8,
            backgroundColor: "var(--airmail-pale)",
            color: "var(--airmail-ink)",
            overflow: "hidden",
          }}
        >
          {imageUrl ? (
            <img
              src={imageUrl}
              alt={item?.item_name || "Item shipment"}
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
          ) : (
            <FileImage size={19} />
          )}
        </div>

        <div style={{ minWidth: 0 }}>
          <div className="tracking-code mb-1">ITEM {String(index + 1).padStart(2, "0")}</div>

          <div
            className="body-font fw-semibold text-truncate"
            style={{ color: "var(--airmail-ink)", fontSize: "0.86rem" }}
          >
            {safeText(item?.item_name)}
          </div>

          <div
            className="body-font"
            style={{ color: "var(--airmail-ink)", opacity: 0.58, fontSize: "0.76rem" }}
          >
            Qty {safeText(item?.quantity, 0)}
            {item?.description ? ` · ${item.description}` : ""}
          </div>
        </div>
      </div>

      <button
        type="button"
        disabled={!imageUrl}
        onClick={() => imageUrl && window.open(imageUrl, "_blank", "noopener,noreferrer")}
        className="btn d-flex align-items-center justify-content-center flex-shrink-0"
        style={{
          width: 34,
          height: 34,
          borderRadius: 6,
          border: "1px solid var(--airmail-pale)",
          color: "var(--airmail-ink)",
          opacity: imageUrl ? 1 : 0.45,
        }}
      >
        <FileImage size={15} />
      </button>
    </div>
  );
}

function TimelineItem({ item, isLast }) {
  const Icon = item.icon;

  return (
    <div className="d-flex gap-3">
      <div className="d-flex flex-column align-items-center">
        <div
          className="d-flex align-items-center justify-content-center"
          style={{
            width: 30,
            height: 30,
            borderRadius: 999,
            backgroundColor: item.isDanger ? "rgba(200, 72, 42, 0.1)" : "var(--airmail-pale)",
            color: item.isDanger ? "#c8482a" : "var(--airmail-ink)",
            border: "1px solid var(--airmail-pale)",
          }}
        >
          <Icon size={15} />
        </div>

        {!isLast && (
          <div
            style={{
              width: 1,
              minHeight: 34,
              backgroundColor: "var(--airmail-pale)",
            }}
          />
        )}
      </div>

      <div className="pb-3" style={{ minWidth: 0 }}>
        <div
          className="body-font fw-semibold"
          style={{ color: "var(--airmail-ink)", fontSize: "0.84rem" }}
        >
          {item.title}
        </div>

        <div
          className="body-font"
          style={{ color: "var(--airmail-ink)", opacity: 0.6, fontSize: "0.76rem" }}
        >
          {item.description}
        </div>

        <div className="tracking-code mt-1">{formatDate(item.time)}</div>
      </div>
    </div>
  );
}

function DeliveryProofCard({ proof, index }) {
  const imageUrl = resolveAssetUrl(
    proof?.img_proof_url || proof?.proof_image_url || proof?.image_url || proof?.file_url,
  );

  return (
    <div className="tracking-row" style={{ borderRadius: 8 }}>
      <div className="d-flex align-items-start justify-content-between gap-3">
        <div style={{ minWidth: 0 }}>
          <div className="tracking-code mb-1">BUKTI {String(index + 1).padStart(2, "0")}</div>

          <div
            className="body-font fw-semibold"
            style={{ color: "var(--airmail-ink)", fontSize: "0.84rem" }}
          >
            {safeText(
              proof?.receiver_name || proof?.createdBy?.name || proof?.created_by_name,
              "Bukti diterima",
            )}
          </div>

          <div
            className="body-font"
            style={{ color: "var(--airmail-ink)", opacity: 0.58, fontSize: "0.76rem" }}
          >
            {safeText(proof?.notes || proof?.description, "Tidak ada catatan")} ·{" "}
            {formatDate(proof?.created_at)}
          </div>
        </div>

        <button
          type="button"
          disabled={!imageUrl}
          onClick={() => imageUrl && window.open(imageUrl, "_blank", "noopener,noreferrer")}
          className="btn d-flex align-items-center justify-content-center flex-shrink-0"
          style={{
            width: 34,
            height: 34,
            borderRadius: 6,
            border: "1px solid var(--airmail-pale)",
            color: "var(--airmail-ink)",
            opacity: imageUrl ? 1 : 0.45,
          }}
        >
          <FileImage size={15} />
        </button>
      </div>
    </div>
  );
}

function ComplaintCard({ complaint, index }) {
  const statusMeta = getStatusMeta(complaint?.status);

  return (
    <div className="tracking-row" style={{ borderRadius: 8 }}>
      <div className="d-flex align-items-start justify-content-between gap-3">
        <div style={{ minWidth: 0 }}>
          <div className="tracking-code mb-1">KOMPLAIN {String(index + 1).padStart(2, "0")}</div>

          <div
            className="body-font fw-semibold"
            style={{ color: "var(--airmail-ink)", fontSize: "0.84rem" }}
          >
            {safeText(complaint?.title || complaint?.subject || "Komplain Shipment")}
          </div>

          <div
            className="body-font"
            style={{ color: "var(--airmail-ink)", opacity: 0.58, fontSize: "0.76rem" }}
          >
            {safeText(complaint?.description || complaint?.notes, "Tidak ada deskripsi")} ·{" "}
            {formatDate(complaint?.created_at)}
          </div>
        </div>

        <span className={`status-stamp status-stamp--${statusMeta.variant}`}>
          {statusMeta.label}
        </span>
      </div>
    </div>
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
          Memuat detail shipment...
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
          Gagal memuat detail shipment
        </h2>

        <p
          className="body-font mb-3"
          style={{ color: "var(--airmail-ink)", opacity: 0.62, fontSize: "0.84rem" }}
        >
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

        <h2
          className="header-font fw-bold mb-1"
          style={{ color: "var(--airmail-ink)", fontSize: "1rem" }}
        >
          Detail shipment tidak ditemukan
        </h2>

        <p
          className="body-font mb-0"
          style={{ color: "var(--airmail-ink)", opacity: 0.62, fontSize: "0.84rem" }}
        >
          Data shipment kosong atau sudah tidak tersedia.
        </p>
      </div>
    </SoftCard>
  );
}

function QrModal({ shipment, onClose }) {
  const qrUrl = resolveAssetUrl(shipment?.img_qrcode_url);

  return (
    <div
      className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-end align-items-md-center justify-content-center"
      style={{
        backgroundColor: "rgba(26,43,76,0.28)",
        zIndex: 1050,
        padding: "1rem",
      }}
    >
      <div
        className="bg-white w-100"
        style={{
          maxWidth: 420,
          borderRadius: 10,
          border: "1px solid var(--airmail-pale)",
          overflow: "hidden",
        }}
      >
        <div className="airmail-stripe" style={{ height: 6 }} />

        <div className="p-3 p-md-4">
          <div className="d-flex align-items-start justify-content-between gap-3 mb-3">
            <SectionTitle
              icon={QrCode}
              title="QR Shipment"
              description="Gunakan QR ini untuk proses scan shipment."
            />

            <button
              type="button"
              onClick={onClose}
              className="btn d-flex align-items-center justify-content-center"
              style={{
                width: 34,
                height: 34,
                borderRadius: 6,
                border: "1px solid var(--airmail-pale)",
                color: "var(--airmail-ink)",
              }}
            >
              <XCircle size={16} />
            </button>
          </div>

          <div
            className="d-flex align-items-center justify-content-center mb-3"
            style={{
              border: "1px dashed var(--airmail-mid)",
              borderRadius: 10,
              minHeight: 260,
              backgroundColor: "rgba(234, 241, 251, 0.35)",
            }}
          >
            {qrUrl ? (
              <img
                src={qrUrl}
                alt={`QR Code ${shipment?.code || "shipment"}`}
                style={{ width: 220, height: 220, objectFit: "contain" }}
              />
            ) : (
              <div className="text-center">
                <QrCode size={82} color="var(--airmail-ink)" strokeWidth={1.55} />
                <div className="tracking-code mt-2">{safeText(shipment?.code)}</div>
              </div>
            )}
          </div>

          <div className="tracking-code text-center mb-3">{safeText(shipment?.code)}</div>

          <button
            type="button"
            disabled={!qrUrl}
            onClick={() => qrUrl && window.open(qrUrl, "_blank", "noopener,noreferrer")}
            className="btn d-flex align-items-center justify-content-center gap-2 w-100 fw-semibold"
            style={{
              backgroundColor: "var(--airmail-mid)",
              color: "var(--airmail-white)",
              borderRadius: 6,
              border: "none",
              minHeight: 46,
              fontSize: "0.86rem",
              opacity: qrUrl ? 1 : 0.6,
            }}
          >
            <QrCode size={16} />
            Buka Gambar QR
          </button>
        </div>
      </div>
    </div>
  );
}

export default function DetailShipmentPage() {
  const navigate = useNavigate();
  const { id } = useParams();

  const [isQrOpen, setIsQrOpen] = useState(false);

  const {
    data: response,
    isPending,
    isFetching,
    isError,
    error,
    refetch,
  } = useShipmentDetailsQuery(id);

  const shipment = resolveShipmentResponse(response);
  const statusMeta = getStatusMeta(shipment?.status);
  const StatusIcon = statusMeta.icon;

  const items = Array.isArray(shipment?.items) ? shipment.items : [];
  const deliveryProofs = Array.isArray(shipment?.deliveryProofs) ? shipment.deliveryProofs : [];
  const complaints = Array.isArray(shipment?.complaints) ? shipment.complaints : [];

  // eslint-disable-next-line react-hooks/preserve-manual-memoization
  const timeline = useMemo(() => buildTimeline(shipment), [shipment]);

  const qrUrl = resolveAssetUrl(shipment?.img_qrcode_url);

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
                Detail shipment / {id}
                {isFetching && !isPending ? " · memperbarui..." : ""}
              </p>

              <div className="d-flex align-items-center gap-2 flex-wrap">
                <h1
                  className="header-font fw-bold mb-0"
                  style={{ color: "var(--airmail-ink)", fontSize: "1.35rem" }}
                >
                  {safeText(shipment?.code, "Shipment Detail")}
                </h1>

                {shipment && (
                  <span className={`status-stamp status-stamp--${statusMeta.variant}`}>
                    {statusMeta.label}
                  </span>
                )}
              </div>
            </div>

            <button
              type="button"
              disabled={!shipment}
              onClick={() => setIsQrOpen(true)}
              className="btn d-none d-md-flex align-items-center justify-content-center gap-2 fw-semibold"
              style={{
                backgroundColor: "var(--airmail-mid)",
                color: "var(--airmail-white)",
                borderRadius: 6,
                border: "none",
                padding: "0.7rem 1.15rem",
                fontSize: "0.86rem",
                opacity: shipment ? 1 : 0.6,
              }}
            >
              <QrCode size={16} />
              Lihat QR
            </button>
          </div>

          {isPending && <LoadingState />}

          {isError && !isPending && (
            <ErrorState
              message={error?.response?.data?.message || error?.message}
              onRetry={() => refetch()}
            />
          )}

          {!isPending && !isError && !shipment && <EmptyState />}

          {!isPending && !isError && shipment && (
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
                        backgroundColor: "var(--airmail-pale)",
                        color: "var(--airmail-ink)",
                      }}
                    >
                      <StatusIcon size={21} />
                    </div>

                    <div>
                      <div className="tracking-code mb-1">STATUS SAAT INI</div>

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

                  {shipment.is_round_trip && (
                    <span
                      className="d-inline-flex align-items-center gap-1 body-font fw-semibold align-self-start align-self-md-center"
                      style={{
                        color: "var(--airmail-mid)",
                        backgroundColor: "var(--airmail-pale)",
                        borderRadius: 999,
                        padding: "0.4rem 0.7rem",
                        fontSize: "0.76rem",
                      }}
                    >
                      <RotateCcw size={14} />
                      Round Trip
                    </span>
                  )}
                </div>
              </SoftCard>

              <div className="row g-4">
                <div className="col-12 col-lg-8">
                  <div className="d-flex flex-column gap-3">
                    <SoftCard>
                      <SectionTitle
                        icon={MapPin}
                        title="Rute Pengiriman"
                        description="Asal, tujuan, dan posisi shipment saat ini."
                      />

                      <div className="row g-3 align-items-stretch">
                        <div className="col-12 col-md-5">
                          <RoutePoint title="ASAL" location={shipment.originLocation} />
                        </div>

                        <div className="col-12 col-md-2 d-flex align-items-center justify-content-center">
                          <ArrowRight
                            size={22}
                            color="var(--airmail-ink)"
                            style={{ opacity: 0.45 }}
                          />
                        </div>

                        <div className="col-12 col-md-5">
                          <RoutePoint title="TUJUAN" location={shipment.destinationLocation} />
                        </div>
                      </div>

                      <div className="mt-3">
                        <RoutePoint
                          title="POSISI SAAT INI"
                          location={shipment.currentLocation}
                          isCurrent
                        />
                      </div>
                    </SoftCard>

                    <SoftCard>
                      <SectionTitle
                        icon={UserRound}
                        title="Pengirim & Penerima"
                        description="Informasi pihak yang terlibat dalam shipment."
                      />

                      <div className="row g-2">
                        <div className="col-12 col-md-6">
                          <InfoRow label="PENGIRIM" value={shipment.sender_name} />
                        </div>

                        <div className="col-12 col-md-6">
                          <InfoRow label="NO. HP PENGIRIM" value={shipment.sender_phone} />
                        </div>

                        <div className="col-12 col-md-6">
                          <InfoRow label="PENERIMA" value={shipment.recipient_name} />
                        </div>

                        <div className="col-12 col-md-6">
                          <InfoRow label="NO. HP PENERIMA" value={shipment.recipient_phone} />
                        </div>
                      </div>
                    </SoftCard>

                    <SoftCard>
                      <SectionTitle
                        icon={Package}
                        title="Item Barang"
                        description={`${items.length} item terdaftar pada shipment ini.`}
                      />

                      <div className="d-flex flex-column gap-2">
                        {items.length === 0 && (
                          <p
                            className="body-font mb-0 text-center py-3"
                            style={{
                              color: "var(--airmail-ink)",
                              opacity: 0.55,
                              fontSize: "0.84rem",
                            }}
                          >
                            Belum ada item pada shipment ini.
                          </p>
                        )}

                        {items.map((item, index) => (
                          <ItemCard key={item.id || index} item={item} index={index} />
                        ))}
                      </div>
                    </SoftCard>

                    <SoftCard>
                      <SectionTitle
                        icon={CalendarDays}
                        title="Catatan & Waktu"
                        description="Catatan pengiriman dan informasi waktu sistem."
                      />

                      <div
                        className="body-font mb-3"
                        style={{
                          color: "var(--airmail-ink)",
                          backgroundColor: "rgba(234, 241, 251, 0.45)",
                          border: "1px solid var(--airmail-pale)",
                          borderRadius: 8,
                          padding: "0.9rem",
                          fontSize: "0.86rem",
                        }}
                      >
                        {safeText(shipment.notes, "Tidak ada catatan.")}
                      </div>

                      <div className="row g-2">
                        <div className="col-12 col-md-6">
                          <InfoRow label="DIBUAT" value={formatDate(shipment.created_at)} />
                        </div>

                        <div className="col-12 col-md-6">
                          <InfoRow label="DIPERBARUI" value={formatDate(shipment.updated_at)} />
                        </div>

                        <div className="col-12 col-md-6">
                          <InfoRow label="DIKONFIRMASI" value={formatDate(shipment.confirmed_at)} />
                        </div>

                        <div className="col-12 col-md-6">
                          <InfoRow label="SELESAI" value={formatDate(shipment.completed_at)} />
                        </div>

                        <div className="col-12 col-md-6">
                          <InfoRow label="DIBATALKAN" value={formatDate(shipment.cancelled_at)} />
                        </div>
                      </div>
                    </SoftCard>

                    <SoftCard>
                      <SectionTitle
                        icon={Clock3}
                        title="Timeline Shipment"
                        description="Ringkasan aktivitas berdasarkan timestamp yang tersedia."
                      />

                      {timeline.length === 0 && (
                        <p
                          className="body-font mb-0 text-center py-3"
                          style={{
                            color: "var(--airmail-ink)",
                            opacity: 0.55,
                            fontSize: "0.84rem",
                          }}
                        >
                          Timeline belum tersedia.
                        </p>
                      )}

                      {timeline.map((item, index) => (
                        <TimelineItem
                          key={item.key}
                          item={item}
                          isLast={index === timeline.length - 1}
                        />
                      ))}
                    </SoftCard>

                    <SoftCard>
                      <SectionTitle
                        icon={PackageCheck}
                        title="Bukti Terima"
                        description={`${deliveryProofs.length} bukti penerimaan pada shipment ini.`}
                      />

                      <div className="d-flex flex-column gap-2">
                        {deliveryProofs.length === 0 && (
                          <p
                            className="body-font mb-0 text-center py-3"
                            style={{
                              color: "var(--airmail-ink)",
                              opacity: 0.55,
                              fontSize: "0.84rem",
                            }}
                          >
                            Belum ada bukti penerimaan.
                          </p>
                        )}

                        {deliveryProofs.map((proof, index) => (
                          <DeliveryProofCard key={proof.id || index} proof={proof} index={index} />
                        ))}
                      </div>
                    </SoftCard>

                    <SoftCard>
                      <SectionTitle
                        icon={MessageSquareWarning}
                        title="Komplain"
                        description={`${complaints.length} komplain terkait shipment ini.`}
                      />

                      <div className="d-flex flex-column gap-2">
                        {complaints.length === 0 && (
                          <p
                            className="body-font mb-0 text-center py-3"
                            style={{
                              color: "var(--airmail-ink)",
                              opacity: 0.55,
                              fontSize: "0.84rem",
                            }}
                          >
                            Belum ada komplain untuk shipment ini.
                          </p>
                        )}

                        {complaints.map((complaint, index) => (
                          <ComplaintCard
                            key={complaint.id || index}
                            complaint={complaint}
                            index={index}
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
                        icon={QrCode}
                        title="QR Shipment"
                        description="Kode QR untuk proses scan shipment."
                      />

                      <div
                        className="d-flex align-items-center justify-content-center mb-3"
                        style={{
                          border: "1px dashed var(--airmail-mid)",
                          borderRadius: 10,
                          minHeight: 220,
                          backgroundColor: "rgba(234, 241, 251, 0.35)",
                        }}
                      >
                        {qrUrl ? (
                          <img
                            src={qrUrl}
                            alt={`QR Code ${shipment.code}`}
                            style={{ width: 170, height: 170, objectFit: "contain" }}
                          />
                        ) : (
                          <div className="text-center">
                            <QrCode size={82} color="var(--airmail-ink)" strokeWidth={1.55} />
                            <div className="tracking-code mt-2">{safeText(shipment.code)}</div>
                          </div>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => setIsQrOpen(true)}
                        className="btn d-flex align-items-center justify-content-center gap-2 w-100 fw-semibold"
                        style={{
                          backgroundColor: "var(--airmail-mid)",
                          color: "var(--airmail-white)",
                          borderRadius: 6,
                          border: "none",
                          minHeight: 46,
                          fontSize: "0.86rem",
                        }}
                      >
                        <QrCode size={16} />
                        Buka QR Code
                      </button>
                    </SoftCard>

                    <SoftCard className="mt-3">
                      <SectionTitle
                        icon={Box}
                        title="Info Perjalanan"
                        description="Box dan trip driver aktif dari shipment ini."
                      />

                      <div className="d-flex flex-column gap-2">
                        <InfoRow
                          label="BOX SAAT INI"
                          value={shipment.currentBox?.code || "Belum masuk box"}
                        />

                        <InfoRow
                          label="STATUS BOX"
                          value={shipment.currentBox?.status || "Belum tersedia"}
                        />

                        <InfoRow
                          label="DRIVER TRIP"
                          value={shipment.currentDriverTrip?.code || "Belum ada driver trip"}
                        />

                        <InfoRow
                          label="STATUS TRIP"
                          value={shipment.currentDriverTrip?.status || "Belum tersedia"}
                        />

                        <InfoRow label="BUKTI TERIMA" value={`${deliveryProofs.length} bukti`} />

                        <InfoRow label="KOMPLAIN" value={`${complaints.length} komplain`} />
                      </div>
                    </SoftCard>

                    <SoftCard className="mt-3">
                      <SectionTitle
                        icon={Truck}
                        title="Operasional"
                        description="Timestamp tambahan dari trip driver jika tersedia."
                      />

                      <div className="d-flex flex-column gap-2">
                        <InfoRow
                          label="TRIP BERANGKAT"
                          value={formatDate(shipment.currentDriverTrip?.departed_at)}
                        />

                        <InfoRow
                          label="TRIP TIBA"
                          value={formatDate(shipment.currentDriverTrip?.arrived_at)}
                        />

                        <InfoRow
                          label="TRIP SELESAI"
                          value={formatDate(shipment.currentDriverTrip?.completed_at)}
                        />
                      </div>
                    </SoftCard>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>

        {isQrOpen && <QrModal shipment={shipment} onClose={() => setIsQrOpen(false)} />}
      </div>
    </MainLayout>
  );
}
