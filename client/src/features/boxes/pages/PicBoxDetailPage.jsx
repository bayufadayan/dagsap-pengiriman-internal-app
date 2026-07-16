import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Box,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Download,
  FileText,
  ListChecks,
  Loader2,
  LockKeyhole,
  MapPin,
  Package,
  PackagePlus,
  Printer,
  QrCode,
  RefreshCcw,
  ScanLine,
  Trash2,
  Truck,
  Unlock,
  UserRound,
  X,
  XCircle,
} from "lucide-react";

import MainLayout from "@/layouts/MainLayout";
import Greeting from "@/features/dashboard/components/Greeting";
import BoxIllustration from "@/features/dashboard/components/BoxIllustration";
import { NAV_ITEMS_PIC } from "@/lib/constants/navPic";
import axiosInstance from "@/lib/api/axiosInstance";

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

function getErrorMessage(
  error,
  fallback = "Terjadi kesalahan. Silakan coba lagi.",
) {
  return error?.response?.data?.message || error?.message || fallback;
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

function resolveBoxPayload(response) {
  if (!response) return null;
  if (response?.data?.data?.id) return response.data.data;
  if (response?.data?.id) return response.data;
  if (response?.id) return response;
  return response?.data?.data || response?.data || null;
}

function resolveRows(payload) {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.rows)) return payload.rows;
  if (Array.isArray(payload?.data?.rows)) return payload.data.rows;
  if (Array.isArray(payload?.data)) return payload.data;
  return [];
}

function isBoxManagementPath(pathname = "") {
  return /^\/pic\/boxes(?:\/[^/]+)?\/?$/.test(pathname);
}

async function fetchOpenBoxesByLocation(locationId) {
  if (!locationId) return [];

  const firstResponse = await axiosInstance.get("/boxes", {
    params: { page: 1, limit: 100, location_id: locationId, status: "open" },
  });
  const firstPayload = firstResponse.data?.data;
  const rows = resolveRows(firstPayload);
  const totalPage = Number(firstPayload?.pagination?.totalPage || 1);

  if (totalPage > 1) {
    const remainingResponses = await Promise.all(
      Array.from({ length: totalPage - 1 }, (_, index) =>
        axiosInstance.get("/boxes", {
          params: {
            page: index + 2,
            limit: 100,
            location_id: locationId,
            status: "open",
          },
        }),
      ),
    );

    remainingResponses.forEach((response) => {
      rows.push(...resolveRows(response.data?.data));
    });
  }

  const openBoxes = rows.filter(
    (item) => item?.status === "open" && !item?.locked_at,
  );

  const checkedBoxes = await Promise.all(
    openBoxes.map(async (item) => {
      try {
        const response = await axiosInstance.get(
          `/boxes/${item.id}/shipments`,
          {
            params: { active_only: true },
          },
        );
        const shipmentCount = getBoxShipmentsFromResponse(response).length;

        return shipmentCount > 0
          ? { ...item, active_shipments_count: shipmentCount }
          : null;
      } catch {
        return getActiveShipmentCount(item) > 0 ? item : null;
      }
    }),
  );

  return checkedBoxes.filter(Boolean);
}

function getBoxShipmentsFromResponse(response) {
  const data = response?.data?.data || response?.data || response;

  if (Array.isArray(data?.box_shipments)) return data.box_shipments;
  if (Array.isArray(data?.rows)) return data.rows;
  if (Array.isArray(data?.data?.rows)) return data.data.rows;
  if (Array.isArray(data?.data)) return data.data;
  if (Array.isArray(data)) return data;

  return [];
}

function normalizeBoxShipment(entry) {
  const shipment = entry?.shipment || entry;

  return {
    ...shipment,
    boxShipmentId: entry?.id || entry?.boxShipmentId,
    added_at: entry?.added_at || shipment?.added_at,
    removed_at: entry?.removed_at || shipment?.removed_at,
    addedBy: entry?.addedBy || shipment?.addedBy,
  };
}

function getActiveShipmentCount(box, shipments = []) {
  return Number(
    box?.active_shipments_count ??
      box?.shipment_count ??
      box?.shipments_count ??
      box?.box_shipments_count ??
      box?.shipments?.length ??
      shipments.filter((item) => !item.removed_at).length ??
      0,
  );
}

