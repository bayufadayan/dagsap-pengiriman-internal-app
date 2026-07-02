import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Box,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Download,
  FileImage,
  Loader2,
  MapPin,
  MessageSquareWarning,
  Package,
  PackageCheck,
  Printer,
  QrCode,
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

function getEventMeta(eventType) {
  const normalizedType = String(eventType || "").toLowerCase();

  const map = {
    created: {
      label: "Shipment dibuat",
      icon: Package,
      description: "Request shipment dibuat oleh pengirim.",
    },
    scanned_by_origin_pic: {
      label: "Discanned PIC asal",
      icon: PackageSearchIcon,
      description: "Shipment discan oleh PIC di lokasi asal.",
    },
    added_to_box: {
      label: "Proses Packing", //Masuk Box
      icon: Box,
      description: "Shipment dimasukkan ke dalam box.",
    },
    re_added_to_box: {
      label: "Masuk ulang ke box",
      icon: Box,
      description: "Shipment dimasukkan kembali ke box.",
    },
    box_locked: {
      label: "Menunggu Pengiriman", //Box dikunci
      icon: Box,
      description: "Box shipment sudah dikunci oleh PIC.",
    },
    pickup_scanned_by_driver: {
      label: "Pickup driver",
      icon: Truck,
      description: "Driver melakukan scan pickup.",
    },
    driver_destination_set: {
      label: "Tujuan driver diset",
      icon: MapPin,
      description: "Tujuan perjalanan driver ditentukan.",
    },
    departed: {
      label: "Dalam Pengiriman Driver", //Driver berangkat
      icon: Truck,
      description: "Trip driver mulai berjalan.",
    },
    arrived_at_location: {
      label: "Tiba di lokasi",
      icon: MapPin,
      description: "Shipment tiba di lokasi transit atau tujuan.",
    },
    scanned_by_pic_at_location: {
      label: "Discanned PIC lokasi",
      icon: PackageCheck,
      description: "Shipment discan oleh PIC di lokasi saat ini.",
    },
    sorted_at_location: {
      label: "Disortir di lokasi",
      icon: Package,
      description: "Shipment sedang disortir di lokasi.",
    },
    forwarded_to_next_box: {
      label: "Diteruskan ke box lain",
      icon: Box,
      description: "Shipment diteruskan ke proses box berikutnya.",
    },
    arrived_at_destination: {
      label: "Tiba di tujuan",
      icon: MapPin,
      description: "Shipment tiba di lokasi tujuan.",
    },
    handed_to_recipient: {
      label: "Diserahkan ke penerima",
      icon: UserRound,
      description: "Shipment sudah diserahkan kepada penerima.",
    },
    confirmed_by_recipient: {
      label: "Dikonfirmasi penerima",
      icon: CheckCircle2,
      description: "Penerima mengonfirmasi shipment diterima.",
    },
    return_requested: {
      label: "Retur diminta",
      icon: RotateCcw,
      description: "Permintaan return shipment dibuat.",
    },
    return_shipment_created: {
      label: "Return shipment dibuat",
      icon: RotateCcw,
      description: "Shipment pengembalian dibuat dari shipment utama.",
    },
    complaint_created: {
      label: "Komplain dibuat",
      icon: MessageSquareWarning,
      description: "Komplain dibuat untuk shipment ini.",
    },
    status_changed: {
      label: "Status berubah",
      icon: Clock3,
      description: "Status shipment diperbarui.",
    },
    cancelled: {
      label: "Shipment dibatalkan",
      icon: XCircle,
      description: "Shipment dibatalkan dan tidak dilanjutkan.",
      isDanger: true,
    },
  };

  return (
    map[normalizedType] || {
      label: normalizedType ? normalizedType.replaceAll("_", " ") : "Aktivitas shipment",
      icon: Clock3,
      description: "Aktivitas tercatat pada shipment.",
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

  const destinationId =
    shipment?.destination_location_id || shipment?.destinationLocation?.id || null;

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

function PackageSearchIcon(props) {
  return <PackageCheck {...props} />;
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

function escapeHtml(value) {
  return String(safeText(value, ""))
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function getApiOrigin() {
  const baseUrl = import.meta.env.VITE_API_BASE_URL || window.location.origin;
  return baseUrl.replace(/\/api\/?$/i, "").replace(/\/$/, "");
}

function resolveAssetUrl(url) {
  if (!url) return "";
  if (/^https?:\/\//i.test(url)) return url;

  const baseUrl = getApiOrigin();

  try {
    return new URL(url.startsWith("/") ? url : `/${url}`, baseUrl).href;
  } catch {
    return url;
  }
}

function normalizeLocation(location) {
  if (!location) return null;
  if (typeof location === "string") return { name: location };
  return location;
}

function getLocationName(location) {
  const normalizedLocation = normalizeLocation(location);
  return safeText(normalizedLocation?.name);
}

function getLocationSubtitle(location) {
  const normalizedLocation = normalizeLocation(location);
  const codeAndType = [normalizedLocation?.code, normalizedLocation?.type]
    .filter(Boolean)
    .join(" · ");

  return codeAndType || normalizedLocation?.address || "Tidak ada detail lokasi";
}

function getTrackingLogs(shipment, trackingResponse) {
  if (Array.isArray(trackingResponse?.timeline)) return trackingResponse.timeline;
  if (Array.isArray(trackingResponse?.data?.timeline)) return trackingResponse.data.timeline;
  if (Array.isArray(shipment?.trackingLogs)) return shipment.trackingLogs;
  return [];
}

function canShowCancelButton(status) {
  const normalizedStatus = String(status || "").toLowerCase();

  return ![
    "cancelled",
    "completed",
    "confirmed",
    "delivered",
    "returning",
    "return_requested",
  ].includes(normalizedStatus);
}

function canAttemptCancel(status) {
  const normalizedStatus = String(status || "").toLowerCase();

  return ["pending", "at_origin", "boxed", "ready_for_pickup"].includes(normalizedStatus);
}

async function downloadFileFromUrl(url, filename) {
  if (!url) return;

  try {
    const response = await fetch(url);
    const blob = await response.blob();
    const objectUrl = URL.createObjectURL(blob);

    const anchor = document.createElement("a");
    anchor.href = objectUrl;
    anchor.download = filename;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);

    URL.revokeObjectURL(objectUrl);
  } catch {
    window.open(url, "_blank", "noopener,noreferrer");
  }
}

function buildPrintHtml(shipment, qrUrl) {
  const items = Array.isArray(shipment?.items) ? shipment.items : [];

  return `
    <!doctype html>
    <html>
      <head>
        <title>QR Shipment ${escapeHtml(shipment?.code)}</title>
        <style>
          * { box-sizing: border-box; }
          body {
            font-family: Arial, sans-serif;
            color: #1a2b4c;
            margin: 0;
            padding: 28px;
            background: #ffffff;
          }
          .sheet {
            border: 1px solid #dbe7f5;
            border-radius: 12px;
            overflow: hidden;
            max-width: 760px;
            margin: 0 auto;
          }
          .stripe {
            height: 8px;
            background: repeating-linear-gradient(
              135deg,
              #1a2b4c 0 14px,
              #ffffff 14px 24px,
              #2563eb 24px 38px,
              #ffffff 38px 48px
            );
          }
          .content { padding: 24px; }
          .header {
            display: flex;
            justify-content: space-between;
            gap: 24px;
            align-items: flex-start;
            border-bottom: 1px solid #dbe7f5;
            padding-bottom: 18px;
            margin-bottom: 18px;
          }
          h1 { margin: 0 0 6px; font-size: 22px; }
          .code { font-size: 12px; letter-spacing: 1.4px; text-transform: uppercase; color: #2563eb; font-weight: 700; }
          .qr {
            width: 180px;
            height: 180px;
            border: 1px dashed #2563eb;
            border-radius: 10px;
            display: flex;
            align-items: center;
            justify-content: center;
            flex-shrink: 0;
            overflow: hidden;
          }
          .qr img { width: 160px; height: 160px; object-fit: contain; }
          .grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px; }
          .box {
            border: 1px solid #dbe7f5;
            border-radius: 8px;
            padding: 12px;
            min-height: 64px;
          }
          .label { font-size: 10px; letter-spacing: 1px; text-transform: uppercase; opacity: .65; font-weight: 700; margin-bottom: 4px; }
          .value { font-size: 13px; font-weight: 700; }
          .muted { font-size: 12px; opacity: .7; margin-top: 3px; }
          .items { margin-top: 16px; }
          .item { border-top: 1px solid #dbe7f5; padding: 10px 0; font-size: 13px; }
          @media print {
            body { padding: 0; }
            .sheet { border-radius: 0; border: none; }
          }
        </style>
      </head>
      <body>
        <div class="sheet">
          <div class="stripe"></div>
          <div class="content">
            <div class="header">
              <div>
                <div class="code">${escapeHtml(shipment?.code)}</div>
                <h1>QR Shipment</h1>
                <div class="muted">Cetak ini untuk kebutuhan scan dan identifikasi shipment.</div>
              </div>
              <div class="qr">
                ${qrUrl ? `<img src="${escapeHtml(qrUrl)}" alt="QR Shipment" />` : `<div class="code">${escapeHtml(shipment?.code)}</div>`}
              </div>
            </div>

            <div class="grid">
              <div class="box">
                <div class="label">Asal</div>
                <div class="value">${escapeHtml(getLocationName(shipment?.originLocation))}</div>
                <div class="muted">${escapeHtml(getLocationSubtitle(shipment?.originLocation))}</div>
              </div>
              <div class="box">
                <div class="label">Tujuan</div>
                <div class="value">${escapeHtml(getLocationName(shipment?.destinationLocation))}</div>
                <div class="muted">${escapeHtml(getLocationSubtitle(shipment?.destinationLocation))}</div>
              </div>
              <div class="box">
                <div class="label">Pengirim</div>
                <div class="value">${escapeHtml(shipment?.sender_name)}</div>
                <div class="muted">${escapeHtml(shipment?.sender_phone)}</div>
              </div>
              <div class="box">
                <div class="label">Penerima</div>
                <div class="value">${escapeHtml(shipment?.recipient_name)}</div>
                <div class="muted">${escapeHtml(shipment?.recipient_phone)}</div>
              </div>
            </div>

            <div class="items">
              <div class="label">Daftar Barang</div>
              ${
                items.length
                  ? items
                      .map(
                        (item, index) => `
                          <div class="item">
                            <strong>${String(index + 1).padStart(2, "0")}. ${escapeHtml(item?.item_name)}</strong>
                            <div class="muted">Qty ${escapeHtml(item?.quantity || 0)}${item?.description ? ` · ${escapeHtml(item.description)}` : ""}</div>
                          </div>
                        `,
                      )
                      .join("")
                  : `<div class="item muted">Tidak ada item.</div>`
              }
            </div>
          </div>
        </div>
        <script>
          window.onload = function () {
            setTimeout(function () {
              window.print();
              window.close();
            }, 350);
          };
        </script>
      </body>
    </html>
  `;
}

function printShipmentQr(shipment) {
  if (!shipment) return;

  const qrUrl = resolveAssetUrl(shipment?.img_qrcode_url);
  const printWindow = window.open("", "_blank", "width=860,height=720");

  if (!printWindow) return;

  printWindow.document.open();
  printWindow.document.write(buildPrintHtml(shipment, qrUrl));
  printWindow.document.close();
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
            className="body-font text-truncate"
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

function TrackingTimelineItem({ log, isLast, shipment }) {
  const meta = getEventMeta(log?.event_type);
  const Icon = meta.icon;
  const statusMeta = getStatusMeta(log?.shipment_status);
  const locationName = getLocationName(log?.location);
  const actorName = log?.actor?.name || log?.actor_name;

  // [BARU] Override label default dengan label lokasi (Transit/Sampai Tujuan) jika relevan
  const arrivalLabel = getArrivalLocationLabel(log, shipment);
  const displayLabel = arrivalLabel || meta.label;

  return (
    <div className="d-flex gap-3">
      <div className="d-flex flex-column align-items-center">
        <div
          className="d-flex align-items-center justify-content-center"
          style={{
            width: 30,
            height: 30,
            borderRadius: 999,
            backgroundColor: meta.isDanger ? "rgba(200, 72, 42, 0.1)" : "var(--airmail-pale)",
            color: meta.isDanger ? "#c8482a" : "var(--airmail-ink)",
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

      <div className="pb-3" style={{ minWidth: 0 }}>
        <div className="d-flex align-items-center gap-2 flex-wrap mb-1">
          <div
            className="body-font fw-semibold"
            style={{ color: "var(--airmail-ink)", fontSize: "0.84rem" }}
          >
            {displayLabel}
          </div>

          <span className={`status-stamp status-stamp--${statusMeta.variant}`}>
            {statusMeta.label}
          </span>
        </div>

        <div
          className="body-font"
          style={{ color: "var(--airmail-ink)", opacity: 0.62, fontSize: "0.76rem" }}
        >
          {safeText(log?.notes, meta.description)}
        </div>

        <div className="tracking-code mt-1">
          {formatDate(log?.created_at)}
          {locationName !== "-" ? ` · ${locationName}` : ""}
          {actorName ? ` · ${actorName}` : ""}
        </div>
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
              proof?.receiver_name || proof?.uploadedBy?.name || proof?.createdBy?.name,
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

function ModalShell({ children, maxWidth = 520 }) {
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
          maxWidth,
          borderRadius: 10,
          border: "1px solid var(--airmail-pale)",
          overflow: "hidden",
        }}
      >
        <div className="airmail-stripe" style={{ height: 6 }} />
        {children}
      </div>
    </div>
  );
}

function QrModal({ shipment, onClose, onDownload, onPrint }) {
  const qrUrl = resolveAssetUrl(shipment?.img_qrcode_url);
  const items = Array.isArray(shipment?.items) ? shipment.items : [];

  return (
    <ModalShell maxWidth={620}>
      <div className="p-3 p-md-4">
        <div className="d-flex align-items-start justify-content-between gap-3 mb-3">
          <SectionTitle
            icon={QrCode}
            title="Detail QR Code"
            description="QR dan informasi ringkas untuk kebutuhan print atau scan."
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

        <div className="row g-3">
          <div className="col-12 col-md-5">
            <div
              className="d-flex align-items-center justify-content-center h-100"
              style={{
                border: "1px dashed var(--airmail-mid)",
                borderRadius: 10,
                minHeight: 240,
                backgroundColor: "rgba(234, 241, 251, 0.35)",
              }}
            >
              {qrUrl ? (
                <img
                  src={qrUrl}
                  alt={`QR Code ${shipment?.code || "shipment"}`}
                  style={{ width: 190, height: 190, objectFit: "contain" }}
                />
              ) : (
                <div className="text-center">
                  <QrCode size={82} color="var(--airmail-ink)" strokeWidth={1.55} />
                  <div className="tracking-code mt-2">{safeText(shipment?.code)}</div>
                </div>
              )}
            </div>
          </div>

          <div className="col-12 col-md-7">
            <div className="d-flex flex-column gap-2">
              <InfoRow label="KODE" value={shipment?.code} />
              <InfoRow label="ASAL" value={getLocationName(shipment?.originLocation)} />
              <InfoRow label="TUJUAN" value={getLocationName(shipment?.destinationLocation)} />
              <InfoRow label="PENGIRIM" value={shipment?.sender_name} />
              <InfoRow label="PENERIMA" value={shipment?.recipient_name} />
            </div>
          </div>
        </div>

        <div className="mt-3">
          <div className="tracking-code mb-2">DAFTAR BARANG</div>
          <div className="d-flex flex-column gap-2" style={{ maxHeight: 190, overflowY: "auto" }}>
            {items.length === 0 && (
              <p
                className="body-font mb-0 text-center py-3"
                style={{ color: "var(--airmail-ink)", opacity: 0.55, fontSize: "0.84rem" }}
              >
                Tidak ada item.
              </p>
            )}

            {items.map((item, index) => (
              <div key={item.id || index} className="tracking-row">
                <div
                  className="body-font fw-semibold"
                  style={{ color: "var(--airmail-ink)", fontSize: "0.84rem" }}
                >
                  {String(index + 1).padStart(2, "0")}. {safeText(item?.item_name)}
                </div>
                <div
                  className="body-font"
                  style={{ color: "var(--airmail-ink)", opacity: 0.58, fontSize: "0.76rem" }}
                >
                  Qty {safeText(item?.quantity, 0)}
                  {item?.description ? ` · ${item.description}` : ""}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="d-flex flex-column flex-md-row gap-2 mt-4">
          <button
            type="button"
            disabled={!qrUrl}
            onClick={onDownload}
            className="btn d-flex align-items-center justify-content-center gap-2 fw-semibold w-100"
            style={{
              border: "1px solid var(--airmail-pale)",
              color: "var(--airmail-ink)",
              borderRadius: 6,
              minHeight: 46,
              fontSize: "0.84rem",
              opacity: qrUrl ? 1 : 0.55,
            }}
          >
            <Download size={16} />
            Download QR
          </button>

          <button
            type="button"
            onClick={onPrint}
            className="btn d-flex align-items-center justify-content-center gap-2 fw-semibold w-100"
            style={{
              backgroundColor: "var(--airmail-mid)",
              color: "var(--airmail-white)",
              borderRadius: 6,
              border: "none",
              minHeight: 46,
              fontSize: "0.84rem",
            }}
          >
            <Printer size={16} />
            Print QR
          </button>
        </div>
      </div>
    </ModalShell>
  );
}

function CancelConfirmModal({ reason, onChangeReason, onClose, onConfirm, isSubmitting }) {
  return (
    <ModalShell maxWidth={480}>
      <div className="p-3 p-md-4">
        <div className="d-flex align-items-start justify-content-between gap-3 mb-3">
          <SectionTitle
            icon={XCircle}
            title="Batalkan Shipment"
            description="Shipment yang dibatalkan tidak akan dilanjutkan ke proses berikutnya."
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

        <label
          className="body-font fw-semibold mb-1"
          style={{ color: "var(--airmail-ink)", fontSize: "0.78rem" }}
        >
          Alasan pembatalan
        </label>
        <textarea
          value={reason}
          onChange={(event) => onChangeReason(event.target.value)}
          placeholder="Contoh: Data salah / pengiriman tidak jadi dilakukan."
          className="form-control body-font"
          style={{
            minHeight: 98,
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
            disabled={isSubmitting}
            className="btn fw-semibold w-100"
            style={{
              border: "1px solid var(--airmail-pale)",
              color: "var(--airmail-ink)",
              borderRadius: 6,
              minHeight: 46,
              fontSize: "0.84rem",
            }}
          >
            Batal
          </button>

          <button
            type="button"
            onClick={onConfirm}
            disabled={isSubmitting || !reason.trim()}
            className="btn d-flex align-items-center justify-content-center gap-2 fw-semibold w-100"
            style={{
              backgroundColor: "#c8482a",
              color: "#fff",
              borderRadius: 6,
              border: "none",
              minHeight: 46,
              fontSize: "0.84rem",
              opacity: isSubmitting || !reason.trim() ? 0.62 : 1,
            }}
          >
            {isSubmitting && <Loader2 size={16} className="spin" />}
            Ya, Batalkan
          </button>
        </div>
      </div>
    </ModalShell>
  );
}

function CannotCancelModal({ message, onClose }) {
  return (
    <ModalShell maxWidth={440}>
      <div className="p-3 p-md-4 text-center">
        <div
          className="d-inline-flex align-items-center justify-content-center mb-3"
          style={{
            width: 54,
            height: 54,
            borderRadius: 12,
            backgroundColor: "rgba(200, 72, 42, 0.1)",
            color: "#c8482a",
          }}
        >
          <AlertCircle size={25} />
        </div>

        <h2
          className="header-font fw-bold mb-2"
          style={{ color: "var(--airmail-ink)", fontSize: "1.08rem" }}
        >
          Shipment Tidak Bisa Dibatalkan
        </h2>

        <p
          className="body-font mb-4"
          style={{ color: "var(--airmail-ink)", opacity: 0.64, fontSize: "0.86rem" }}
        >
          {message ||
            "Shipment sudah masuk ke proses operasional lanjutan, sehingga tidak bisa dibatalkan."}
        </p>

        <button
          type="button"
          onClick={onClose}
          className="btn fw-semibold w-100"
          style={{
            backgroundColor: "var(--airmail-mid)",
            color: "var(--airmail-white)",
            borderRadius: 6,
            border: "none",
            minHeight: 46,
            fontSize: "0.86rem",
          }}
        >
          Mengerti
        </button>
      </div>
    </ModalShell>
  );
}

function ToastMessage({ type = "error", message, onClose }) {
  if (!message) return null;

  const isError = type === "error";

  return (
    <div
      className="position-fixed end-0 top-0 m-3"
      style={{ zIndex: 1060, maxWidth: 360, width: "calc(100% - 2rem)" }}
    >
      <div
        className="d-flex align-items-start gap-2"
        style={{
          backgroundColor: "#fff",
          border: `1px solid ${isError ? "rgba(200, 72, 42, 0.25)" : "var(--airmail-pale)"}`,
          borderRadius: 10,
          padding: "0.85rem",
          boxShadow: "0 10px 28px rgba(26,43,76,0.1)",
        }}
      >
        <AlertCircle size={18} color={isError ? "#c8482a" : "var(--airmail-mid)"} />
        <div
          className="body-font flex-grow-1"
          style={{ color: "var(--airmail-ink)", fontSize: "0.84rem" }}
        >
          {message}
        </div>
        <button
          type="button"
          onClick={onClose}
          className="btn p-0"
          style={{ color: "var(--airmail-ink)", opacity: 0.55 }}
        >
          <X size={16} />
        </button>
      </div>
    </div>
  );
}

export default function DetailShipmentPage() {
  const navigate = useNavigate();
  const { id } = useParams();

  const [shipment, setShipment] = useState(null);
  const [trackingResponse, setTrackingResponse] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const [isQrOpen, setIsQrOpen] = useState(false);
  const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);
  const [isCannotCancelOpen, setIsCannotCancelOpen] = useState(false);
  const [cannotCancelMessage, setCannotCancelMessage] = useState("");
  const [cancelReason, setCancelReason] = useState("");
  const [isCancelling, setIsCancelling] = useState(false);
  const [toast, setToast] = useState("");

  async function fetchShipmentDetail({ silent = false } = {}) {
    if (!id) return;

    try {
      if (silent) {
        setIsRefreshing(true);
      } else {
        setIsLoading(true);
      }

      setErrorMessage("");

      const [detailResult, trackingResult] = await Promise.allSettled([
        axiosInstance.get(`/shipments/${id}/detail`),
        axiosInstance.get(`/shipments/${id}/tracking`),
      ]);

      if (detailResult.status === "rejected") {
        throw detailResult.reason;
      }

      const detailPayload = detailResult.value?.data;
      const detailData = detailPayload?.data || detailPayload || null;

      setShipment(detailData);

      if (trackingResult.status === "fulfilled") {
        setTrackingResponse(trackingResult.value?.data?.data || trackingResult.value?.data || null);
      }
    } catch (error) {
      setErrorMessage(
        error?.response?.data?.message || error?.message || "Gagal memuat detail shipment.",
      );
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchShipmentDetail();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const statusMeta = getStatusMeta(shipment?.status);
  const StatusIcon = statusMeta.icon;

  const items = Array.isArray(shipment?.items) ? shipment.items : [];
  const deliveryProofs = Array.isArray(shipment?.deliveryProofs) ? shipment.deliveryProofs : [];
  const complaints = Array.isArray(shipment?.complaints) ? shipment.complaints : [];

  const trackingLogs = useMemo(() => {
    return getTrackingLogs(shipment, trackingResponse)
      .slice()
      .sort((a, b) => {
        const aTime = new Date(a?.created_at || 0).getTime();
        const bTime = new Date(b?.created_at || 0).getTime();
        return aTime - bTime;
      });
  }, [shipment, trackingResponse]);

  const qrUrl = resolveAssetUrl(shipment?.img_qrcode_url);
  const showCancelButton = canShowCancelButton(shipment?.status);

  function openCancelModal() {
    if (!canAttemptCancel(shipment?.status)) {
      setCannotCancelMessage(
        "Shipment sudah masuk ke proses lanjut. Jika ada masalah, gunakan komplain atau hubungi PIC terkait.",
      );
      setIsCannotCancelOpen(true);
      return;
    }

    setCancelReason("");
    setIsCancelModalOpen(true);
  }

  async function handleCancelShipment() {
    if (!shipment?.id || !cancelReason.trim()) return;

    try {
      setIsCancelling(true);
      await axiosInstance.post(`/shipments/${shipment.id}/cancel`, {
        reason: cancelReason.trim(),
      });

      setIsCancelModalOpen(false);
      setCancelReason("");
      setToast("Shipment berhasil dibatalkan.");
      await fetchShipmentDetail({ silent: true });
    } catch (error) {
      const message = error?.response?.data?.message || "Shipment sudah tidak bisa dibatalkan.";
      setIsCancelModalOpen(false);
      setCannotCancelMessage(message);
      setIsCannotCancelOpen(true);
    } finally {
      setIsCancelling(false);
    }
  }

  async function handleDownloadQr() {
    if (!qrUrl || !shipment) return;
    await downloadFileFromUrl(qrUrl, `${shipment.code || "shipment"}-qr.png`);
  }

  function handlePrintQr() {
    printShipmentQr(shipment);
  }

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
                {isRefreshing ? " · memperbarui..." : ""}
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

            <div className="d-none d-md-flex align-items-center gap-2">
              {showCancelButton && (
                <button
                  type="button"
                  disabled={!shipment || isCancelling}
                  onClick={openCancelModal}
                  className="btn d-flex align-items-center justify-content-center gap-2 fw-semibold"
                  style={{
                    border: "1px solid rgba(200, 72, 42, 0.25)",
                    color: "#c8482a",
                    borderRadius: 6,
                    padding: "0.7rem 1rem",
                    fontSize: "0.86rem",
                    opacity: shipment ? 1 : 0.6,
                  }}
                >
                  <XCircle size={16} />
                  Batalkan
                </button>
              )}

              <button
                type="button"
                disabled={!shipment}
                onClick={() => setIsQrOpen(true)}
                className="btn d-flex align-items-center justify-content-center gap-2 fw-semibold"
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
          </div>

          {isLoading && <LoadingState />}

          {!isLoading && errorMessage && (
            <ErrorState message={errorMessage} onRetry={() => fetchShipmentDetail()} />
          )}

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

                  <div className="d-flex flex-wrap align-items-center gap-2">
                    {shipment.is_round_trip && (
                      <span
                        className="d-inline-flex align-items-center gap-1 body-font fw-semibold"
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

                    <button
                      type="button"
                      onClick={() =>
                        navigate(`/user/tracking/${shipment.id}`, {
                          state: { code: shipment.code },
                        })
                      }
                      className="btn d-flex align-items-center gap-2 fw-semibold"
                      style={{
                        border: "1px solid var(--airmail-pale)",
                        color: "var(--airmail-ink)",
                        borderRadius: 6,
                        minHeight: 38,
                        fontSize: "0.8rem",
                      }}
                    >
                      <Clock3 size={15} />
                      Lihat Tracking Detail
                    </button>
                  </div>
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
                        icon={Clock3}
                        title="Tracking Shipment"
                        description="Riwayat aktivitas shipment dari backend."
                      />

                      {trackingLogs.length === 0 && (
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

                      {trackingLogs.map((log, index) => (
                        <TrackingTimelineItem
                          key={log.id || index}
                          log={log}
                          isLast={index === trackingLogs.length - 1}
                          shipment={shipment}
                        />
                      ))}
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

                    <div className="d-flex d-md-none flex-column gap-2">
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
                        Lihat QR Code
                      </button>

                      {showCancelButton && (
                        <button
                          type="button"
                          onClick={openCancelModal}
                          className="btn d-flex align-items-center justify-content-center gap-2 w-100 fw-semibold"
                          style={{
                            border: "1px solid rgba(200, 72, 42, 0.25)",
                            color: "#c8482a",
                            borderRadius: 6,
                            minHeight: 46,
                            fontSize: "0.86rem",
                          }}
                        >
                          <XCircle size={16} />
                          Batalkan Shipment
                        </button>
                      )}
                    </div>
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

                      <div className="d-flex flex-column gap-2">
                        <button
                          type="button"
                          onClick={() => setIsQrOpen(true)}
                          className="btn d-flex align-items-center justify-content-center gap-2 w-100 fw-semibold"
                          style={{
                            backgroundColor: "var(--airmail-mid)",
                            color: "var(--airmail-white)",
                            borderRadius: 6,
                            border: "none",
                            minHeight: 44,
                            fontSize: "0.84rem",
                          }}
                        >
                          <QrCode size={16} />
                          Buka QR Code
                        </button>

                        <button
                          type="button"
                          disabled={!qrUrl}
                          onClick={handleDownloadQr}
                          className="btn d-flex align-items-center justify-content-center gap-2 w-100 fw-semibold"
                          style={{
                            border: "1px solid var(--airmail-pale)",
                            color: "var(--airmail-ink)",
                            borderRadius: 6,
                            minHeight: 44,
                            fontSize: "0.84rem",
                            opacity: qrUrl ? 1 : 0.55,
                          }}
                        >
                          <Download size={16} />
                          Download QR
                        </button>

                        <button
                          type="button"
                          onClick={handlePrintQr}
                          className="btn d-flex align-items-center justify-content-center gap-2 w-100 fw-semibold"
                          style={{
                            border: "1px solid var(--airmail-pale)",
                            color: "var(--airmail-ink)",
                            borderRadius: 6,
                            minHeight: 44,
                            fontSize: "0.84rem",
                          }}
                        >
                          <Printer size={16} />
                          Print QR
                        </button>
                      </div>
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

        {isQrOpen && shipment && (
          <QrModal
            shipment={shipment}
            onClose={() => setIsQrOpen(false)}
            onDownload={handleDownloadQr}
            onPrint={handlePrintQr}
          />
        )}

        {isCancelModalOpen && (
          <CancelConfirmModal
            reason={cancelReason}
            onChangeReason={setCancelReason}
            onClose={() => setIsCancelModalOpen(false)}
            onConfirm={handleCancelShipment}
            isSubmitting={isCancelling}
          />
        )}

        {isCannotCancelOpen && (
          <CannotCancelModal
            message={cannotCancelMessage}
            onClose={() => setIsCannotCancelOpen(false)}
          />
        )}

        <ToastMessage message={toast} type="info" onClose={() => setToast("")} />
      </div>
    </MainLayout>
  );
}