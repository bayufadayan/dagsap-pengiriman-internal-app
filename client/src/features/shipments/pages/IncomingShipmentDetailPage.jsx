import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Box,
  CheckCircle2,
  Clock3,
  ExternalLink,
  FileImage,
  Image as ImageIcon,
  Loader2,
  MapPin,
  Package,
  PackageCheck,
  RotateCcw,
  Send,
  Truck,
  UserRound,
  X,
  XCircle,
} from "lucide-react";

import MainLayout from "@/layouts/MainLayout";
import Greeting from "@/features/dashboard/components/Greeting";
import { NAV_ITEMS_USER } from "@/lib/constants/navUser";
import axiosInstance from "@/lib/api/axiosInstance";

function getStatusMeta(status) {
  const normalizedStatus = String(status || "pending").toLowerCase();

  const map = {
    pending: {
      label: "Menunggu",
      variant: "pending",
      icon: Clock3,
      description: "Shipment sudah dibuat dan menunggu diproses.",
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
      icon: Package,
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
      description: "Shipment sedang dibawa oleh driver.",
    },
    in_transit: {
      label: "Dalam Perjalanan",
      variant: "transit",
      icon: Send,
      description: "Shipment sedang menuju lokasi tujuan.",
    },
    at_location: {
      label: "Tiba di Lokasi",
      variant: "transit",
      icon: MapPin,
      description: "Shipment sudah tiba di lokasi tujuan atau lokasi transit.",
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
      description: "Shipment sedang menunggu proses pengembalian.",
    },
    returning: {
      label: "Retur Berjalan",
      variant: "transit",
      icon: RotateCcw,
      description: "Shipment sedang dikirim balik.",
    },
    cancelled: {
      label: "Dibatalkan",
      variant: "urgent",
      icon: XCircle,
      description: "Shipment dibatalkan dan tidak dilanjutkan.",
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
  const normalized = String(eventType || "status_changed").toLowerCase();

  const map = {
    created: { label: "Shipment dibuat", icon: Package },
    scanned_by_origin_pic: { label: "Dipindai PIC asal", icon: PackageCheck },
    added_to_box: { label: "Proses Packing", icon: Box },
    re_added_to_box: { label: "Masuk ulang ke box", icon: Box },
    box_locked: { label: "Menunggu Pengiriman", icon: Box },
    pickup_scanned_by_driver: { label: "Pickup driver", icon: Truck },
    driver_destination_set: { label: "Tujuan driver diset", icon: MapPin },
    departed: { label: "Dalam pengiriman driver", icon: Truck },
    arrived_at_location: { label: "Tiba di lokasi", icon: MapPin },
    scanned_by_pic_at_location: { label: "Dipindai PIC lokasi", icon: PackageCheck },
    sorted_at_location: { label: "Disortir di lokasi", icon: Package },
    forwarded_to_next_box: { label: "Diteruskan ke box berikutnya", icon: Box },
    arrived_at_destination: { label: "Tiba di tujuan", icon: MapPin },
    handed_to_recipient: { label: "Diserahkan ke penerima", icon: UserRound },
    confirmed_by_recipient: { label: "Dikonfirmasi penerima", icon: CheckCircle2 },
    return_requested: { label: "Retur diminta", icon: RotateCcw },
    return_shipment_created: { label: "Shipment balik dibuat", icon: RotateCcw },
    complaint_created: { label: "Komplain dibuat", icon: AlertCircle },
    status_changed: { label: "Status berubah", icon: Clock3 },
    cancelled: { label: "Shipment dibatalkan", icon: XCircle },
  };

  return map[normalized] || { label: normalized.replaceAll("_", " "), icon: Clock3 };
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

function normalizeTrackingData(response, shipment) {
  const timeline = response?.data?.timeline || response?.timeline || response?.data || response;

  if (Array.isArray(timeline)) return timeline;
  if (Array.isArray(shipment?.trackingLogs)) return shipment.trackingLogs;
  if (Array.isArray(shipment?.tracking)) return shipment.tracking;

  return [];
}

function canConfirmShipment(shipment) {
  if (!shipment) return false;
  return !["completed", "cancelled"].includes(String(shipment.status || "").toLowerCase());
}

function canCreateReturnShipment(shipment) {
  if (!shipment?.is_round_trip) return false;
  return !["cancelled", "returning"].includes(String(shipment.status || "").toLowerCase());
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
      <div className="body-font" style={{ color: "var(--airmail-ink)", fontSize: "0.84rem", wordBreak: "break-word" }}>
        {safeText(value)}
      </div>
    </div>
  );
}

function RoutePoint({ title, location, isCurrent }) {
  return (
    <div
      style={{
        border: "1px solid #c3c6d6",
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

      <h3 className="header-font fw-bold mb-1" style={{ color: "var(--airmail-ink)", fontSize: "0.95rem" }}>
        {safeText(location?.name)}
      </h3>

      <p className="body-font mb-0" style={{ color: "var(--airmail-ink)", opacity: 0.58, fontSize: "0.76rem" }}>
        {getLocationSubtitle(location)}
      </p>
    </div>
  );
}

function ItemCard({ item, index }) {
  const imageUrl = resolveAssetUrl(item?.img_item_url);

  return (
    <div className="tracking-row d-flex align-items-center justify-content-between gap-3" style={{ borderRadius: 8 }}>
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

          <div className="body-font" style={{ color: "var(--airmail-ink)", opacity: 0.58, fontSize: "0.76rem" }}>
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

// Kartu bukti terima — sama seperti DeliveryProofCard di DetailShipmentPage,
// dipindahkan ke halaman ini supaya penerima (incoming) juga bisa lihat
// foto/bukti pengiriman yang sudah diupload PIC/driver.
function DeliveryProofCard({ proof, index }) {
  const imageUrl = resolveAssetUrl(
    proof?.img_proof_url || proof?.proof_image_url || proof?.image_url || proof?.file_url,
  );

  return (
    <div
      className="tracking-row p-3 mb-3 d-flex align-items-sm-center flex-column flex-sm-row gap-3"
      style={{
        border: "1px solid var(--airmail-pale)",
        borderRadius: 8,
        backgroundColor: "#fff",
        boxShadow: "0 2px 4px rgba(0,0,0,0.02)",
      }}
    >
      {/* Thumbnail foto */}
      <div
        className="flex-shrink-0 position-relative overflow-hidden"
        style={{
          width: 72,
          height: 72,
          borderRadius: 6,
          backgroundColor: "#f8f9fa",
          border: "1px solid var(--airmail-pale)",
        }}
      >
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={`Bukti ${index + 1}`}
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        ) : (
          <div className="w-100 h-100 d-flex align-items-center justify-content-center" style={{ opacity: 0.3 }}>
            <ImageIcon size={24} color="var(--airmail-ink)" />
          </div>
        )}
      </div>

      {/* Detail teks */}
      <div className="flex-grow-1" style={{ minWidth: 0 }}>
        <div
          className="body-font fw-semibold text-truncate"
          style={{ color: "var(--airmail-ink)", fontSize: "0.86rem" }}
        >
          {safeText(proof?.receiver_name || proof?.uploadedBy?.name || proof?.createdBy?.name, "Bukti diterima")}
        </div>

        <div
          className="body-font text-truncate mt-1"
          style={{ color: "var(--airmail-ink)", opacity: 0.65, fontSize: "0.78rem" }}
        >
          {safeText(proof?.notes || proof?.description, "Tidak ada catatan")}
        </div>

        <div className="body-font mt-1" style={{ color: "var(--airmail-ink)", opacity: 0.45, fontSize: "0.72rem" }}>
          {formatDate(proof?.created_at)}
        </div>
      </div>

      {/* Tombol lihat bukti */}
      <button
        type="button"
        disabled={!imageUrl}
        onClick={() => imageUrl && window.open(imageUrl, "_blank", "noopener,noreferrer")}
        className="btn d-flex align-items-center justify-content-center gap-2 flex-shrink-0"
        style={{
          borderRadius: 6,
          border: "1px solid var(--airmail-pale)",
          backgroundColor: imageUrl ? "#fff" : "#f8f9fa",
          color: imageUrl ? "var(--airmail-ink)" : "#adb5bd",
          fontSize: "0.82rem",
          fontWeight: 500,
          padding: "0.5rem 0.85rem",
          cursor: imageUrl ? "pointer" : "not-allowed",
        }}
      >
        <ExternalLink size={14} />
        Lihat Bukti
      </button>
    </div>
  );
}

function TrackingItem({ log, isLast, shipment }) {
  const eventMeta = getEventMeta(log?.event_type);
  const statusMeta = getStatusMeta(log?.shipment_status);
  const Icon = eventMeta.icon;

  // [BARU] Override label default dengan label lokasi (Transit/Sampai Tujuan) jika relevan
  const arrivalLabel = getArrivalLocationLabel(log, shipment);
  const displayLabel = arrivalLabel || eventMeta.label;

  const locationText = [
    log?.location?.name,
    log?.fromLocation?.name && log?.toLocation?.name ? `${log.fromLocation.name} → ${log.toLocation.name}` : null,
    log?.box?.code,
    log?.driverTrip?.code,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <div className="d-flex gap-3">
      <div className="d-flex flex-column align-items-center">
        <div
          className="d-flex align-items-center justify-content-center"
          style={{
            width: 30,
            height: 30,
            borderRadius: 999,
            backgroundColor: "var(--airmail-pale)",
            color: "var(--airmail-ink)",
            border: "1px solid var(--airmail-pale)",
          }}
        >
          <Icon size={15} />
        </div>

        {!isLast && (
          <div
            style={{
              width: 1,
              minHeight: 42,
              backgroundColor: "var(--airmail-pale)",
            }}
          />
        )}
      </div>

      <div className="pb-3" style={{ minWidth: 0, flex: 1 }}>
        <div className="d-flex align-items-center gap-2 flex-wrap mb-1">
          <div className="body-font fw-semibold" style={{ color: "var(--airmail-ink)", fontSize: "0.84rem" }}>
            {displayLabel}
          </div>

          {log?.shipment_status && (
            <span className={`status-stamp status-stamp--${statusMeta.variant}`}>{statusMeta.label}</span>
          )}
        </div>

        <div className="body-font" style={{ color: "var(--airmail-ink)", opacity: 0.62, fontSize: "0.76rem" }}>
          {safeText(log?.notes || log?.description, "Tidak ada catatan tracking.")}
        </div>

        {locationText && (
          <div className="body-font mt-1" style={{ color: "var(--airmail-ink)", opacity: 0.55, fontSize: "0.74rem" }}>
            {locationText}
          </div>
        )}

        <div className="tracking-code mt-1">{formatDate(log?.created_at)}</div>

        {/* {log?.actor?.name && (
          <div className="body-font mt-1" style={{ color: "var(--airmail-ink)", opacity: 0.55, fontSize: "0.74rem" }}>
            Aktor: {log.actor.name}
          </div>
        )} */}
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
          Memuat detail incoming shipment...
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
          Gagal memuat detail incoming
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
          Incoming shipment tidak ditemukan
        </h2>

        <p className="body-font mb-0" style={{ color: "var(--airmail-ink)", opacity: 0.62, fontSize: "0.84rem" }}>
          Data shipment kosong atau sudah tidak tersedia.
        </p>
      </div>
    </SoftCard>
  );
}

function AppToast({ message, tone = "danger", onClose }) {
  if (!message) return null;

  const isDanger = tone === "danger";

  return (
    <div
      className="position-fixed start-50 translate-middle-x"
      style={{
        top: 18,
        zIndex: 1080,
        width: "min(92vw, 520px)",
      }}
    >
      <div
        className="d-flex align-items-start justify-content-between gap-3 body-font"
        style={{
          borderRadius: 8,
          border: isDanger ? "1px solid rgba(200, 72, 42, 0.25)" : "1px solid var(--airmail-pale)",
          backgroundColor: isDanger ? "#fff7f4" : "#fff",
          color: isDanger ? "#c8482a" : "var(--airmail-ink)",
          padding: "0.8rem 0.9rem",
          boxShadow: "0 10px 30px rgba(26,43,76,0.08)",
          fontSize: "0.84rem",
        }}
      >
        <span>{message}</span>
        <button
          type="button"
          onClick={onClose}
          className="btn p-0 d-flex align-items-center justify-content-center"
          style={{ color: "inherit" }}
        >
          <X size={16} />
        </button>
      </div>
    </div>
  );
}

function ConfirmReceivedModal({ shipment, note, onChangeNote, onClose, onConfirm, isLoading }) {
  return (
    <div
      className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-end align-items-md-center justify-content-center"
      style={{ backgroundColor: "rgba(26,43,76,0.28)", zIndex: 1050, padding: "1rem" }}
    >
      <div
        className="bg-white w-100"
        style={{
          maxWidth: 520,
          borderRadius: 10,
          border: "1px solid var(--airmail-pale)",
          overflow: "hidden",
        }}
      >
        <div className="airmail-stripe" style={{ height: 6 }} />

        <div className="p-3 p-md-4">
          <div className="d-flex align-items-start justify-content-between gap-3 mb-3">
            <SectionTitle
              icon={CheckCircle2}
              title="Konfirmasi Shipment Selesai"
              description="Pastikan barang sudah benar-benar diterima sebelum menyelesaikan shipment."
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
              <X size={16} />
            </button>
          </div>

          <div className="tracking-row mb-3">
            <div className="tracking-code mb-1">SHIPMENT</div>
            <div className="body-font fw-semibold" style={{ color: "var(--airmail-ink)", fontSize: "0.9rem" }}>
              {safeText(shipment?.code)}
            </div>
            <div className="body-font" style={{ color: "var(--airmail-ink)", opacity: 0.6, fontSize: "0.78rem" }}>
              Dari {safeText(shipment?.sender_name)} untuk {safeText(shipment?.recipient_name)}
            </div>
          </div>

          <label className="body-font fw-semibold mb-1" style={{ color: "var(--airmail-ink)", fontSize: "0.78rem" }}>
            Catatan Konfirmasi
          </label>
          <textarea
            value={note}
            onChange={(event) => onChangeNote(event.target.value)}
            placeholder="Contoh: Barang sudah diterima lengkap."
            className="form-control body-font"
            style={{
              minHeight: 92,
              borderRadius: 6,
              borderColor: "var(--airmail-pale)",
              color: "var(--airmail-ink)",
              fontSize: "0.86rem",
              boxShadow: "none",
              resize: "vertical",
            }}
          />

          <div className="d-flex flex-column flex-md-row gap-2 mt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={isLoading}
              className="btn fw-semibold w-100"
              style={{
                border: "1px solid var(--airmail-pale)",
                color: "var(--airmail-ink)",
                borderRadius: 6,
                minHeight: 46,
                opacity: isLoading ? 0.6 : 1,
              }}
            >
              Batal
            </button>

            <button
              type="button"
              onClick={onConfirm}
              disabled={isLoading}
              className="btn fw-semibold w-100 d-flex align-items-center justify-content-center gap-2"
              style={{
                backgroundColor: "var(--airmail-mid)",
                color: "var(--airmail-white)",
                borderRadius: 6,
                border: "none",
                minHeight: 46,
                opacity: isLoading ? 0.7 : 1,
              }}
            >
              {isLoading ? <Loader2 size={16} className="spin" /> : <CheckCircle2 size={16} />}
              {isLoading ? "Memproses..." : "Konfirmasi Selesai"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function ReturnShipmentModal({ shipment, note, onChangeNote, onClose, onConfirm, isLoading }) {
  const items = Array.isArray(shipment?.items) ? shipment.items : [];

  return (
    <div
      className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-end align-items-md-center justify-content-center"
      style={{ backgroundColor: "rgba(26,43,76,0.28)", zIndex: 1050, padding: "1rem" }}
    >
      <div
        className="bg-white w-100"
        style={{
          maxWidth: 560,
          borderRadius: 10,
          border: "1px solid var(--airmail-pale)",
          overflow: "hidden",
        }}
      >
        <div className="airmail-stripe" style={{ height: 6 }} />

        <div className="p-3 p-md-4">
          <div className="d-flex align-items-start justify-content-between gap-3 mb-3">
            <SectionTitle
              icon={RotateCcw}
              title="Kirim Balik Shipment"
              description="Sistem akan membuat shipment baru dengan rute kebalikan dari shipment ini."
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
              <X size={16} />
            </button>
          </div>

          <div className="tracking-row mb-3">
            <div className="tracking-code mb-1">RUTE RETURN</div>
            <div className="body-font fw-semibold" style={{ color: "var(--airmail-ink)", fontSize: "0.9rem" }}>
              {safeText(shipment?.destinationLocation?.name)} → {safeText(shipment?.originLocation?.name)}
            </div>
            <div className="body-font" style={{ color: "var(--airmail-ink)", opacity: 0.6, fontSize: "0.78rem" }}>
              {items.length} item akan ikut dimasukkan ke shipment balik.
            </div>
          </div>

          <label className="body-font fw-semibold mb-1" style={{ color: "var(--airmail-ink)", fontSize: "0.78rem" }}>
            Catatan Return
          </label>
          <textarea
            value={note}
            onChange={(event) => onChangeNote(event.target.value)}
            placeholder="Contoh: Dokumen sudah ditandatangani, dikirim balik ke pengirim."
            className="form-control body-font"
            style={{
              minHeight: 92,
              borderRadius: 6,
              borderColor: "var(--airmail-pale)",
              color: "var(--airmail-ink)",
              fontSize: "0.86rem",
              boxShadow: "none",
              resize: "vertical",
            }}
          />

          <div className="d-flex flex-column flex-md-row gap-2 mt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={isLoading}
              className="btn fw-semibold w-100"
              style={{
                border: "1px solid var(--airmail-pale)",
                color: "var(--airmail-ink)",
                borderRadius: 6,
                minHeight: 46,
                opacity: isLoading ? 0.6 : 1,
              }}
            >
              Batal
            </button>

            <button
              type="button"
              onClick={onConfirm}
              disabled={isLoading}
              className="btn fw-semibold w-100 d-flex align-items-center justify-content-center gap-2"
              style={{
                backgroundColor: "var(--airmail-mid)",
                color: "var(--airmail-white)",
                borderRadius: 6,
                border: "none",
                minHeight: 46,
                opacity: isLoading ? 0.7 : 1,
              }}
            >
              {isLoading ? <Loader2 size={16} className="spin" /> : <RotateCcw size={16} />}
              {isLoading ? "Membuat..." : "Buat Shipment Balik"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function IncomingShipmentDetailPage() {
  const navigate = useNavigate();
  const { id } = useParams();

  const [shipment, setShipment] = useState(null);
  const [trackingLogs, setTrackingLogs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [toast, setToast] = useState({ message: "", tone: "danger" });

  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  const [isReturnModalOpen, setIsReturnModalOpen] = useState(false);
  const [confirmNote, setConfirmNote] = useState("Barang sudah diterima lengkap.");
  const [returnNote, setReturnNote] = useState("");
  const [isActionLoading, setIsActionLoading] = useState(false);

  async function fetchDetail({ silent = false } = {}) {
    if (!id) return;

    if (silent) {
      setIsRefreshing(true);
    } else {
      setIsLoading(true);
    }

    setErrorMessage("");

    try {
      const [detailResponse, trackingResponse] = await Promise.allSettled([
        axiosInstance.get(`/shipments/${id}/detail`),
        axiosInstance.get(`/shipments/${id}/tracking`),
      ]);

      if (detailResponse.status === "rejected") {
        throw detailResponse.reason;
      }

      const detail = resolveShipmentResponse(detailResponse.value?.data);
      const tracking =
        trackingResponse.status === "fulfilled"
          ? normalizeTrackingData(trackingResponse.value?.data, detail)
          : normalizeTrackingData(null, detail);

      setShipment(detail);
      setTrackingLogs(tracking);
    } catch (error) {
      setErrorMessage(error?.response?.data?.message || error?.message || "Gagal memuat detail incoming shipment.");
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchDetail();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const statusMeta = getStatusMeta(shipment?.status);
  const StatusIcon = statusMeta.icon;
  const items = Array.isArray(shipment?.items) ? shipment.items : [];
  const deliveryProofs = Array.isArray(shipment?.deliveryProofs) ? shipment.deliveryProofs : [];

  const tracking = useMemo(() => {
    if (trackingLogs.length > 0) return trackingLogs;
    if (Array.isArray(shipment?.trackingLogs)) return shipment.trackingLogs;
    return [];
  }, [trackingLogs, shipment]);

  const isConfirmDisabled = !canConfirmShipment(shipment) || isActionLoading;
  const isReturnDisabled = !canCreateReturnShipment(shipment) || isActionLoading;

  async function handleConfirmReceived() {
    if (!shipment) return;

    setIsActionLoading(true);
    setToast({ message: "", tone: "danger" });

    try {
      const response = await axiosInstance.post(`/shipments/${shipment.id}/confirm-received`, {
        notes: confirmNote.trim() || "Shipment dikonfirmasi diterima.",
      });

      setShipment(resolveShipmentResponse(response.data));
      setIsConfirmModalOpen(false);
      setToast({ message: "Shipment berhasil dikonfirmasi selesai.", tone: "success" });
      await fetchDetail({ silent: true });
    } catch (error) {
      setToast({
        message:
          error?.response?.data?.message ||
          "Shipment belum bisa dikonfirmasi. Pastikan shipment sudah berada di tujuan dan tidak ada box/trip aktif.",
        tone: "danger",
      });
    } finally {
      setIsActionLoading(false);
    }
  }

  async function handleCreateReturnShipment() {
    if (!shipment) return;

    setIsActionLoading(true);
    setToast({ message: "", tone: "danger" });

    try {
      const payload = {
        sender_name: shipment.recipient_name || undefined,
        sender_phone: shipment.recipient_phone || null,
        recipient_name: shipment.sender_name || undefined,
        recipient_phone: shipment.sender_phone || null,
        notes: returnNote.trim() || `Return shipment dari ${shipment.code}`,
        items: items.map((item) => ({
          item_name: item.item_name,
          quantity: Number(item.quantity) || 1,
          description: item.description || null,
          img_item_url: item.img_item_url || null,
        })),
      };

      const response = await axiosInstance.post(`/shipments/${shipment.id}/create-return`, payload);
      const returnShipment = resolveShipmentResponse(response.data);

      setIsReturnModalOpen(false);
      setToast({ message: "Shipment balik berhasil dibuat.", tone: "success" });

      if (returnShipment?.id) {
        navigate(`/user/shipments/${returnShipment.id}`);
        return;
      }

      await fetchDetail({ silent: true });
    } catch (error) {
      setToast({
        message:
          error?.response?.data?.message ||
          "Shipment balik gagal dibuat. Pastikan shipment sudah tiba dan belum pernah dibuatkan return.",
        tone: "danger",
      });
    } finally {
      setIsActionLoading(false);
    }
  }

  return (
    <MainLayout navItems={NAV_ITEMS_USER} greeting={<Greeting />}>
      <div className="min-vh-100 min-vh-md-auto pb-5 pb-md-0">
        <AppToast message={toast.message} tone={toast.tone} onClose={() => setToast({ message: "", tone: "danger" })} />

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

              <p className="body-font mb-1" style={{ color: "var(--airmail-ink)", opacity: 0.65, fontSize: "0.8rem" }}>
                Incoming shipment / {id}
                {isRefreshing ? " · memperbarui..." : ""}
              </p>

              <div className="d-flex align-items-center gap-2 flex-wrap">
                <h1 className="header-font fw-bold mb-0" style={{ color: "var(--airmail-ink)", fontSize: "1.35rem" }}>
                  {safeText(shipment?.code, "Incoming Shipment")}
                </h1>

                {shipment && (
                  <span className={`status-stamp status-stamp--${statusMeta.variant}`}>{statusMeta.label}</span>
                )}
              </div>
            </div>

            <div className="d-none d-md-flex align-items-center gap-2">
              {shipment?.is_round_trip && (
                <button
                  type="button"
                  disabled={isReturnDisabled}
                  onClick={() => setIsReturnModalOpen(true)}
                  className="btn d-flex align-items-center justify-content-center gap-2 fw-semibold"
                  style={{
                    border: "1px solid var(--airmail-pale)",
                    color: "var(--airmail-ink)",
                    borderRadius: 6,
                    padding: "0.7rem 1rem",
                    fontSize: "0.84rem",
                    opacity: isReturnDisabled ? 0.55 : 1,
                  }}
                >
                  <RotateCcw size={16} />
                  Kirim Balik
                </button>
              )}

              <button
                type="button"
                disabled={isConfirmDisabled}
                onClick={() => setIsConfirmModalOpen(true)}
                className="btn d-flex align-items-center justify-content-center gap-2 fw-semibold"
                style={{
                  backgroundColor: "var(--airmail-mid)",
                  color: "var(--airmail-white)",
                  borderRadius: 6,
                  border: "none",
                  padding: "0.7rem 1rem",
                  fontSize: "0.84rem",
                  opacity: isConfirmDisabled ? 0.6 : 1,
                }}
              >
                <CheckCircle2 size={16} />
                {isConfirmDisabled ? "Sudah Di konfirmasi" : "Konfirmasi Sampai"}
              </button>
            </div>
          </div>

          {isLoading && <LoadingState />}

          {!isLoading && errorMessage && <ErrorState message={errorMessage} onRetry={() => fetchDetail()} />}

          {!isLoading && !errorMessage && !shipment && <EmptyState />}

          {!isLoading && !errorMessage && shipment && (
            <>
              <div className="row g-4">
                <div className="col-12 col-lg-8">
                  <div className="d-flex flex-column gap-3">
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
                          <ArrowRight size={22} color="var(--airmail-ink)" style={{ opacity: 0.45 }} />
                        </div>

                        <div className="col-12 col-md-5">
                          <RoutePoint title="TUJUAN" location={shipment.destinationLocation} />
                        </div>
                      </div>

                      <div className="mt-3">
                        <RoutePoint title="POSISI SAAT INI" location={shipment.currentLocation} isCurrent />
                      </div>
                    </SoftCard>

                    <SoftCard>
                      <SectionTitle
                        icon={UserRound}
                        title="Pengirim & Penerima"
                        description="Informasi singkat pihak yang terkait dengan incoming shipment."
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
                        icon={Clock3}
                        title="Tracking Shipment"
                        description="Riwayat aktivitas dan aktor yang terlibat dalam shipment ini."
                        action={
                          <button
                            type="button"
                            onClick={() => navigate(`/user/tracking/${shipment.id}`)}
                            className="btn d-flex align-items-center gap-1 fw-semibold flex-shrink-0"
                            style={{
                              color: "var(--airmail-mid)",
                              border: "none",
                              background: "transparent",
                              fontSize: "0.78rem",
                              padding: "0.3rem 0.4rem",
                            }}
                          >
                            Detail
                            <ArrowRight size={14} />
                          </button>
                        }
                      />

                      {tracking.length === 0 && (
                        <p
                          className="body-font mb-0 text-center py-3"
                          style={{
                            color: "var(--airmail-ink)",
                            opacity: 0.55,
                            fontSize: "0.84rem",
                          }}
                        >
                          Tracking belum tersedia.
                        </p>
                      )}

                      {tracking.map((log, index) => (
                        <TrackingItem
                          key={log.id || index}
                          log={log}
                          isLast={index === tracking.length - 1}
                          shipment={shipment}
                        />
                      ))}
                    </SoftCard>
                  </div>
                </div>

                <div className="col-12 col-lg-4">
                  <div className="position-sticky" style={{ top: 24 }}>
                    <SoftCard>
                      <div className="airmail-stripe mb-3" style={{ height: 6, borderRadius: 999 }} />

                      <h2
                        className="header-font fw-bold mb-2"
                        style={{ color: "var(--airmail-ink)", fontSize: "1.05rem" }}
                      >
                        Ringkasan Incoming
                      </h2>

                      <p
                        className="body-font mb-3"
                        style={{ color: "var(--airmail-ink)", opacity: 0.62, fontSize: "0.8rem" }}
                      >
                        Halaman ini hanya menampilkan incoming shipment. QR sengaja tidak ditampilkan di sisi penerima.
                      </p>

                      <div className="d-flex flex-column gap-2">
                        <InfoRow label="KODE SHIPMENT" value={shipment.code} />
                        <InfoRow label="DIBUAT" value={formatDate(shipment.created_at)} />
                        <InfoRow label="DIPERBARUI" value={formatDate(shipment.updated_at)} />
                        <InfoRow label="CATATAN" value={shipment.notes || "Tidak ada catatan."} />
                        <InfoRow label="BUKTI TERIMA" value={`${deliveryProofs.length} bukti`} />
                      </div>
                    </SoftCard>

                    <SoftCard className="mt-3 d-none">
                      <SectionTitle
                        icon={Box}
                        title="Info Operasional"
                        description="Box dan trip aktif jika shipment masih dalam proses."
                      />

                      <div className="d-flex flex-column gap-2">
                        <InfoRow label="BOX SAAT INI" value={shipment.currentBox?.code || "Belum masuk box"} />
                        <InfoRow label="STATUS BOX" value={shipment.currentBox?.status || "Belum tersedia"} />
                        <InfoRow
                          label="DRIVER TRIP"
                          value={shipment.currentDriverTrip?.code || "Belum ada driver trip"}
                        />
                        <InfoRow label="STATUS TRIP" value={shipment.currentDriverTrip?.status || "Belum tersedia"} />
                      </div>
                    </SoftCard>

                    <div className="d-flex flex-column gap-2 mt-3">
                      <button
                        type="button"
                        disabled={isConfirmDisabled}
                        onClick={() => setIsConfirmModalOpen(true)}
                        className="btn d-flex align-items-center justify-content-center gap-2 w-100 fw-semibold"
                        style={{
                          backgroundColor: "var(--airmail-mid)",
                          color: "var(--airmail-white)",
                          borderRadius: 6,
                          border: "none",
                          minHeight: 46,
                          fontSize: "0.86rem",
                          opacity: isConfirmDisabled ? 0.6 : 1,
                        }}
                      >
                        <CheckCircle2 size={16} />
                        {isConfirmDisabled ? "Sudah Di konfirmasi" : "Konfirmasi Sampai"}
                      </button>

                      {shipment.is_round_trip && (
                        <button
                          type="button"
                          disabled={isReturnDisabled}
                          onClick={() => setIsReturnModalOpen(true)}
                          className="btn d-flex align-items-center justify-content-center gap-2 w-100 fw-semibold"
                          style={{
                            border: "1px solid var(--airmail-pale)",
                            color: "var(--airmail-ink)",
                            borderRadius: 6,
                            minHeight: 46,
                            fontSize: "0.86rem",
                            opacity: isReturnDisabled ? 0.55 : 1,
                          }}
                        >
                          <RotateCcw size={16} />
                          Kirim Balik
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>

        {isConfirmModalOpen && (
          <ConfirmReceivedModal
            shipment={shipment}
            note={confirmNote}
            onChangeNote={setConfirmNote}
            onClose={() => setIsConfirmModalOpen(false)}
            onConfirm={handleConfirmReceived}
            isLoading={isActionLoading}
          />
        )}

        {isReturnModalOpen && (
          <ReturnShipmentModal
            shipment={shipment}
            note={returnNote}
            onChangeNote={setReturnNote}
            onClose={() => setIsReturnModalOpen(false)}
            onConfirm={handleCreateReturnShipment}
            isLoading={isActionLoading}
          />
        )}
      </div>
    </MainLayout>
  );
}