function getStatusMeta(status) {
  const normalized = String(status || "open").toLowerCase();

  const map = {
    open: {
      label: "Open",
      variant: "pending",
      icon: Unlock,
      description: "Box masih bisa menerima dan mengeluarkan shipment.",
    },
    locked: {
      label: "Terkunci",
      variant: "transit",
      icon: LockKeyhole,
      description: "Box sudah dikunci dan siap dihubungkan ke trip driver.",
    },
    picked_up: {
      label: "Dibawa Driver",
      variant: "transit",
      icon: Truck,
      description:
        "Box sudah diambil oleh driver dan tidak bisa diedit dari PIC asal.",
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
      description: "Box dibatalkan dan tidak aktif.",
    },
  };

  return (
    map[normalized] || {
      label: normalized.replaceAll("_", " ") || "-",
      variant: "pending",
      icon: Box,
      description: "Status box belum dikenali tampilan.",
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
    in_transit: { label: "Berjalan", variant: "transit" },
    at_location: { label: "Di Lokasi", variant: "transit" },
    delivered: { label: "Terkirim", variant: "done" },
    confirmed: { label: "Dikonfirmasi", variant: "done" },
    completed: { label: "Selesai", variant: "done" },
    cancelled: { label: "Batal", variant: "urgent" },
  };

  return (
    map[normalized] || {
      label: normalized.replaceAll("_", " "),
      variant: "pending",
    }
  );
}

function downloadAsset(url, filename) {
  if (!url) return;

  const link = document.createElement("a");
  link.href = url;
  link.download = filename || "qrcode.png";
  link.target = "_blank";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

function printQrBox(box, shipments = []) {
  const qrUrl = resolveAssetUrl(box?.img_qrcode_url);
  const popup = window.open("", "_blank", "width=760,height=900");

  if (!popup) return;

  const shipmentRows = shipments
    .map(
      (shipment, index) => `
        <tr>
          <td>${index + 1}</td>
          <td>${safeText(shipment.code)}</td>
          <td>${safeText(shipment.sender_name)}</td>
          <td>${safeText(shipment.recipient_name)}</td>
          <td>${safeText(shipment.destinationLocation?.name || shipment.destination_location)}</td>
        </tr>
      `,
    )
    .join("");

  popup.document.write(`
    <html>
      <head>
        <title>Print QR ${safeText(box?.code, "BOX")}</title>
        <style>
          * { box-sizing: border-box; }
          body { font-family: Arial, sans-serif; color: #1a2b4c; padding: 28px; }
          .page { border: 1px solid #d9e4f5; border-radius: 12px; padding: 24px; }
          .stripe { height: 8px; border-radius: 999px; margin-bottom: 22px; background: repeating-linear-gradient(135deg, #1a2b4c 0 18px, #fff 18px 28px, #2563eb 28px 46px, #fff 46px 56px); }
          .header { display: flex; justify-content: space-between; gap: 24px; align-items: flex-start; }
          h1 { margin: 0 0 8px; font-size: 24px; }
          p { margin: 4px 0; font-size: 13px; color: rgba(26,43,76,.72); }
          .qr { width: 190px; height: 190px; object-fit: contain; border: 1px dashed #2563eb; border-radius: 12px; padding: 12px; }
          .placeholder { width: 190px; height: 190px; border: 1px dashed #2563eb; border-radius: 12px; display: flex; align-items: center; justify-content: center; font-size: 12px; color: rgba(26,43,76,.55); }
          .grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px; margin-top: 18px; }
          .cell { border: 1px solid #eaf1fb; border-radius: 10px; padding: 10px; }
          .label { font-size: 10px; letter-spacing: .12em; text-transform: uppercase; color: rgba(26,43,76,.56); margin-bottom: 4px; }
          .value { font-size: 13px; font-weight: 700; }
          table { width: 100%; border-collapse: collapse; margin-top: 20px; }
          th, td { border-bottom: 1px solid #eaf1fb; padding: 9px; text-align: left; font-size: 12px; }
          th { font-size: 10px; letter-spacing: .1em; text-transform: uppercase; color: rgba(26,43,76,.62); }
          @media print { body { padding: 0; } .page { border: none; } }
        </style>
      </head>
      <body>
        <div class="page">
          <div class="stripe"></div>
          <div class="header">
            <div>
              <p>BOX QR CODE</p>
              <h1>${safeText(box?.code, "Box")}</h1>
              <p>${safeText(box?.location?.name)} · ${safeText(box?.location?.code)}</p>
              <p>${formatDate(box?.box_date)} · ${getStatusMeta(box?.status).label}</p>
            </div>
            ${qrUrl ? `<img class="qr" src="${qrUrl}" alt="QR Box" />` : `<div class="placeholder">QR tidak tersedia</div>`}
          </div>

          <div class="grid">
            <div class="cell"><div class="label">Lokasi</div><div class="value">${safeText(box?.location?.name)}</div></div>
            <div class="cell"><div class="label">Alamat</div><div class="value">${safeText(box?.location?.address)}</div></div>
            <div class="cell"><div class="label">Total Shipment</div><div class="value">${shipments.length} kiriman</div></div>
            <div class="cell"><div class="label">Catatan</div><div class="value">${safeText(box?.notes, "Tidak ada catatan")}</div></div>
          </div>

          <table>
            <thead>
              <tr><th>No</th><th>Kode</th><th>Pengirim</th><th>Penerima</th><th>Tujuan</th></tr>
            </thead>
            <tbody>${shipmentRows || `<tr><td colspan="5">Belum ada shipment.</td></tr>`}</tbody>
          </table>
        </div>
        <script>window.onload = () => { window.print(); }</script>
      </body>
    </html>
  `);

  popup.document.close();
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
            style={{
              color: "var(--airmail-ink)",
              opacity: 0.62,
              fontSize: "0.8rem",
            }}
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
          style={{
            color: "var(--airmail-ink)",
            fontSize: "0.84rem",
            wordBreak: "break-word",
          }}
        >
          {safeText(value)}
        </div>
      </div>
    </div>
  );
}

function StatPill({ icon: Icon, label, value }) {
  return (
    <div
      style={{
        border: "1px solid var(--airmail-pale)",
        borderRadius: 8,
        padding: "0.85rem",
        backgroundColor: "rgba(234, 241, 251, 0.35)",
        height: "100%",
      }}
    >
      <div className="d-flex align-items-center gap-2 mb-2">
        <Icon size={15} color="var(--airmail-ink)" style={{ opacity: 0.72 }} />
        <div className="tracking-code">{label}</div>
      </div>

      <div
        className="header-font fw-bold"
        style={{ color: "var(--airmail-ink)", fontSize: "1.12rem" }}
      >
        {value}
      </div>
    </div>
  );
}

function Toast({ toast, onClose }) {
  if (!toast) return null;

  const isError = toast.type === "error";

  return (
    <div
      className="position-fixed start-50 translate-middle-x px-3"
      style={{ bottom: 86, zIndex: 1100, width: "100%", maxWidth: 460 }}
    >
      <div
        className="d-flex align-items-start justify-content-between gap-3 bg-white"
        style={{
          border: "1px solid var(--airmail-pale)",
          borderLeft: `5px solid ${isError ? "#c8482a" : "var(--airmail-mid)"}`,
          borderRadius: 8,
          padding: "0.9rem",
          boxShadow: "0 16px 38px rgba(26, 43, 76, 0.14)",
        }}
      >
        <div className="d-flex gap-2">
          {isError ? (
            <XCircle size={18} color="#c8482a" />
          ) : (
            <CheckCircle2 size={18} color="var(--airmail-mid)" />
          )}
          <p
            className="body-font mb-0"
            style={{ color: "var(--airmail-ink)", fontSize: "0.84rem" }}
          >
            {toast.message}
          </p>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="btn p-0"
          style={{ color: "var(--airmail-ink)", opacity: 0.6 }}
        >
          <X size={15} />
        </button>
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
          style={{
            color: "var(--airmail-ink)",
            opacity: 0.68,
            fontSize: "0.86rem",
          }}
        >
          Memuat detail box...
        </span>
      </div>
    </SoftCard>
  );
}

function ErrorState({ message, onRetry }) {
  return (
    <SoftCard>
      <div className="text-center py-5">
        <AlertTriangle size={30} color="#c8482a" className="mb-2" />

        <h2
          className="header-font fw-bold mb-1"
          style={{ color: "var(--airmail-ink)", fontSize: "1rem" }}
        >
          Gagal memuat detail box
        </h2>

        <p
          className="body-font mb-3"
          style={{
            color: "var(--airmail-ink)",
            opacity: 0.62,
            fontSize: "0.84rem",
          }}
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
        <Box size={30} color="var(--airmail-ink)" className="mb-2" />
        <h2
          className="header-font fw-bold mb-1"
          style={{ color: "var(--airmail-ink)", fontSize: "1rem" }}
        >
          Detail box tidak ditemukan
        </h2>
        <p
          className="body-font mb-0"
          style={{
            color: "var(--airmail-ink)",
            opacity: 0.62,
            fontSize: "0.84rem",
          }}
        >
          Box mungkin sudah dihapus atau aksesnya belum dibuka untuk PIC.
        </p>
      </div>
    </SoftCard>
  );
}

function ModalShell({
  title,
  description,
  icon: Icon,
  children,
  onClose,
  maxWidth = 520,
}) {
  return (
    <div
      className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center"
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
        <div className="p-3 p-md-4">
          <div className="d-flex align-items-start justify-content-between gap-3 mb-3">
            <SectionTitle icon={Icon} title={title} description={description} />
            <button
              type="button"
              onClick={onClose}
              className="btn d-flex align-items-center justify-content-center flex-shrink-0"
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

          {children}
        </div>
      </div>
    </div>
  );
}

function ConfirmModal({
  title,
  description,
  icon,
  confirmLabel,
  confirmTone = "primary",
  isLoading,
  onConfirm,
  onClose,
  children,
}) {
  const isDanger = confirmTone === "danger";

  return (
    <ModalShell
      title={title}
      description={description}
      icon={icon}
      onClose={onClose}
      maxWidth={500}
    >
      {children}

      <div className="d-flex flex-column flex-md-row gap-2 mt-3">
        <button
          type="button"
          onClick={onClose}
          disabled={isLoading}
          className="btn w-100 fw-semibold"
          style={{
            border: "1px solid var(--airmail-pale)",
            color: "var(--airmail-ink)",
            borderRadius: 6,
            minHeight: 44,
            fontSize: "0.86rem",
          }}
        >
          Batalkan
        </button>

        <button
          type="button"
          onClick={onConfirm}
          disabled={isLoading}
          className="btn w-100 d-flex align-items-center justify-content-center gap-2 fw-semibold"
          style={{
            backgroundColor: isDanger ? "#c8482a" : "var(--airmail-mid)",
            color: "var(--airmail-white)",
            border: "none",
            borderRadius: 6,
            minHeight: 44,
            fontSize: "0.86rem",
            opacity: isLoading ? 0.72 : 1,
          }}
        >
          {isLoading && <Loader2 size={16} className="spin" />}
          {confirmLabel}
        </button>
      </div>
    </ModalShell>
  );
}

function UnlockedBoxLeaveModal({
  boxCount,
  boxCodes,
  isLocking,
  onStay,
  onLeave,
  onLockAndLeave,
}) {
  const isMultiple = boxCount > 1;

  return (
    <ModalShell
      title="Box Belum Dikunci"
      description={
        isMultiple
          ? `${boxCount} box masih berstatus open. Yakin ingin meninggalkan halaman ini?`
          : "Masih ada box yang berstatus open. Yakin ingin meninggalkan halaman ini?"
      }
      icon={AlertTriangle}
      onClose={() => {
        if (!isLocking) onStay();
      }}
      maxWidth={540}
    >
      {boxCodes.length > 0 && (
        <div className="tracking-row mb-3" style={{ borderRadius: 8 }}>
          <div className="tracking-code mb-1">BOX YANG BELUM DIKUNCI</div>
          <div
            className="body-font fw-semibold"
            style={{ color: "var(--airmail-ink)", fontSize: "0.84rem" }}
          >
            {boxCodes.slice(0, 3).join(", ")}
            {boxCodes.length > 3 ? ` +${boxCodes.length - 3} box lain` : ""}
          </div>
        </div>
      )}

      <div
        className="d-flex align-items-start gap-2"
        style={{
          border: "1px solid rgba(200, 72, 42, 0.28)",
          borderRadius: 8,
          padding: "0.85rem",
          backgroundColor: "#fff7f4",
          color: "#9f371f",
        }}
      >
        <AlertTriangle size={18} className="flex-shrink-0 mt-1" />
        <p
          className="body-font mb-0"
          style={{ fontSize: "0.82rem", lineHeight: 1.55 }}
        >
          Jika ditinggalkan, box berisiko terlupa dikunci sehingga driver belum
          dapat melakukan pickup.
        </p>
      </div>

      <div className="d-flex flex-column flex-md-row gap-2 mt-3">
        <button
          type="button"
          onClick={onLeave}
          disabled={isLocking}
          className="btn w-100 fw-semibold"
          style={{
            border: "1px solid var(--airmail-pale)",
            color: "#c8482a",
            borderRadius: 6,
            minHeight: 44,
            fontSize: "0.84rem",
          }}
        >
          Ya, Tinggalkan
        </button>

        <button
          type="button"
          onClick={onLockAndLeave}
          disabled={isLocking}
          className="btn w-100 d-flex align-items-center justify-content-center gap-2 fw-semibold"
          style={{
            backgroundColor: "var(--airmail-mid)",
            color: "var(--airmail-white)",
            border: "none",
            borderRadius: 6,
            minHeight: 44,
            fontSize: "0.84rem",
            opacity: isLocking ? 0.72 : 1,
          }}
        >
          {isLocking ? (
            <Loader2 size={16} className="spin" />
          ) : (
            <LockKeyhole size={16} />
          )}
          {isLocking
            ? "Mengunci Box..."
            : isMultiple
              ? `Kunci Semua Box (${boxCount})`
              : "Kunci Box Sekarang"}
        </button>
      </div>
    </ModalShell>
  );
}

function QrModal({ box, shipments, onClose, onDownload, onPrint }) {
  const qrUrl = resolveAssetUrl(box?.img_qrcode_url);

  return (
    <ModalShell
      title="QR Code Box"
      description="QR box untuk proses pickup, delivery, dan validasi operasional."
      icon={QrCode}
      onClose={onClose}
      maxWidth={560}
    >
      <div className="row g-3 align-items-stretch">
        <div className="col-12 col-md-5">
          <div
            className="d-flex align-items-center justify-content-center h-100"
            style={{
              border: "1px dashed var(--airmail-mid)",
              borderRadius: 10,
              minHeight: 230,
              backgroundColor: "rgba(234, 241, 251, 0.35)",
            }}
          >
            {qrUrl ? (
              <img
                src={qrUrl}
                alt={`QR ${box?.code || "box"}`}
                style={{ width: 190, height: 190, objectFit: "contain" }}
              />
            ) : (
              <div className="text-center">
                <QrCode
                  size={76}
                  color="var(--airmail-ink)"
                  strokeWidth={1.65}
                />
                <div className="tracking-code mt-2">QR tidak tersedia</div>
              </div>
            )}
          </div>
        </div>

        <div className="col-12 col-md-7">
          <div className="d-flex flex-column gap-2">
            <InfoRow icon={Box} label="KODE BOX" value={box?.code} />
            <InfoRow
              icon={MapPin}
              label="LOKASI"
              value={`${safeText(box?.location?.name)} · ${safeText(box?.location?.code)}`}
            />
            <InfoRow
              icon={CalendarDays}
              label="TANGGAL BOX"
              value={formatDate(box?.box_date)}
            />
            <InfoRow
              icon={Package}
              label="TOTAL SHIPMENT"
              value={`${shipments.length} kiriman`}
            />
          </div>
        </div>
      </div>

      <div className="d-flex flex-column flex-md-row gap-2 mt-3">
        <button
          type="button"
          disabled={!qrUrl}
          onClick={onDownload}
          className="btn w-100 d-flex align-items-center justify-content-center gap-2 fw-semibold"
          style={{
            border: "1px solid var(--airmail-pale)",
            color: "var(--airmail-ink)",
            borderRadius: 6,
            minHeight: 44,
            opacity: qrUrl ? 1 : 0.55,
          }}
        >
          <Download size={16} />
          Download QR
        </button>

        <button
          type="button"
          onClick={onPrint}
          className="btn w-100 d-flex align-items-center justify-content-center gap-2 fw-semibold"
          style={{
            backgroundColor: "var(--airmail-mid)",
            color: "var(--airmail-white)",
            border: "none",
            borderRadius: 6,
            minHeight: 44,
          }}
        >
          <Printer size={16} />
          Print QR
        </button>
      </div>
    </ModalShell>
  );
}

function ShipmentRow({
  shipment,
  onDetail,
  onRemove,
  showRemove = true,
  isActionDisabled = false,
}) {
  const meta = getShipmentStatusMeta(shipment?.status);
  const destinationName =
    shipment?.destinationLocation?.name ||
    shipment?.destination_location ||
    shipment?.destination_location_name;

  return (
    <div className="tracking-row" style={{ borderRadius: 8 }}>
      <div className="d-flex align-items-start justify-content-between gap-3">
        <div style={{ minWidth: 0 }}>
          <div className="tracking-code mb-1">{safeText(shipment?.code)}</div>
          <div
            className="body-font fw-semibold mb-1 text-truncate"
            style={{ color: "var(--airmail-ink)", fontSize: "0.88rem" }}
          >
            {safeText(shipment?.sender_name)} →{" "}
            {safeText(shipment?.recipient_name)}
          </div>
          <div
            className="body-font d-flex align-items-center gap-1"
            style={{
              color: "var(--airmail-ink)",
              opacity: 0.62,
              fontSize: "0.78rem",
            }}
          >
            <MapPin size={14} /> Tujuan: {safeText(destinationName)}
          </div>
          {shipment?.added_at && (
            <div className="tracking-code mt-1">
              Masuk: {formatDateTime(shipment.added_at)}
            </div>
          )}
        </div>

        <span className={`status-stamp status-stamp--${meta.variant}`}>
          {meta.label}
        </span>
      </div>

      <div
        className="d-flex flex-wrap gap-2 mt-3 pt-3"
        style={{ borderTop: "1px solid var(--airmail-pale)" }}
      >
        <button
          type="button"
          onClick={onDetail}
          className="btn d-flex align-items-center gap-2 fw-semibold"
          style={{
            border: "1px solid var(--airmail-pale)",
            color: "var(--airmail-ink)",
            borderRadius: 6,
            minHeight: 38,
            fontSize: "0.8rem",
          }}
        >
          <ArrowRight size={14} />
          Detail Shipment
        </button>

        {showRemove && (
          <button
            type="button"
            onClick={onRemove}
            disabled={isActionDisabled}
            className="btn d-flex align-items-center gap-2 fw-semibold"
            style={{
              border: "1px solid var(--airmail-pale)",
              color: "#c8482a",
              borderRadius: 6,
              minHeight: 38,
              fontSize: "0.8rem",
              opacity: isActionDisabled ? 0.5 : 1,
            }}
          >
            <XCircle size={14} />
            Keluarkan
          </button>
        )}
      </div>
    </div>
  );
}

function ShipmentListModal({
  shipments,
  isLocked,
  onDetail,
  onRemove,
  onClose,
}) {
  return (
    <ModalShell
      title="Daftar Shipment Box"
      description={`${shipments.length} shipment aktif yang sedang berada di box ini.`}
      icon={ListChecks}
      onClose={onClose}
      maxWidth={760}
    >
      <div
        className="d-flex flex-column gap-2"
        style={{ maxHeight: "60vh", overflowY: "auto", paddingRight: 4 }}
      >
        {shipments.length === 0 && (
          <div className="text-center py-4">
            <Package
              size={34}
              color="var(--airmail-ink)"
              style={{ opacity: 0.45 }}
            />
            <h3
              className="header-font fw-bold mt-3 mb-1"
              style={{ color: "var(--airmail-ink)", fontSize: "1rem" }}
            >
              Box masih kosong
            </h3>
            <p
              className="body-font mb-0"
              style={{
                color: "var(--airmail-ink)",
                opacity: 0.62,
                fontSize: "0.84rem",
              }}
            >
              Shipment yang discan ke box akan muncul di sini.
            </p>
          </div>
        )}

        {shipments.map((shipment) => (
          <ShipmentRow
            key={shipment.id || shipment.boxShipmentId}
            shipment={shipment}
            onDetail={() => onDetail(shipment)}
            onRemove={() => onRemove(shipment)}
            isActionDisabled={isLocked}
          />
        ))}
      </div>
    </ModalShell>
  );
}

function ScanShipmentModal({ isLoading, onSubmit, onClose }) {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const scanTimerRef = useRef(null);

  const [shipmentCode, setShipmentCode] = useState("");
  const [cameraMessage, setCameraMessage] = useState("");
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [isStartingCamera, setIsStartingCamera] = useState(false);

  const stopCamera = useCallback(() => {
    if (scanTimerRef.current) {
      window.clearInterval(scanTimerRef.current);
      scanTimerRef.current = null;
    }

    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }

    setIsCameraActive(false);
  }, []);

  useEffect(() => {
    return () => stopCamera();
  }, [stopCamera]);

  async function startCamera() {
    setCameraMessage("");

    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraMessage(
        "Browser belum mendukung akses kamera. Pakai input manual dulu ya.",
      );
      return;
    }

    if (!window.BarcodeDetector) {
      setCameraMessage(
        "Scanner native belum tersedia di browser ini. Kamera bisa dipakai di Chrome tertentu, sementara input manual tetap aman.",
      );
      return;
    }

    try {
      setIsStartingCamera(true);

      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
      });
      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }

      const detector = new window.BarcodeDetector({
        formats: ["qr_code", "code_128", "code_39", "ean_13"],
      });

      scanTimerRef.current = window.setInterval(async () => {
        if (!videoRef.current) return;

        try {
          const barcodes = await detector.detect(videoRef.current);
          const rawValue = barcodes?.[0]?.rawValue;

          if (rawValue) {
            setShipmentCode(rawValue.trim());
            setCameraMessage(
              "Kode terdeteksi. Cek lagi kodenya, lalu klik Tambah ke Box.",
            );
            stopCamera();
          }
        } catch {
          // Deteksi kadang gagal saat frame belum siap. Abaikan supaya kamera tetap jalan.
        }
      }, 800);

      setIsCameraActive(true);
    } catch (error) {
      setCameraMessage(
        getErrorMessage(
          error,
          "Kamera gagal dibuka. Cek permission browser atau pakai input manual.",
        ),
      );
      stopCamera();
    } finally {
      setIsStartingCamera(false);
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    const code = shipmentCode.trim();
    if (!code) return;
    onSubmit(code);
  }

  return (
    <ModalShell
      title="Scan Tambah Shipment"
      description="Scan QR/barcode shipment atau input kode shipment secara manual."
      icon={ScanLine}
      onClose={() => {
        stopCamera();
        onClose();
      }}
      maxWidth={620}
    >
      <form onSubmit={handleSubmit}>
        <div
          className="mb-3 overflow-hidden"
          style={{
            border: "1px dashed var(--airmail-mid)",
            borderRadius: 10,
            minHeight: 220,
            backgroundColor: "rgba(234, 241, 251, 0.45)",
          }}
        >
          {isCameraActive ? (
            <video
              ref={videoRef}
              muted
              playsInline
              style={{
                width: "100%",
                minHeight: 220,
                maxHeight: 320,
                objectFit: "cover",
              }}
            />
          ) : (
            <div
              className="d-flex flex-column align-items-center justify-content-center text-center p-4"
              style={{ minHeight: 220 }}
            >
              <ScanLine
                size={58}
                color="var(--airmail-ink)"
                strokeWidth={1.6}
                style={{ opacity: 0.72 }}
              />
              <h3
                className="header-font fw-bold mt-3 mb-1"
                style={{ color: "var(--airmail-ink)", fontSize: "1rem" }}
              >
                Scanner Shipment
              </h3>
              <p
                className="body-font mb-3"
                style={{
                  color: "var(--airmail-ink)",
                  opacity: 0.62,
                  fontSize: "0.82rem",
                }}
              >
                Kamera akan mencoba membaca QR/barcode. Kalau browser belum
                support, pakai input manual.
              </p>
              <button
                type="button"
                onClick={startCamera}
                disabled={isStartingCamera}
                className="btn d-flex align-items-center justify-content-center gap-2 fw-semibold"
                style={{
                  backgroundColor: "var(--airmail-mid)",
                  color: "var(--airmail-white)",
                  border: "none",
                  borderRadius: 6,
                  minHeight: 42,
                  padding: "0 1rem",
                }}
              >
                {isStartingCamera ? (
                  <Loader2 size={16} className="spin" />
                ) : (
                  <QrCode size={16} />
                )}
                Aktifkan Kamera
              </button>
            </div>
          )}
        </div>

        {cameraMessage && (
          <div
            className="body-font mb-3"
            style={{
              border: "1px solid var(--airmail-pale)",
              borderRadius: 8,
              padding: "0.75rem",
              color: "var(--airmail-ink)",
              opacity: 0.72,
              fontSize: "0.82rem",
            }}
          >
            {cameraMessage}
          </div>
        )}

        <label className="tracking-code mb-2 d-block">KODE SHIPMENT</label>
        <input
          type="text"
          value={shipmentCode}
          onChange={(event) => setShipmentCode(event.target.value)}
          placeholder="Contoh: SHP-20260624-001"
          className="form-control body-font"
          style={{
            border: "1px solid var(--airmail-pale)",
            borderRadius: 6,
            minHeight: 46,
            color: "var(--airmail-ink)",
            boxShadow: "none",
          }}
        />

        <div className="d-flex flex-column flex-md-row gap-2 mt-3">
          <button
            type="button"
            onClick={() => {
              stopCamera();
              onClose();
            }}
            disabled={isLoading}
            className="btn w-100 fw-semibold"
            style={{
              border: "1px solid var(--airmail-pale)",
              color: "var(--airmail-ink)",
              borderRadius: 6,
              minHeight: 44,
            }}
          >
            Keluar
          </button>

          <button
            type="submit"
            disabled={!shipmentCode.trim() || isLoading}
            className="btn w-100 d-flex align-items-center justify-content-center gap-2 fw-semibold"
            style={{
              backgroundColor: "var(--airmail-mid)",
              color: "var(--airmail-white)",
              border: "none",
              borderRadius: 6,
              minHeight: 44,
              opacity: !shipmentCode.trim() || isLoading ? 0.65 : 1,
            }}
          >
            {isLoading ? (
              <Loader2 size={16} className="spin" />
            ) : (
              <PackagePlus size={16} />
            )}
            Tambah ke Box
          </button>
        </div>
      </form>
    </ModalShell>
  );
}

function ScanSuccessModal({ shipment, onScanAgain, onClose }) {
  return (
    <ModalShell
      title="Scan Berhasil"
      description="Shipment berhasil dimasukkan ke box."
      icon={CheckCircle2}
      onClose={onClose}
      maxWidth={500}
    >
      <div
        style={{
          border: "1px solid var(--airmail-pale)",
          borderRadius: 8,
          padding: "0.9rem",
          backgroundColor: "rgba(234, 241, 251, 0.35)",
        }}
      >
        <div className="tracking-code mb-1">
          {safeText(shipment?.code || shipment?.shipment?.code)}
        </div>
        <div
          className="body-font fw-semibold"
          style={{ color: "var(--airmail-ink)", fontSize: "0.9rem" }}
        >
          {safeText(shipment?.sender_name || shipment?.shipment?.sender_name)} →{" "}
          {safeText(
            shipment?.recipient_name || shipment?.shipment?.recipient_name,
          )}
        </div>
      </div>

      <div className="d-flex flex-column flex-md-row gap-2 mt-3">
        <button
          type="button"
          onClick={onClose}
          className="btn w-100 fw-semibold"
          style={{
            border: "1px solid var(--airmail-pale)",
            color: "var(--airmail-ink)",
            borderRadius: 6,
            minHeight: 44,
          }}
        >
          Keluar
        </button>

        <button
          type="button"
          onClick={onScanAgain}
          className="btn w-100 d-flex align-items-center justify-content-center gap-2 fw-semibold"
          style={{
            backgroundColor: "var(--airmail-mid)",
            color: "var(--airmail-white)",
            border: "none",
            borderRadius: 6,
            minHeight: 44,
          }}
        >
          <ScanLine size={16} />
          Scan Lainnya
        </button>
      </div>
    </ModalShell>
  );
}

function DeleteBlockedModal({ onEmpty, onClose, isLoading }) {
  return (
    <ModalShell
      title="Box Masih Ada Isi"
      description="Box tidak bisa dihapus karena masih memiliki shipment aktif di dalamnya."
      icon={AlertTriangle}
      onClose={onClose}
      maxWidth={500}
    >
      <p
        className="body-font mb-3"
        style={{
          color: "var(--airmail-ink)",
          opacity: 0.7,
          fontSize: "0.86rem",
          lineHeight: 1.6,
        }}
      >
        Kosongkan isi box terlebih dahulu. Shipment akan dikeluarkan dari box
        dan statusnya dikembalikan ke proses yang bisa ditangani lagi oleh PIC.
      </p>

      <div className="d-flex flex-column flex-md-row gap-2">
        <button
          type="button"
          onClick={onClose}
          disabled={isLoading}
          className="btn w-100 fw-semibold"
          style={{
            border: "1px solid var(--airmail-pale)",
            color: "var(--airmail-ink)",
            borderRadius: 6,
            minHeight: 44,
          }}
        >
          Batalkan
        </button>

        <button
          type="button"
          onClick={onEmpty}
          disabled={isLoading}
          className="btn w-100 d-flex align-items-center justify-content-center gap-2 fw-semibold"
          style={{
            backgroundColor: "var(--airmail-mid)",
            color: "var(--airmail-white)",
            border: "none",
            borderRadius: 6,
            minHeight: 44,
            opacity: isLoading ? 0.72 : 1,
          }}
        >
          {isLoading ? (
            <Loader2 size={16} className="spin" />
          ) : (
            <RefreshCcw size={16} />
          )}
          Kosongkan Isi
        </button>
      </div>
    </ModalShell>
  );
}

export default function PicBoxDetailPage() {
  const navigate = useNavigate();
  const { id } = useParams();

  const [box, setBox] = useState(null);
  const [boxShipments, setBoxShipments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isFetching, setIsFetching] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [toast, setToast] = useState(null);

  const [isQrOpen, setIsQrOpen] = useState(false);
  const [isShipmentListOpen, setIsShipmentListOpen] = useState(false);
  const [isScanOpen, setIsScanOpen] = useState(false);
  const [scanSuccessData, setScanSuccessData] = useState(null);
  const [lockAction, setLockAction] = useState(null);
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const [isDeleteBlockedOpen, setIsDeleteBlockedOpen] = useState(false);
  const [isEmptyConfirmOpen, setIsEmptyConfirmOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [unlockedBoxes, setUnlockedBoxes] = useState([]);
  const [isLeavePromptOpen, setIsLeavePromptOpen] = useState(false);
  const [isLockingBeforeLeave, setIsLockingBeforeLeave] = useState(false);

  const bypassLeaveGuardRef = useRef(false);
  const pendingLeaveActionRef = useRef(null);

  const statusMeta = getStatusMeta(box?.status);
  const StatusIcon = statusMeta.icon;
  const qrUrl = resolveAssetUrl(box?.img_qrcode_url);

  const activeShipments = useMemo(
    () => boxShipments.filter((shipment) => !shipment?.removed_at),
    [boxShipments],
  );

  const removedShipments = useMemo(
    () => boxShipments.filter((shipment) => shipment?.removed_at),
    [boxShipments],
  );

  const activeShipmentCount = getActiveShipmentCount(box, activeShipments);
  const isOpen = box?.status === "open";
  const isLocked = box?.status === "locked" || Boolean(box?.locked_at);
  const isCarriedOrDone = ["picked_up", "completed", "cancelled"].includes(
    box?.status,
  );
  const canMutateContent = isOpen && !box?.locked_at && !box?.picked_up_at;

  const knownUnlockedBoxes = useMemo(() => {
    const boxesById = new Map(
      unlockedBoxes
        .filter(
          (item) =>
            item?.status === "open" &&
            !item?.locked_at &&
            getActiveShipmentCount(item) > 0,
        )
        .map((item) => [item.id, item]),
    );

    if (box?.id && isOpen && !box?.locked_at && activeShipments.length > 0) {
      boxesById.set(box.id, {
        ...box,
        active_shipments_count: activeShipments.length,
      });
    }

    return [...boxesById.values()];
  }, [activeShipments.length, box, isOpen, unlockedBoxes]);

  const hasUnlockedBoxes = knownUnlockedBoxes.length > 0;

  const destinationSummary = useMemo(() => {
    const names = activeShipments
      .map(
        (shipment) =>
          shipment?.destinationLocation?.name ||
          shipment?.destination_location ||
          shipment?.destination_location_name,
      )
      .filter(Boolean);

    const uniqueNames = [...new Set(names)];
    if (uniqueNames.length === 0) return "Belum ada tujuan shipment";
    if (uniqueNames.length <= 2) return uniqueNames.join(" dan ");
    return `${uniqueNames.slice(0, 2).join(", ")} +${uniqueNames.length - 2} lokasi lain`;
  }, [activeShipments]);

  const showToast = useCallback((message, type = "success") => {
    setToast({ message, type });
    window.setTimeout(() => setToast(null), 3200);
  }, []);

  const refreshUnlockedBoxes = useCallback(async () => {
    const locationId = box?.location_id || box?.location?.id;
    if (!locationId) return [];

    const rows = await fetchOpenBoxesByLocation(locationId);
    setUnlockedBoxes(rows);
    return rows;
  }, [box?.location?.id, box?.location_id]);

  const fetchDetail = useCallback(
    async ({ silent = false } = {}) => {
      if (!id) return;

      try {
        if (silent) {
          setIsFetching(true);
        } else {
          setIsLoading(true);
        }

        setErrorMessage("");

        const [boxResponse, shipmentsResponse] = await Promise.all([
          axiosInstance.get(`/boxes/${id}`),
          axiosInstance.get(`/boxes/${id}/shipments`, {
            params: { active_only: false },
          }),
        ]);

        const nextBox = resolveBoxPayload(boxResponse);
        const nextBoxShipments =
          getBoxShipmentsFromResponse(shipmentsResponse).map(
            normalizeBoxShipment,
          );

        setBox(nextBox);
        setBoxShipments(nextBoxShipments);
      } catch (error) {
        setErrorMessage(getErrorMessage(error, "Gagal memuat detail box."));
      } finally {
        setIsLoading(false);
        setIsFetching(false);
      }
    },
    [id],
  );

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchDetail();
  }, [fetchDetail]);

  useEffect(() => {
    if (!box?.location_id && !box?.location?.id) return;

    // eslint-disable-next-line react-hooks/set-state-in-effect
    refreshUnlockedBoxes().catch(() => {
      if (
        box?.status === "open" &&
        !box?.locked_at &&
        activeShipments.length > 0
      ) {
        setUnlockedBoxes([
          { ...box, active_shipments_count: activeShipments.length },
        ]);
      }
    });
  }, [activeShipments.length, box, refreshUnlockedBoxes]);

  useEffect(() => {
    if (!hasUnlockedBoxes) return undefined;

    const handleBeforeUnload = (event) => {
      if (bypassLeaveGuardRef.current) return;
      event.preventDefault();
      event.returnValue = "";
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [hasUnlockedBoxes]);

  useEffect(() => {
    if (!hasUnlockedBoxes) return undefined;

    const handleVisibilityChange = () => {
      if (
        document.visibilityState === "hidden" &&
        !bypassLeaveGuardRef.current
      ) {
        setIsLeavePromptOpen(true);
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () =>
      document.removeEventListener("visibilitychange", handleVisibilityChange);
  }, [hasUnlockedBoxes]);

  useEffect(() => {
    if (!hasUnlockedBoxes) return undefined;

    const handleGuardedClick = (event) => {
      if (bypassLeaveGuardRef.current || !(event.target instanceof Element))
        return;

      const trigger = event.target.closest("button, a, [role='button']");
      if (!trigger) return;

      const label = [
        trigger.textContent,
        trigger.getAttribute("aria-label"),
        trigger.getAttribute("title"),
        trigger.getAttribute("data-action"),
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      const isLogout =
        !trigger.closest(".main-layout__content") &&
        /\b(logout|log out|keluar)\b/i.test(label);
      const navItem = NAV_ITEMS_PIC.find((item) =>
        label.includes(String(item.label || "").toLowerCase()),
      );
      const isLayoutNavigation =
        !trigger.closest(".main-layout__content") &&
        Boolean(navItem) &&
        !isBoxManagementPath(navItem.path);

      let isLeavingLink = false;
      if (trigger.matches("a[href]") && !trigger.hasAttribute("download")) {
        try {
          const nextUrl = new URL(trigger.href, window.location.href);
          isLeavingLink = !isBoxManagementPath(nextUrl.pathname);
        } catch {
          isLeavingLink = true;
        }
      }

      if (!isLogout && !isLayoutNavigation && !isLeavingLink) return;

      event.preventDefault();
      event.stopPropagation();
      event.stopImmediatePropagation();
      pendingLeaveActionRef.current = () => trigger.click();
      setIsLeavePromptOpen(true);
    };

    document.addEventListener("click", handleGuardedClick, true);
    return () =>
      document.removeEventListener("click", handleGuardedClick, true);
  }, [hasUnlockedBoxes]);

  function handleStayOnPage() {
    pendingLeaveActionRef.current = null;
    setIsLeavePromptOpen(false);
  }

  function continuePendingLeave() {
    const pendingAction = pendingLeaveActionRef.current;
    pendingLeaveActionRef.current = null;
    setIsLeavePromptOpen(false);

    if (!pendingAction) return;

    bypassLeaveGuardRef.current = true;
    pendingAction();
    window.setTimeout(() => {
      bypassLeaveGuardRef.current = false;
    }, 10000);
  }

  function requestNavigation(path, options) {
    if (
      !hasUnlockedBoxes ||
      bypassLeaveGuardRef.current ||
      (typeof path === "string" && isBoxManagementPath(path))
    ) {
      navigate(path, options);
      return;
    }

    pendingLeaveActionRef.current = () => navigate(path, options);
    setIsLeavePromptOpen(true);
  }

  async function handleLockUnlockedBoxesAndLeave() {
    if (knownUnlockedBoxes.length === 0) {
      continuePendingLeave();
      return;
    }

    try {
      setIsLockingBeforeLeave(true);

      let targets = knownUnlockedBoxes;
      try {
        const latestRows = await refreshUnlockedBoxes();
        if (latestRows.length > 0) targets = latestRows;
      } catch {
        // Tetap gunakan data terakhir yang sudah berhasil dimuat.
      }

      const failedBoxes = [];
      let firstError = null;

      for (const targetBox of targets) {
        try {
          await axiosInstance.post(`/boxes/${targetBox.id}/lock`, {
            notes: "Box dikunci oleh PIC sebelum meninggalkan halaman.",
          });
        } catch (error) {
          failedBoxes.push(targetBox);
          firstError ||= error;
        }
      }

      let remainingBoxes = failedBoxes;
      try {
        remainingBoxes = await refreshUnlockedBoxes();
      } catch {
        setUnlockedBoxes(failedBoxes);
      }

      if (remainingBoxes.length === 0) {
        continuePendingLeave();
        return;
      }

      showToast(
        `${remainingBoxes.length} box belum berhasil dikunci. ${getErrorMessage(firstError, "Silakan coba kembali.")}`,
        "error",
      );
    } finally {
      setIsLockingBeforeLeave(false);
    }
  }

  async function handleScanShipment(shipmentCode) {
    if (!shipmentCode.trim() || !box?.id) return;

    try {
      setIsSubmitting(true);

      const response = await axiosInstance.post(
        `/boxes/${box.id}/scan-shipment`,
        {
          shipment_code: shipmentCode.trim(),
          notes: "Shipment ditambahkan ke box dari detail box PIC",
        },
      );

      const result = response?.data?.data;
      setIsScanOpen(false);
      setScanSuccessData(result?.shipment || result);
      await fetchDetail({ silent: true });
    } catch (error) {
      showToast(
        getErrorMessage(error, "Gagal menambahkan shipment ke box."),
        "error",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleRemoveShipment(
    shipment,
    reason = "Shipment dikeluarkan dari box oleh PIC",
  ) {
    if (!shipment?.id || !box?.id) return;

    try {
      setIsSubmitting(true);

      await axiosInstance.post(`/boxes/${box.id}/remove-shipment`, {
        shipment_id: shipment.id,
        reason,
      });

      showToast(
        `Shipment ${shipment.code || ""} berhasil dikeluarkan dari box.`,
      );
      await fetchDetail({ silent: true });
    } catch (error) {
      showToast(
        getErrorMessage(error, "Gagal mengeluarkan shipment dari box."),
        "error",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleEmptyBox() {
    if (!box?.id || activeShipments.length === 0) {
      setIsEmptyConfirmOpen(false);
      setIsDeleteBlockedOpen(false);
      return;
    }

    try {
      setIsSubmitting(true);

      for (const shipment of activeShipments) {
        await axiosInstance.post(`/boxes/${box.id}/remove-shipment`, {
          shipment_id: shipment.id,
          reason: "Box dikosongkan oleh PIC",
        });
      }

      setIsEmptyConfirmOpen(false);
      setIsDeleteBlockedOpen(false);
      showToast("Isi box berhasil dikosongkan.");
      await fetchDetail({ silent: true });
    } catch (error) {
      showToast(getErrorMessage(error, "Gagal mengosongkan isi box."), "error");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleLockOrUnlockBox() {
    if (!box?.id || !lockAction) return;

    try {
      setIsSubmitting(true);

      if (lockAction === "lock") {
        await axiosInstance.post(`/boxes/${box.id}/lock`, {
          notes: "Box dikunci oleh PIC dari detail box",
        });
        showToast("Box berhasil dikunci.");
      } else {
        await axiosInstance.patch(`/boxes/${box.id}`, {
          status: "open",
          locked_at: null,
          notes: box.notes || null,
        });
        showToast("Box berhasil dibuka kembali.");
      }

      setLockAction(null);
      await fetchDetail({ silent: true });
      await refreshUnlockedBoxes().catch(() => {});
    } catch (error) {
      showToast(
        getErrorMessage(
          error,
          lockAction === "lock" ? "Gagal mengunci box." : "Gagal membuka box.",
        ),
        "error",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleDeleteBox() {
    if (!box?.id) return;

    if (activeShipments.length > 0) {
      setIsDeleteConfirmOpen(false);
      setIsDeleteBlockedOpen(true);
      return;
    }

    try {
      setIsSubmitting(true);
      await axiosInstance.delete(`/boxes/${box.id}`);
      showToast("Box berhasil dihapus.");
      navigate("/pic/boxes");
    } catch (error) {
      const message = getErrorMessage(error, "Gagal menghapus box.");
      if (
        message.toLowerCase().includes("digunakan") ||
        message.toLowerCase().includes("foreign")
      ) {
        setIsDeleteConfirmOpen(false);
        setIsDeleteBlockedOpen(true);
      } else {
        showToast(message, "error");
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleDownloadQr() {
    downloadAsset(qrUrl, `${box?.code || "box"}-qrcode.png`);
  }

  function handlePrintQr() {
    printQrBox(box, activeShipments);
  }

  return (
    <MainLayout navItems={NAV_ITEMS_PIC} greeting={<Greeting />}>
      <div className="min-vh-100 min-vh-md-auto pb-5 pb-md-0">
        <div
          className="airmail-stripe airmail-stripe--top d-md-none"
          style={{ height: "10px" }}
        />

        <div className="pt-4 pb-2 d-md-none">
          <Greeting />
        </div>

        <div className="px-md-0">
          <div className="d-flex align-items-start justify-content-between gap-3 mt-3 mt-md-0 mb-4">
            <div>
              <button
                type="button"
                onClick={() => navigate(-1)}
                className="btn d-inline-flex align-items-center gap-2 fw-semibold mb-2 bg-white"
                style={{
                  border: "1px solid #c3c6d6",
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
                style={{
                  color: "var(--airmail-ink)",
                  opacity: 0.65,
                  fontSize: "0.8rem",
                }}
              >
                Detail box PIC{" "}
                {isFetching && !isLoading ? "· memperbarui..." : ""}
              </p>

              <div className="d-flex align-items-center gap-2 flex-wrap">
                <h1
                  className="header-font fw-bold mb-0"
                  style={{ color: "var(--airmail-ink)", fontSize: "1.35rem" }}
                >
                  {safeText(box?.code, "Detail Box")}
                </h1>

                {box && (
                  <span
                    className={`status-stamp status-stamp--${statusMeta.variant}`}
                  >
                    {statusMeta.label}
                  </span>
                )}
              </div>
            </div>

            {box && (
              <div className="d-none d-md-flex align-items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsQrOpen(true)}
                  className="btn d-flex align-items-center justify-content-center gap-2 fw-semibold"
                  style={{
                    border: "1px solid var(--airmail-pale)",
                    color: "var(--airmail-ink)",
                    borderRadius: 6,
                    minHeight: 42,
                    padding: "0 0.95rem",
                    fontSize: "0.84rem",
                  }}
                >
                  <QrCode size={16} />
                  QR Box
                </button>

                <button
                  type="button"
                  onClick={() => setIsScanOpen(true)}
                  disabled={!canMutateContent}
                  className="btn d-flex align-items-center justify-content-center gap-2 fw-semibold"
                  style={{
                    backgroundColor: "var(--airmail-mid)",
                    color: "var(--airmail-white)",
                    border: "none",
                    borderRadius: 6,
                    minHeight: 42,
                    padding: "0 0.95rem",
                    fontSize: "0.84rem",
                    opacity: canMutateContent ? 1 : 0.55,
                  }}
                >
                  <PackagePlus size={16} />
                  Tambah Shipment
                </button>
              </div>
            )}
          </div>

          {isLoading && <LoadingState />}
          {!isLoading && errorMessage && (
            <ErrorState message={errorMessage} onRetry={() => fetchDetail()} />
          )}
          {!isLoading && !errorMessage && !box && <EmptyState />}

          {!isLoading && !errorMessage && box && (
            <>
              <SoftCard className="mb-4">
                <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3">
                  <div className="d-flex align-items-start gap-3">
                    <div
                      className="d-flex align-items-center justify-content-center flex-shrink-0"
                      style={{
                        width: 46,
                        height: 46,
                        borderRadius: 8,
                        backgroundColor: "var(--airmail-pale)",
                        color: "var(--airmail-ink)",
                      }}
                    >
                      <StatusIcon size={22} />
                    </div>

                    <div>
                      <div className="tracking-code mb-1">STATUS BOX</div>
                      <h2
                        className="header-font fw-bold mb-1"
                        style={{
                          color: "var(--airmail-ink)",
                          fontSize: "1.05rem",
                        }}
                      >
                        {statusMeta.label}
                      </h2>
                      <p
                        className="body-font mb-0"
                        style={{
                          color: "var(--airmail-ink)",
                          opacity: 0.62,
                          fontSize: "0.8rem",
                        }}
                      >
                        {statusMeta.description}
                      </p>
                    </div>
                  </div>

                  <div className="d-flex flex-wrap gap-2">
                    {!isCarriedOrDone && (
                      <button
                        type="button"
                        onClick={() =>
                          setLockAction(isLocked ? "unlock" : "lock")
                        }
                        className="btn d-flex align-items-center justify-content-center gap-2 fw-semibold"
                        style={{
                          backgroundColor: isLocked
                            ? "#fff"
                            : "var(--airmail-mid)",
                          color: isLocked
                            ? "var(--airmail-ink)"
                            : "var(--airmail-white)",
                          border: isLocked
                            ? "1px solid var(--airmail-pale)"
                            : "none",
                          borderRadius: 6,
                          minHeight: 40,
                          padding: "0 0.9rem",
                          fontSize: "0.82rem",
                        }}
                      >
                        {isLocked ? (
                          <Unlock size={15} />
                        ) : (
                          <LockKeyhole size={15} />
                        )}
                        {isLocked ? "Buka Box" : "Kunci Box"}
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => fetchDetail({ silent: true })}
                      disabled={isFetching}
                      className="btn d-flex align-items-center justify-content-center gap-2 fw-semibold"
                      style={{
                        border: "1px solid var(--airmail-pale)",
                        color: "var(--airmail-ink)",
                        borderRadius: 6,
                        minHeight: 40,
                        padding: "0 0.9rem",
                        fontSize: "0.82rem",
                      }}
                    >
                      <RefreshCcw
                        size={15}
                        className={isFetching ? "spin" : ""}
                      />
                      Refresh
                    </button>
                  </div>
                </div>
              </SoftCard>

              <div className="row g-4">
                <div className="col-12 col-lg-4">
                  <div
                    className="d-flex flex-column gap-3 position-sticky"
                    style={{ top: 24 }}
                  >
                    <SoftCard>
                      <BoxIllustration
                        boxCode={box.code}
                        itemCount={activeShipmentCount}
                        status={isCarriedOrDone ? "carried" : "available"}
                      />

                      <div className="row g-2 mt-3">
                        <div className="col-12 col-sm-6 col-lg-12">
                          <InfoRow
                            icon={MapPin}
                            label="LOKASI BOX"
                            value={`${safeText(box.location?.name)} · ${safeText(box.location?.code)}`}
                          />
                        </div>
                        <div className="col-12 col-sm-6 col-lg-12">
                          <InfoRow
                            icon={CalendarDays}
                            label="TANGGAL BOX"
                            value={formatDate(box.box_date)}
                          />
                        </div>
                        <div className="col-12 d-none">
                          <InfoRow
                            icon={FileText}
                            label="CATATAN"
                            value={safeText(box.notes, "Tidak ada catatan")}
                          />
                        </div>
                      </div>
                    </SoftCard>

                    <SoftCard>
                      <SectionTitle
                        icon={QrCode}
                        title="QR Box"
                        description="QRCode box untuk proses scan operasional."
                      />

                      <div
                        className="d-flex align-items-center justify-content-center mb-3"
                        style={{
                          minHeight: 190,
                          border: "1px dashed var(--airmail-mid)",
                          borderRadius: 10,
                          backgroundColor: "rgba(234, 241, 251, 0.35)",
                          color: "var(--airmail-ink)",
                        }}
                      >
                        {qrUrl ? (
                          <img
                            src={qrUrl}
                            alt={`QR ${box.code}`}
                            style={{
                              width: 155,
                              height: 155,
                              objectFit: "contain",
                            }}
                          />
                        ) : (
                          <div className="text-center">
                            <QrCode size={72} strokeWidth={1.8} />
                            <div className="tracking-code mt-2">
                              QR tidak tersedia
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="d-grid gap-2">
                        <button
                          type="button"
                          onClick={() => setIsQrOpen(true)}
                          className="btn d-flex align-items-center justify-content-center gap-2 fw-semibold"
                          style={{
                            backgroundColor: "var(--airmail-mid)",
                            color: "var(--airmail-white)",
                            border: "none",
                            borderRadius: 6,
                            minHeight: 42,
                            fontSize: "0.84rem",
                          }}
                        >
                          <QrCode size={16} />
                          Detail QR Box
                        </button>

                        <div className="row g-2">
                          <div className="col-6">
                            <button
                              type="button"
                              onClick={handleDownloadQr}
                              disabled={!qrUrl}
                              className="btn w-100 d-flex align-items-center justify-content-center gap-2 fw-semibold"
                              style={{
                                border: "1px solid var(--airmail-pale)",
                                color: "var(--airmail-ink)",
                                borderRadius: 6,
                                minHeight: 40,
                                fontSize: "0.8rem",
                                opacity: qrUrl ? 1 : 0.55,
                              }}
                            >
                              <Download size={14} />
                              Download
                            </button>
                          </div>

                          <div className="col-6">
                            <button
                              type="button"
                              onClick={handlePrintQr}
                              className="btn w-100 d-flex align-items-center justify-content-center gap-2 fw-semibold"
                              style={{
                                border: "1px solid var(--airmail-pale)",
                                color: "var(--airmail-ink)",
                                borderRadius: 6,
                                minHeight: 40,
                                fontSize: "0.8rem",
                              }}
                            >
                              <Printer size={14} />
                              Print
                            </button>
                          </div>
                        </div>
                      </div>
                    </SoftCard>
                  </div>
                </div>

                <div className="col-12 col-lg-8">
                  <div className="d-flex flex-column gap-3">
                    <SoftCard>
                      <SectionTitle
                        icon={Box}
                        title="Ringkasan Box"
                        description="Informasi utama box dan kondisi operasional saat ini."
                      />

                      <div className="row g-2">
                        <div className="col-12 col-md-6">
                          <StatPill
                            icon={Package}
                            label="SHIPMENT AKTIF"
                            value={`${activeShipmentCount} kiriman`}
                          />
                        </div>
                        <div className="col-12 col-md-4 d-none">
                          <StatPill
                            icon={Clock3}
                            label="RIWAYAT KELUAR"
                            value={`${removedShipments.length} kiriman`}
                          />
                        </div>
                        <div className="col-12 col-md-6">
                          <StatPill
                            icon={MapPin}
                            label="TUJUAN"
                            value={destinationSummary}
                          />
                        </div>
                      </div>
                    </SoftCard>

                    <SoftCard>
                      <SectionTitle
                        icon={LockKeyhole}
                        title="Aksi Box"
                        description="Kelola isi box, QR, lock, dan penghapusan box dari satu halaman."
                      />

                      <div className="row g-2">
                        <div className="col-12 col-md-6 col-xl-4">
                          <button
                            type="button"
                            onClick={() => setIsScanOpen(true)}
                            disabled={!canMutateContent}
                            className="btn w-100 d-flex align-items-center justify-content-center gap-2 fw-semibold"
                            style={{
                              backgroundColor: "var(--airmail-mid)",
                              color: "var(--airmail-white)",
                              border: "none",
                              borderRadius: 6,
                              minHeight: 44,
                              fontSize: "0.84rem",
                              opacity: canMutateContent ? 1 : 0.55,
                            }}
                          >
                            <PackagePlus size={16} />
                            Tambah Shipment
                          </button>
                        </div>

                        <div className="col-12 col-md-6 col-xl-4">
                          <button
                            type="button"
                            onClick={() => setIsShipmentListOpen(true)}
                            className="btn w-100 d-flex align-items-center justify-content-center gap-2 fw-semibold"
                            style={{
                              border: "1px solid var(--airmail-pale)",
                              color: "var(--airmail-ink)",
                              borderRadius: 6,
                              minHeight: 44,
                              fontSize: "0.84rem",
                            }}
                          >
                            <ListChecks size={16} />
                            Daftar Shipment
                          </button>
                        </div>

                        <div className="col-12 col-md-6 col-xl-4">
                          <button
                            type="button"
                            onClick={() => setIsEmptyConfirmOpen(true)}
                            disabled={
                              !canMutateContent || activeShipments.length === 0
                            }
                            className="btn w-100 d-flex align-items-center justify-content-center gap-2 fw-semibold"
                            style={{
                              border: "1px solid var(--airmail-pale)",
                              color: "var(--airmail-ink)",
                              borderRadius: 6,
                              minHeight: 44,
                              fontSize: "0.84rem",
                              opacity:
                                canMutateContent && activeShipments.length > 0
                                  ? 1
                                  : 0.55,
                            }}
                          >
                            <RefreshCcw size={16} />
                            Kosongkan Isi
                          </button>
                        </div>

                        <div className="col-12 col-md-6 col-xl-4">
                          <button
                            type="button"
                            onClick={() =>
                              setLockAction(isLocked ? "unlock" : "lock")
                            }
                            disabled={isCarriedOrDone}
                            className="btn w-100 d-flex align-items-center justify-content-center gap-2 fw-semibold"
                            style={{
                              border: "1px solid var(--airmail-pale)",
                              color: "var(--airmail-ink)",
                              borderRadius: 6,
                              minHeight: 44,
                              fontSize: "0.84rem",
                              opacity: isCarriedOrDone ? 0.55 : 1,
                            }}
                          >
                            {isLocked ? (
                              <Unlock size={16} />
                            ) : (
                              <LockKeyhole size={16} />
                            )}
                            {isLocked ? "Buka Box" : "Kunci Box"}
                          </button>
                        </div>

                        <div className="col-12 col-md-6 col-xl-4">
                          <button
                            type="button"
                            onClick={handlePrintQr}
                            className="btn w-100 d-flex align-items-center justify-content-center gap-2 fw-semibold"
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

                        <div className="col-12 col-md-6 col-xl-4">
                          <button
                            type="button"
                            onClick={() => setIsDeleteConfirmOpen(true)}
                            disabled={isSubmitting || isCarriedOrDone}
                            className="btn w-100 d-flex align-items-center justify-content-center gap-2 fw-semibold"
                            style={{
                              border: "1px solid var(--airmail-pale)",
                              color: "#c8482a",
                              borderRadius: 6,
                              minHeight: 44,
                              fontSize: "0.84rem",
                              opacity:
                                isSubmitting || isCarriedOrDone ? 0.55 : 1,
                            }}
                          >
                            <Trash2 size={16} />
                            Hapus Box
                          </button>
                        </div>
                      </div>
                    </SoftCard>

                    <SoftCard>
                      <SectionTitle
                        icon={Package}
                        title="Daftar Shipment Aktif"
                        description="Shipment yang saat ini masih tercatat berada di dalam box."
                      />

                      <div className="d-flex flex-column gap-2">
                        {activeShipments.length === 0 && (
                          <div className="text-center py-4">
                            <Package
                              size={34}
                              color="var(--airmail-ink)"
                              style={{ opacity: 0.45 }}
                            />
                            <h3
                              className="header-font fw-bold mt-3 mb-1"
                              style={{
                                color: "var(--airmail-ink)",
                                fontSize: "1rem",
                              }}
                            >
                              Box masih kosong
                            </h3>
                            <p
                              className="body-font mb-0"
                              style={{
                                color: "var(--airmail-ink)",
                                opacity: 0.62,
                                fontSize: "0.84rem",
                              }}
                            >
                              Tambahkan shipment dengan tombol scan di atas.
                            </p>
                          </div>
                        )}

                        {activeShipments.map((shipment) => (
                          <ShipmentRow
                            key={shipment.id || shipment.boxShipmentId}
                            shipment={shipment}
                            onDetail={() =>
                              requestNavigation(`/pic/shipments/${shipment.id}`)
                            }
                            onRemove={() => handleRemoveShipment(shipment)}
                            isActionDisabled={!canMutateContent || isSubmitting}
                          />
                        ))}
                      </div>
                    </SoftCard>

                    <SoftCard>
                      <SectionTitle
                        icon={Truck}
                        title="Info Trip Driver"
                        description="Informasi trip driver jika box sudah masuk ke perjalanan."
                      />

                      <div className="row g-2">
                        <div className="col-12 col-md-6">
                          <InfoRow
                            icon={Truck}
                            label="TRIP"
                            value={box.driverTrip?.code || "Belum ada trip"}
                          />
                        </div>
                        <div className="col-12 col-md-6">
                          <InfoRow
                            icon={UserRound}
                            label="DRIVER"
                            value={
                              box.driverTrip?.driver?.name ||
                              "Belum diambil driver"
                            }
                          />
                        </div>
                        <div className="col-12 col-md-4">
                          <InfoRow
                            icon={LockKeyhole}
                            label="DIKUNCI"
                            value={formatDateTime(box.locked_at)}
                          />
                        </div>
                        <div className="col-12 col-md-4">
                          <InfoRow
                            icon={Truck}
                            label="DIPICKUP"
                            value={formatDateTime(box.picked_up_at)}
                          />
                        </div>
                        <div className="col-12 col-md-4">
                          <InfoRow
                            icon={CheckCircle2}
                            label="SELESAI"
                            value={formatDateTime(box.completed_at)}
                          />
                        </div>
                      </div>
                    </SoftCard>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>

        <Toast toast={toast} onClose={() => setToast(null)} />

        {isQrOpen && (
          <QrModal
            box={box}
            shipments={activeShipments}
            onClose={() => setIsQrOpen(false)}
            onDownload={handleDownloadQr}
            onPrint={handlePrintQr}
          />
        )}

        {isShipmentListOpen && (
          <ShipmentListModal
            shipments={activeShipments}
            isLocked={!canMutateContent || isSubmitting}
            onClose={() => setIsShipmentListOpen(false)}
            onDetail={(shipment) =>
              requestNavigation(`/pic/shipments/${shipment.id}`)
            }
            onRemove={(shipment) => handleRemoveShipment(shipment)}
          />
        )}

        {isScanOpen && (
          <ScanShipmentModal
            isLoading={isSubmitting}
            onSubmit={handleScanShipment}
            onClose={() => setIsScanOpen(false)}
          />
        )}

        {scanSuccessData && (
          <ScanSuccessModal
            shipment={scanSuccessData}
            onClose={() => setScanSuccessData(null)}
            onScanAgain={() => {
              setScanSuccessData(null);
              setIsScanOpen(true);
            }}
          />
        )}

        {lockAction && (
          <ConfirmModal
            title={
              lockAction === "lock"
                ? "Konfirmasi Kunci Box"
                : "Konfirmasi Buka Box"
            }
            description={
              lockAction === "lock"
                ? "Setelah dikunci, shipment tidak bisa ditambah atau dikeluarkan dari box."
                : "Box akan dibuka kembali supaya PIC bisa mengubah isi shipment."
            }
            icon={lockAction === "lock" ? LockKeyhole : Unlock}
            confirmLabel={
              lockAction === "lock" ? "Ya, Kunci Box" : "Ya, Buka Box"
            }
            isLoading={isSubmitting}
            onConfirm={handleLockOrUnlockBox}
            onClose={() => setLockAction(null)}
          >
            <div className="tracking-row" style={{ borderRadius: 8 }}>
              <div className="tracking-code mb-1">BOX</div>
              <div
                className="body-font fw-semibold"
                style={{ color: "var(--airmail-ink)", fontSize: "0.88rem" }}
              >
                {safeText(box?.code)} · {activeShipments.length} shipment aktif
              </div>
            </div>
          </ConfirmModal>
        )}

        {isEmptyConfirmOpen && (
          <ConfirmModal
            title="Konfirmasi Kosongkan Isi"
            description="Semua shipment aktif akan dikeluarkan dari box ini."
            icon={RefreshCcw}
            confirmLabel="Ya, Kosongkan Isi"
            isLoading={isSubmitting}
            onConfirm={handleEmptyBox}
            onClose={() => setIsEmptyConfirmOpen(false)}
          >
            <p
              className="body-font mb-0"
              style={{
                color: "var(--airmail-ink)",
                opacity: 0.68,
                fontSize: "0.84rem",
                lineHeight: 1.6,
              }}
            >
              Aksi ini hanya bisa dilakukan selama box masih open dan belum
              dipickup driver.
            </p>
          </ConfirmModal>
        )}

        {isDeleteConfirmOpen && (
          <ConfirmModal
            title="Konfirmasi Hapus Box"
            description="Box akan dihapus dari sistem jika tidak memiliki shipment aktif."
            icon={Trash2}
            confirmLabel="Ya, Hapus Box"
            confirmTone="danger"
            isLoading={isSubmitting}
            onConfirm={handleDeleteBox}
            onClose={() => setIsDeleteConfirmOpen(false)}
          >
            <div className="tracking-row" style={{ borderRadius: 8 }}>
              <div className="tracking-code mb-1">KONDISI BOX</div>
              <div
                className="body-font"
                style={{ color: "var(--airmail-ink)", fontSize: "0.84rem" }}
              >
                {activeShipments.length > 0
                  ? `Masih ada ${activeShipments.length} shipment aktif. Hapus akan ditolak sampai isi dikosongkan.`
                  : "Box kosong dan bisa dihapus."}
              </div>
            </div>
          </ConfirmModal>
        )}

        {isDeleteBlockedOpen && (
          <DeleteBlockedModal
            isLoading={isSubmitting}
            onClose={() => setIsDeleteBlockedOpen(false)}
            onEmpty={handleEmptyBox}
          />
        )}

        {isLeavePromptOpen && hasUnlockedBoxes && (
          <UnlockedBoxLeaveModal
            boxCount={knownUnlockedBoxes.length}
            boxCodes={knownUnlockedBoxes
              .map((item) => item.code)
              .filter(Boolean)}
            isLocking={isLockingBeforeLeave}
            onStay={handleStayOnPage}
            onLeave={continuePendingLeave}
            onLockAndLeave={handleLockUnlockedBoxesAndLeave}
          />
        )}
      </div>
    </MainLayout>
  );
}
