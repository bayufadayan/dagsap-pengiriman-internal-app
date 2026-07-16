import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  AlertTriangle,
  Box,
  Boxes,
  Camera,
  CheckCircle2,
  Download,
  EllipsisVertical,
  Eye,
  ListChecks,
  Loader2,
  LockKeyhole,
  MapPin,
  Package,
  PackageCheck,
  PackagePlus,
  Printer,
  QrCode,
  RefreshCcw,
  ScanLine,
  Search,
  Trash2,
  Unlock,
  X,
  XCircle,
} from "lucide-react";

import MainLayout from "@/layouts/MainLayout";
import Greeting from "@/features/dashboard/components/Greeting";
import { NAV_ITEMS_PIC } from "@/lib/constants/navPic";
import axiosInstance from "@/lib/api/axiosInstance";
import useAuthStore from "@/stores/authStore";

const PAGE_LIMIT = 100;
const ACTIVE_BOX_STATUSES = ["open", "locked", "picked_up"];

function getTodayDate() {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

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

function resolveLocationId(user) {
  return (
    user?.default_location_id ||
    user?.location_id ||
    user?.defaultLocation?.id ||
    user?.location?.id ||
    user?.default_location?.id ||
    ""
  );
}

function resolveLocationName(user, boxes = []) {
  return (
    user?.defaultLocation?.name ||
    user?.location?.name ||
    user?.default_location?.name ||
    boxes[0]?.location?.name ||
    "Lokasi PIC"
  );
}

function getStatusMeta(status) {
  const normalized = String(status || "open").toLowerCase();
  const map = {
    open: {
      label: "Open",
      variant: "pending",
      icon: Unlock,
      description: "Box masih bisa menerima shipment.",
    },
    locked: {
      label: "Terkunci",
      variant: "transit",
      icon: LockKeyhole,
      description: "Box sudah dikunci dan siap untuk pickup driver.",
    },
    picked_up: {
      label: "Dibawa Driver",
      variant: "transit",
      icon: PackageCheck,
      description: "Box sudah diambil driver.",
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
      description: "Box dibatalkan.",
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
    ready_for_pickup: { label: "Siap Pickup", variant: "transit" },
    boxed: { label: "Boxed", variant: "transit" },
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

function isTodayBox(box) {
  return String(box?.box_date || "").slice(0, 10) === getTodayDate();
}

function getActiveShipmentCount(box) {
  return Number(
    box?.active_shipments_count ??
      box?.shipment_count ??
      box?.shipments_count ??
      box?.box_shipments_count ??
      box?.shipments?.length ??
      box?.boxShipments?.filter?.((item) => !item?.removed_at)?.length ??
      0,
  );
}

function resolveActiveCount(box, shipmentCounts) {
  const fetched = shipmentCounts?.[box?.id];
  return typeof fetched === "number" ? fetched : getActiveShipmentCount(box);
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
    params: {
      page: 1,
      limit: PAGE_LIMIT,
      location_id: locationId,
      status: "open",
    },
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
            limit: PAGE_LIMIT,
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
        const shipmentCount = getBoxShipmentsFromResponse(response.data).length;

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

function getBoxShipmentsFromResponse(payload) {
  const data = payload?.data || payload;
  if (Array.isArray(data?.box_shipments)) return data.box_shipments;
  if (Array.isArray(data?.rows)) return data.rows;
  if (Array.isArray(data)) return data;
  return [];
}

function normalizeBoxShipment(entry) {
  const shipment = entry?.shipment || entry;
  return {
    ...shipment,
    boxShipmentId: entry?.id,
    added_at: entry?.added_at,
    removed_at: entry?.removed_at,
    addedBy: entry?.addedBy,
  };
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
    .map((shipment, index) => {
      const item = normalizeBoxShipment(shipment);
      return `
        <tr>
          <td>${index + 1}</td>
          <td>${safeText(item.code)}</td>
          <td>${safeText(item.sender_name)}</td>
          <td>${safeText(item.recipient_name)}</td>
          <td>${safeText(item.status)}</td>
        </tr>
      `;
    })
    .join("");

  popup.document.write(`
    <!doctype html>
    <html>
      <head>
        <title>Print QR Box ${safeText(box?.code)}</title>
        <style>
          * { box-sizing: border-box; }
          body { font-family: Arial, sans-serif; color: #1a2b4c; margin: 32px; }
          .stripe { height: 8px; background: repeating-linear-gradient(135deg,#2563eb 0 18px,#fff 18px 28px,#d63447 28px 46px,#fff 46px 56px); border-radius: 999px; margin-bottom: 24px; }
          h1 { margin: 0 0 4px; font-size: 24px; }
          p { margin: 4px 0; color: rgba(26,43,76,.7); }
          .qr { width: 240px; height: 240px; object-fit: contain; border: 1px dashed #2563eb; border-radius: 16px; padding: 16px; margin: 24px 0; }
          .info { display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px; margin: 18px 0; }
          .card { border: 1px solid #eaf1fb; border-radius: 12px; padding: 12px; }
          .label { font-size: 11px; letter-spacing: .1em; font-weight: 700; color: rgba(26,43,76,.58); text-transform: uppercase; }
          .value { margin-top: 4px; font-weight: 700; }
          table { width: 100%; border-collapse: collapse; margin-top: 18px; font-size: 12px; }
          th, td { border: 1px solid #eaf1fb; padding: 8px; text-align: left; }
          th { background: #eaf1fb; }
          @media print { button { display: none; } body { margin: 18px; } }
        </style>
      </head>
      <body>
        <div class="stripe"></div>
        <h1>${safeText(box?.code)}</h1>
        <p>QR Code Box Operasional PIC</p>
        ${qrUrl ? `<img class="qr" src="${qrUrl}" alt="QR Box" />` : `<div class="qr">QR tidak tersedia</div>`}
        <div class="info">
          <div class="card"><div class="label">Lokasi</div><div class="value">${safeText(box?.location?.name)}</div></div>
          <div class="card"><div class="label">Status</div><div class="value">${getStatusMeta(box?.status).label}</div></div>
          <div class="card"><div class="label">Tanggal Box</div><div class="value">${formatDate(box?.box_date)}</div></div>
          <div class="card"><div class="label">Total Shipment</div><div class="value">${shipments.length}</div></div>
        </div>
        <h2>Daftar Shipment</h2>
        <table>
          <thead><tr><th>No</th><th>Kode</th><th>Pengirim</th><th>Penerima</th><th>Status</th></tr></thead>
          <tbody>${shipmentRows || `<tr><td colspan="5">Belum ada shipment.</td></tr>`}</tbody>
        </table>
        <script>window.onload = () => { window.print(); };</script>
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

function FieldLabel({ children }) {
  return (
    <label
      className="body-font fw-semibold mb-1"
      style={{ color: "var(--airmail-ink)", fontSize: "0.78rem" }}
    >
      {children}
    </label>
  );
}

function TextInput({ style, ...props }) {
  return (
    <input
      {...props}
      className="form-control body-font"
      style={{
        minHeight: 44,
        borderRadius: 6,
        borderColor: "var(--airmail-pale)",
        color: "var(--airmail-ink)",
        fontSize: "0.86rem",
        boxShadow: "none",
        ...style,
      }}
    />
  );
}

function TextArea({ style, ...props }) {
  return (
    <textarea
      {...props}
      className="form-control body-font"
      style={{
        minHeight: 92,
        borderRadius: 6,
        borderColor: "var(--airmail-pale)",
        color: "var(--airmail-ink)",
        fontSize: "0.86rem",
        boxShadow: "none",
        resize: "vertical",
        ...style,
      }}
    />
  );
}

function PrimaryButton({
  children,
  onClick,
  disabled,
  type = "button",
  style,
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className="btn d-flex align-items-center justify-content-center gap-2 fw-semibold"
      style={{
        backgroundColor: "var(--airmail-mid)",
        color: "var(--airmail-white)",
        borderRadius: 6,
        border: "none",
        minHeight: 44,
        padding: "0 1rem",
        fontSize: "0.84rem",
        opacity: disabled ? 0.65 : 1,
        ...style,
      }}
    >
      {children}
    </button>
  );
}

function GhostButton({ children, onClick, disabled, type = "button", style }) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className="btn d-flex align-items-center justify-content-center gap-2 fw-semibold"
      style={{
        border: "1px solid #c3c6d6",
        color: "var(--airmail-ink)",
        backgroundColor: "#fff",
        borderRadius: 6,
        minHeight: 42,
        padding: "0 0.85rem",
        fontSize: "0.82rem",
        opacity: disabled ? 0.55 : 1,
        ...style,
      }}
    >
      {children}
    </button>
  );
}

function SearchBox({ value, onChange, onSubmit, isLoading }) {
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit?.();
      }}
      className="d-flex align-items-center gap-2"
      style={{
        border: "1px solid #c3c6d6",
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
        placeholder="Cari kode box, status, atau catatan..."
        className="border-0 body-font flex-grow-1"
        style={{
          color: "var(--airmail-ink)",
          fontSize: "0.86rem",
          minWidth: 0,
          outline: "none",
          boxShadow: "none",
        }}
      />
      {isLoading && (
        <Loader2 size={16} className="spin" style={{ opacity: 0.55 }} />
      )}
    </form>
  );
}

function StatusFilter({ value, onChange }) {
  const filters = [
    { key: "all", label: "Semua" },
    { key: "open", label: "Open" },
    { key: "locked", label: "Terkunci" },
    { key: "picked_up", label: "Dibawa" },
    { key: "completed", label: "Selesai" },
    { key: "cancelled", label: "Batal" },
  ];

  return (
    <div className="d-flex gap-2 overflow-auto pb-1">
      {filters.map((filter) => {
        const active = value === filter.key;
        return (
          <button
            key={filter.key}
            type="button"
            onClick={() => onChange(filter.key)}
            className="btn body-font fw-semibold flex-shrink-0"
            style={{
              borderRadius: 999,
              border: "1px solid #c3c6d6",
              backgroundColor: active ? "var(--airmail-mid)" : "#fff",
              color: active ? "var(--airmail-white)" : "var(--airmail-ink)",
              fontSize: "0.78rem",
              padding: "0.45rem 0.85rem",
            }}
          >
            {filter.label}
          </button>
        );
      })}
    </div>
  );
}

function StatPill({ label, value, icon: Icon }) {
  return (
    <div
      className="flex-shrink-0"
      style={{
        border: "1px solid #c3c6d6",
        borderRadius: 8,
        padding: "0.8rem 0.9rem",
        minWidth: 146,
        backgroundColor: "#fff",
      }}
    >
      <div className="d-flex align-items-center justify-content-between gap-2 mb-1">
        <span className="tracking-code">{label}</span>
        <Icon size={15} color="var(--airmail-ink)" style={{ opacity: 0.62 }} />
      </div>
      <div
        className="header-font fw-bold"
        style={{ color: "var(--airmail-ink)", fontSize: 22 }}
      >
        {value}
      </div>
    </div>
  );
}

function ModalShell({ children, maxWidth = 520, onClose, fullScreen }) {
  return (
    <div
      className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center"
      style={{
        backgroundColor: fullScreen ? "#000" : "rgba(26,43,76,0.28)",
        zIndex: 1080,
        padding: fullScreen ? 0 : "1rem",
      }}
      onMouseDown={(event) => {
        if (!fullScreen && event.target === event.currentTarget) onClose?.();
      }}
    >
      <div
        className="bg-white w-100"
        style={{
          maxWidth: fullScreen ? "100%" : maxWidth,
          height: fullScreen ? "100%" : "auto",
          borderRadius: fullScreen ? 0 : 10,
          border: fullScreen ? "none" : "1px solid #c3c6d6",
          overflow: "hidden",
          maxHeight: fullScreen ? "100%" : "92vh",
        }}
      >
        {!fullScreen && (
          <div className="airmail-stripe" style={{ height: 6 }} />
        )}
        {children}
      </div>
    </div>
  );
}

function ModalHeader({ icon: Icon, title, description, onClose }) {
  return (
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
          border: "1px solid #c3c6d6",
          color: "var(--airmail-ink)",
        }}
      >
        <X size={16} />
      </button>
    </div>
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
      maxWidth={540}
      onClose={() => {
        if (!isLocking) onStay();
      }}
    >
      <div className="p-3 p-md-4">
        <ModalHeader
          icon={AlertTriangle}
          title="Box Belum Dikunci"
          description={
            isMultiple
              ? `${boxCount} box masih berstatus open. Yakin ingin meninggalkan halaman ini?`
              : "Masih ada box yang berstatus open. Yakin ingin meninggalkan halaman ini?"
          }
          onClose={() => {
            if (!isLocking) onStay();
          }}
        />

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
            Jika ditinggalkan, box berisiko terlupa dikunci sehingga driver
            belum dapat melakukan pickup.
          </p>
        </div>

        <div className="d-flex flex-column flex-md-row gap-2 mt-3">
          <button
            type="button"
            onClick={onLeave}
            disabled={isLocking}
            className="btn w-100 fw-semibold"
            style={{
              border: "1px solid #c3c6d6",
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
      </div>
    </ModalShell>
  );
}

function InfoRow({ label, value }) {
  return (
    <div className="tracking-row">
      <div className="tracking-code mb-1">{label}</div>
      <div
        className="body-font"
        style={{ color: "var(--airmail-ink)", fontSize: "0.84rem" }}
      >
        {safeText(value)}
      </div>
    </div>
  );
}

function EmptyState({
  title = "Data kosong",
  description = "Belum ada data untuk ditampilkan.",
}) {
  return (
    <SoftCard>
      <div className="text-center py-4">
        <Boxes size={36} color="var(--airmail-ink)" style={{ opacity: 0.45 }} />
        <h2
          className="header-font fw-bold mt-3 mb-1"
          style={{ color: "var(--airmail-ink)", fontSize: "1rem" }}
        >
          {title}
        </h2>
        <p
          className="body-font mb-0"
          style={{
            color: "var(--airmail-ink)",
            opacity: 0.62,
            fontSize: "0.84rem",
          }}
        >
          {description}
        </p>
      </div>
    </SoftCard>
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
          Memuat data box...
        </span>
      </div>
    </SoftCard>
  );
}

function Toast({ message, tone = "error", onClose }) {
  if (!message) return null;
  const isError = tone === "error";

  return (
    <div
      className="position-fixed start-50 translate-middle-x"
      style={{ top: 18, zIndex: 1200, width: "min(92vw, 520px)" }}
    >
      <div
        className="d-flex align-items-start justify-content-between gap-3"
        style={{
          border: `1px solid ${isError ? "rgba(200, 72, 42, 0.28)" : "rgba(37, 99, 235, 0.25)"}`,
          backgroundColor: isError ? "#fff7f4" : "#f5f8ff",
          color: isError ? "#c8482a" : "var(--airmail-ink)",
          borderRadius: 8,
          padding: "0.85rem 1rem",
          boxShadow: "0 12px 30px rgba(26,43,76,0.08)",
        }}
      >
        <div className="body-font fw-semibold" style={{ fontSize: "0.84rem" }}>
          {message}
        </div>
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

function MoreMenu({ box, onAction }) {
  const [open, setOpen] = useState(false);
  const canTryDelete = getActiveShipmentCount(box) === 0;

  const actions = [
    { key: "detail", label: "Detail Box", icon: Eye },
    { key: "shipments", label: "Lihat Shipment", icon: ListChecks },
    {
      key: "scan",
      label: "Tambah Shipment",
      icon: ScanLine,
      disabled: box.status !== "open",
    },
    { key: "qr", label: "Lihat QR Code", icon: QrCode },
    {
      key: "download",
      label: "Download QR",
      icon: Download,
      disabled: !box.img_qrcode_url,
    },
    { key: "print", label: "Print QR", icon: Printer },
    {
      key: "empty",
      label: "Kosongkan Isi",
      icon: PackageCheck,
      disabled: box.status !== "open",
    },
    {
      key: "lockToggle",
      label: box.status === "locked" ? "Buka Box" : "Kunci Box",
      icon: box.status === "locked" ? Unlock : LockKeyhole,
      disabled: !["open", "locked"].includes(box.status),
    },
    {
      key: "delete",
      label: "Hapus Box",
      icon: Trash2,
      danger: true,
      disabled: !canTryDelete,
    },
  ];

  return (
    <div className="position-relative">
      <button
        type="button"
        onClick={(event) => {
          event.stopPropagation();
          setOpen((current) => !current);
        }}
        className="btn d-flex align-items-center justify-content-center"
        style={{
          width: 34,
          height: 34,
          borderRadius: 6,
          border: "1px solid #c3c6d6",
          color: "var(--airmail-ink)",
          backgroundColor: "#fff",
        }}
      >
        <EllipsisVertical size={16} />
      </button>

      {open && (
        <div
          className="position-absolute bg-white"
          style={{
            right: 0,
            top: "calc(100% + 6px)",
            width: 230,
            zIndex: 40,
            border: "1px solid #c3c6d6",
            borderRadius: 8,
            overflow: "hidden",
            boxShadow: "0 12px 32px rgba(26,43,76,0.12)",
          }}
        >
          {actions.map((action) => {
            const Icon = action.icon;
            return (
              <button
                key={action.key}
                type="button"
                disabled={action.disabled}
                onClick={(event) => {
                  event.stopPropagation();
                  if (action.disabled) return;
                  setOpen(false);
                  onAction(action.key, box);
                }}
                className="btn w-100 d-flex align-items-center gap-2 text-start"
                style={{
                  borderRadius: 0,
                  border: "none",
                  borderBottom: "1px solid var(--airmail-pale)",
                  color: action.danger ? "#c8482a" : "var(--airmail-ink)",
                  fontSize: "0.82rem",
                  padding: "0.7rem 0.85rem",
                  opacity: action.disabled ? 0.45 : 1,
                }}
              >
                <Icon size={15} />
                {action.label}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

function BoxCard({ box, onAction, shipmentCounts }) {
  const navigate = useNavigate();
  const statusMeta = getStatusMeta(box.status);
  const StatusIcon = statusMeta.icon;
  const activeCount = resolveActiveCount(box, shipmentCounts);

  return (
    <div
      className="tracking-row w-100 text-start border shadow-sm"
      style={{ backgroundColor: "#fff", borderRadius: 8, padding: "1rem" }}
    >
      <div className="d-flex align-items-start justify-content-between gap-3 mb-3">
        <button
          type="button"
          onClick={() => navigate(`/pic/boxes/${box.id}`)}
          className="border-0 bg-transparent p-0 text-start flex-grow-1"
          style={{ minWidth: 0 }}
        >
          <div
            className="d-flex align-items-start gap-3"
            style={{ minWidth: 0 }}
          >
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
              <StatusIcon size={20} />
            </div>
            <div style={{ minWidth: 0 }}>
              <div className="tracking-code mb-1">
                {box.location?.code || "BOX"}
              </div>
              <h3
                className="body-font fw-bold text-truncate mb-1"
                style={{ color: "var(--airmail-ink)", fontSize: "0.95rem" }}
              >
                {box.code}
              </h3>
              <p
                className="body-font mb-0"
                style={{
                  color: "var(--airmail-ink)",
                  opacity: 0.58,
                  fontSize: "0.76rem",
                }}
              >
                {box.location?.name || "-"} · {formatDate(box.box_date)}
              </p>
            </div>
          </div>
        </button>

        <div className="d-flex align-items-start gap-2 flex-shrink-0">
          <span className={`status-stamp status-stamp--${statusMeta.variant}`}>
            {statusMeta.label}
          </span>
          <MoreMenu box={box} onAction={onAction} />
        </div>
      </div>

      <div className="row g-2 mb-3">
        <div className="col-6 col-md-3">
          <InfoTile label="SHIPMENT" value={activeCount} />
        </div>
        <div className="col-6 col-md-3">
          <InfoTile label="LOCKED" value={formatDateTime(box.locked_at)} />
        </div>
        <div className="col-6 col-md-3">
          <InfoTile
            label="PICKED UP"
            value={formatDateTime(box.picked_up_at)}
          />
        </div>
        <div className="col-6 col-md-3">
          <InfoTile label="SELESAI" value={formatDateTime(box.completed_at)} />
        </div>
      </div>

      <div className="d-flex flex-column flex-md-row gap-2">
        <GhostButton onClick={() => onAction("qr", box)} style={{ flex: 1 }}>
          <QrCode size={15} />
          QR Code
        </GhostButton>
        <GhostButton
          onClick={() => onAction("shipments", box)}
          style={{ flex: 1 }}
        >
          <ListChecks size={15} />
          Daftar Shipment
        </GhostButton>
        <PrimaryButton
          onClick={() => onAction("scan", box)}
          disabled={box.status !== "open"}
          style={{ flex: 1 }}
        >
          <ScanLine size={15} />
          Tambah Shipment
        </PrimaryButton>
      </div>
    </div>
  );
}

function InfoTile({ label, value }) {
  return (
    <div
      style={{
        border: "1px solid #c3c6d6",
        borderRadius: 8,
        padding: "0.7rem",
        backgroundColor: "rgba(234, 241, 251, 0.35)",
        height: "100%",
      }}
    >
      <div className="tracking-code mb-1">{label}</div>
      <div
        className="body-font fw-bold text-truncate"
        style={{ color: "var(--airmail-ink)", fontSize: "0.86rem" }}
      >
        {safeText(value, 0)}
      </div>
    </div>
  );
}

function BoxSection({
  title,
  description,
  boxes,
  emptyTitle,
  emptyDescription,
  onAction,
  shipmentCounts,
}) {
  return (
    <SoftCard>
      <SectionTitle icon={Boxes} title={title} description={description} />
      {boxes.length === 0 ? (
        <EmptyState title={emptyTitle} description={emptyDescription} />
      ) : (
        <div className="d-flex flex-column gap-2">
          {boxes.map((box) => (
            <BoxCard
              key={box.id}
              box={box}
              onAction={onAction}
              shipmentCounts={shipmentCounts}
            />
          ))}
        </div>
      )}
    </SoftCard>
  );
}

function QrModal({ box, shipments, onClose, onLoadShipments }) {
  const qrUrl = resolveAssetUrl(box?.img_qrcode_url);

  return (
    <ModalShell maxWidth={620} onClose={onClose}>
      <div
        className="p-3 p-md-4"
        style={{ overflowY: "auto", maxHeight: "calc(92vh - 6px)" }}
      >
        <ModalHeader
          icon={QrCode}
          title="Detail QR Box"
          description="QR box untuk scan, print, dan validasi operasional."
          onClose={onClose}
        />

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
              alt={`QR Box ${box?.code || "box"}`}
              style={{ width: 220, height: 220, objectFit: "contain" }}
            />
          ) : (
            <div className="text-center">
              <QrCode size={82} color="var(--airmail-ink)" strokeWidth={1.55} />
              <div className="tracking-code mt-2">{safeText(box?.code)}</div>
            </div>
          )}
        </div>

        <div className="row g-2 mb-3">
          <div className="col-12 col-md-6">
            <InfoRow label="KODE BOX" value={box?.code} />
          </div>
          <div className="col-12 col-md-6">
            <InfoRow label="STATUS" value={getStatusMeta(box?.status).label} />
          </div>
          <div className="col-12 col-md-6">
            <InfoRow label="LOKASI" value={box?.location?.name} />
          </div>
          <div className="col-12 col-md-6">
            <InfoRow label="TANGGAL BOX" value={formatDate(box?.box_date)} />
          </div>
        </div>

        <div className="d-flex flex-column flex-md-row gap-2">
          <PrimaryButton
            disabled={!qrUrl}
            onClick={() =>
              downloadAsset(qrUrl, `${box?.code || "box"}-qrcode.png`)
            }
            style={{ flex: 1 }}
          >
            <Download size={16} />
            Download QR
          </PrimaryButton>
          <GhostButton
            onClick={async () => {
              const latestShipments = shipments?.length
                ? shipments
                : await onLoadShipments?.(box);
              printQrBox(box, latestShipments || []);
            }}
            style={{ flex: 1 }}
          >
            <Printer size={16} />
            Print QR + Detail
          </GhostButton>
        </div>
      </div>
    </ModalShell>
  );
}

function ConfirmDeleteModal({ box, isSubmitting, onClose, onConfirm }) {
  return (
    <ModalShell onClose={onClose}>
      <div className="p-3 p-md-4">
        <ModalHeader
          icon={Trash2}
          title="Konfirmasi Hapus Box"
          description="Box hanya aman dihapus kalau tidak punya shipment aktif."
          onClose={onClose}
        />

        <div className="tracking-row mb-3">
          <div className="tracking-code mb-1">BOX</div>
          <div
            className="body-font fw-semibold"
            style={{ color: "var(--airmail-ink)" }}
          >
            {box?.code}
          </div>
        </div>

        <div className="d-flex flex-column flex-md-row gap-2">
          <GhostButton
            onClick={onClose}
            disabled={isSubmitting}
            style={{ flex: 1 }}
          >
            Batal
          </GhostButton>
          <PrimaryButton
            onClick={onConfirm}
            disabled={isSubmitting}
            style={{ flex: 1, backgroundColor: "#c8482a" }}
          >
            {isSubmitting ? (
              <Loader2 size={16} className="spin" />
            ) : (
              <Trash2 size={16} />
            )}
            Hapus Box
          </PrimaryButton>
        </div>
      </div>
    </ModalShell>
  );
}

function CannotDeleteModal({
  box,
  activeCount,
  isSubmitting,
  onClose,
  onEmpty,
}) {
  return (
    <ModalShell onClose={onClose}>
      <div className="p-3 p-md-4">
        <ModalHeader
          icon={AlertTriangle}
          title="Box Masih Ada Isinya"
          description="Kosongkan isi box dulu sebelum menghapus box."
          onClose={onClose}
        />

        <div
          className="body-font mb-3"
          style={{
            color: "#c8482a",
            backgroundColor: "rgba(200, 72, 42, 0.08)",
            border: "1px solid rgba(200, 72, 42, 0.22)",
            borderRadius: 8,
            padding: "0.85rem 1rem",
            fontSize: "0.84rem",
          }}
        >
          {box?.code} masih memiliki {activeCount} shipment aktif. Shipment
          harus dikeluarkan dulu dari box open.
        </div>

        <div className="d-flex flex-column flex-md-row gap-2">
          <GhostButton
            onClick={onClose}
            disabled={isSubmitting}
            style={{ flex: 1 }}
          >
            Tutup
          </GhostButton>
          <PrimaryButton
            onClick={onEmpty}
            disabled={isSubmitting || box?.status !== "open"}
            style={{ flex: 1 }}
          >
            {isSubmitting ? (
              <Loader2 size={16} className="spin" />
            ) : (
              <PackageCheck size={16} />
            )}
            Kosongkan Isi
          </PrimaryButton>
        </div>
      </div>
    </ModalShell>
  );
}

function ConfirmEmptyModal({
  box,
  count,
  reason,
  setReason,
  isSubmitting,
  onClose,
  onConfirm,
}) {
  return (
    <ModalShell onClose={onClose}>
      <div className="p-3 p-md-4">
        <ModalHeader
          icon={PackageCheck}
          title="Konfirmasi Kosongkan Isi"
          description="Semua shipment aktif akan dikeluarkan dari box ini."
          onClose={onClose}
        />

        <div className="tracking-row mb-3">
          <div className="tracking-code mb-1">TARGET</div>
          <div
            className="body-font"
            style={{ color: "var(--airmail-ink)", fontSize: "0.84rem" }}
          >
            {box?.code} · {count} shipment aktif
          </div>
        </div>

        <FieldLabel>Alasan</FieldLabel>
        <TextArea
          value={reason}
          onChange={(event) => setReason(event.target.value)}
        />

        <div className="d-flex flex-column flex-md-row gap-2 mt-3">
          <GhostButton
            onClick={onClose}
            disabled={isSubmitting}
            style={{ flex: 1 }}
          >
            Batal
          </GhostButton>
          <PrimaryButton
            onClick={onConfirm}
            disabled={isSubmitting || reason.trim().length < 3}
            style={{ flex: 1 }}
          >
            {isSubmitting ? (
              <Loader2 size={16} className="spin" />
            ) : (
              <PackageCheck size={16} />
            )}
            Kosongkan
          </PrimaryButton>
        </div>
      </div>
    </ModalShell>
  );
}

function ShipmentListModal({
  box,
  shipments,
  isLoading,
  onClose,
  onRemoveOne,
}) {
  return (
    <ModalShell maxWidth={760} onClose={onClose}>
      <div
        className="p-3 p-md-4"
        style={{ overflowY: "auto", maxHeight: "calc(92vh - 6px)" }}
      >
        <ModalHeader
          icon={ListChecks}
          title="Daftar Shipment dalam Box"
          description={
            box?.code || "Isi box aktif dan histori yang sedang dimuat."
          }
          onClose={onClose}
        />

        {isLoading && (
          <div className="d-flex align-items-center justify-content-center gap-2 py-4">
            <Loader2 size={18} className="spin" />
            <span
              className="body-font"
              style={{ color: "var(--airmail-ink)", fontSize: "0.84rem" }}
            >
              Memuat shipment...
            </span>
          </div>
        )}

        {!isLoading && shipments.length === 0 && (
          <EmptyState
            title="Belum ada shipment"
            description="Box ini belum memiliki shipment aktif."
          />
        )}

        {!isLoading && shipments.length > 0 && (
          <div className="d-flex flex-column gap-2">
            {shipments.map((entry, index) => {
              const shipment = normalizeBoxShipment(entry);
              const statusMeta = getShipmentStatusMeta(shipment.status);
              const isActive = !entry?.removed_at;

              return (
                <div
                  key={entry.id || shipment.id || index}
                  className="tracking-row"
                >
                  <div className="d-flex align-items-start justify-content-between gap-3">
                    <div style={{ minWidth: 0 }}>
                      <div className="tracking-code mb-1">{shipment.code}</div>
                      <div
                        className="body-font fw-semibold text-truncate"
                        style={{
                          color: "var(--airmail-ink)",
                          fontSize: "0.86rem",
                        }}
                      >
                        {safeText(shipment.sender_name)} →{" "}
                        {safeText(shipment.recipient_name)}
                      </div>
                      <div
                        className="body-font"
                        style={{
                          color: "var(--airmail-ink)",
                          opacity: 0.58,
                          fontSize: "0.76rem",
                        }}
                      >
                        Ditambahkan: {formatDateTime(entry?.added_at)} ·{" "}
                        {entry?.addedBy?.name || "-"}
                      </div>
                    </div>

                    <div className="d-flex align-items-center gap-2 flex-shrink-0">
                      <span
                        className={`status-stamp status-stamp--${statusMeta.variant}`}
                      >
                        {statusMeta.label}
                      </span>
                      {isActive && box?.status === "open" && (
                        <button
                          type="button"
                          onClick={() => onRemoveOne(box, shipment)}
                          className="btn d-flex align-items-center justify-content-center"
                          style={{
                            width: 34,
                            height: 34,
                            borderRadius: 6,
                            border: "1px solid #c3c6d6",
                            color: "#c8482a",
                          }}
                        >
                          <XCircle size={15} />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </ModalShell>
  );
}

// Komponen Pembantu: Segmented Button Simple
function SegmentedControl({ options, value, onChange, disabled }) {
  return (
    <div
      className="d-flex p-1 mb-3"
      style={{
        backgroundColor: "var(--airmail-pale)",
        borderRadius: 8,
        border: "1px solid #c3c6d6",
      }}
    >
      {options.map((opt) => {
        const isActive = value === opt.value;
        return (
          <button
            key={opt.value}
            type="button"
            disabled={disabled}
            onClick={() => onChange(opt.value)}
            className="btn flex-grow-1 text-center transition-all"
            style={{
              backgroundColor: isActive ? "#fff" : "transparent",
              color: "var(--airmail-ink)",
              border: isActive ? "1px solid #c3c6d6" : "1px solid transparent",
              borderRadius: 6,
              fontSize: "0.82rem",
              fontWeight: isActive ? "600" : "500",
              padding: "0.45rem 0",
              boxShadow: isActive ? "0 2px 4px rgba(26,43,76,0.06)" : "none",
            }}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

// Overlay Kamera Asli (UI & Akses Kamera)
// eslint-disable-next-line no-unused-vars
function ScannerOverlay({ onScan, onClose }) {
  const videoRef = useRef(null);

  useEffect(() => {
    let stream = null;

    async function startCamera() {
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "environment" },
        });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch (err) {
        console.error("Gagal akses kamera:", err);
        // Kalau error/ditolak akses, tetep render UI biar ngga blank banget
      }
    }

    startCamera();

    // Matikan stream kalau modal diclose
    return () => {
      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  return (
    <ModalShell fullScreen onClose={onClose}>
      <div className="position-relative w-100 h-100 bg-black d-flex flex-column align-items-center justify-content-center">
        {/* Video feed dari kamera */}
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className="position-absolute w-100 h-100"
          style={{ objectFit: "cover", zIndex: 1 }}
        />

        {/* Overlay Target Barcode */}
        <div
          className="position-absolute"
          style={{
            zIndex: 2,
            border: "2px dashed rgba(255, 255, 255, 0.7)",
            borderRadius: 16,
            width: 250,
            height: 250,
            boxShadow: "0 0 0 4000px rgba(0,0,0,0.5)", // efek gelap di luar kotak
          }}
        />

        {/* Teks Instruksi */}
        <div
          className="position-absolute text-white text-center w-100 px-4"
          style={{ top: 60, zIndex: 3 }}
        >
          <ScanLine size={32} className="mb-2" />
          <h5 className="fw-bold m-0">Scan Barcode Shipment</h5>
          <p className="opacity-75 small">Arahkan barcode ke dalam kotak</p>
        </div>

        {/* Tombol Close */}
        <button
          onClick={onClose}
          className="btn position-absolute d-flex align-items-center justify-content-center bg-white text-dark rounded-circle shadow"
          style={{ top: 20, right: 20, width: 44, height: 44, zIndex: 3 }}
        >
          <X size={24} />
        </button>
      </div>
    </ModalShell>
  );
}

// Modal Scan Utama
function ScanShipmentModal({
  box,
  scanMode,
  setScanMode,
  manualCode,
  setManualCode,
  suffixCode,
  setSuffixCode,
  scanDate,
  setScanDate,
  isSubmitting,
  onClose,
  onSubmit,
}) {
  const [isScanning, setIsScanning] = useState(false);

  const locName = box?.location?.name || "Lokasi Ini";
  const locCode = box?.location?.code || "LOK";
  const formattedDate = scanDate.replace(/-/g, "");
  const prefix = `SPID-${locCode}-${formattedDate}-`;

  let isSubmitDisabled = isSubmitting;
  if (scanMode === "current") {
    if (suffixCode.trim().length !== 2) isSubmitDisabled = true;
  } else {
    if (manualCode.trim().length < 5) isSubmitDisabled = true;
  }

  const handleEnter = (event) => {
    if (event.key === "Enter" && !isSubmitDisabled) {
      onSubmit();
    }
  };

  return (
    <>
      <ModalShell onClose={onClose}>
        <div className="p-3 p-md-4">
          <ModalHeader
            icon={ScanLine}
            title="Scan Tambah Shipment"
            description="Pilih sumber asal shipment dan masukkan kodenya."
            onClose={onClose}
          />

          <div className="tracking-row mb-3">
            <div className="tracking-code mb-1">BOX TUJUAN</div>
            <div
              className="body-font fw-semibold"
              style={{ color: "var(--airmail-ink)" }}
            >
              {box?.code}
            </div>
          </div>

          <SegmentedControl
            options={[
              { label: `Dari ${locName}`, value: "current" },
              { label: "Input / Scan", value: "manual" },
            ]}
            value={scanMode}
            onChange={setScanMode}
            disabled={isSubmitting}
          />

          {scanMode === "current" && (
            <>
              <div className="mb-3">
                <FieldLabel>Tanggal</FieldLabel>
                <TextInput
                  type="date"
                  value={scanDate}
                  onChange={(event) => setScanDate(event.target.value)}
                  disabled={isSubmitting}
                />
              </div>

              <div className="mb-3">
                <div className="d-flex align-items-center justify-content-between mb-1">
                  <FieldLabel>Kode Shipment</FieldLabel>
                  <span
                    className="fw-semibold"
                    style={{
                      fontSize: "0.75rem",
                      color: "var(--airmail-ink)",
                      opacity: 0.55,
                    }}
                  >
                    2 Digit Akhir
                  </span>
                </div>

                <div
                  className="d-flex align-items-stretch overflow-hidden shadow-sm"
                  style={{
                    borderRadius: 8,
                    border: "1px solid #c3c6d6",
                    backgroundColor: isSubmitting
                      ? "var(--airmail-pale)"
                      : "#fff",
                    transition: "border-color 0.2s ease",
                  }}
                >
                  <div
                    className="d-flex align-items-center px-3"
                    style={{
                      backgroundColor: "var(--airmail-pale)",
                      borderRight: "1px solid #c3c6d6",
                      color: "var(--airmail-ink)",
                      fontWeight: "600",
                      fontSize: "0.86rem",
                      whiteSpace: "nowrap",
                      letterSpacing: "0.5px",
                    }}
                  >
                    {prefix}
                  </div>

                  <TextInput
                    autoFocus
                    maxLength={2}
                    value={suffixCode}
                    onChange={(event) => {
                      const val = event.target.value
                        .replace(/[^a-zA-Z0-9]/g, "")
                        .toUpperCase();
                      setSuffixCode(val);
                    }}
                    placeholder="XX"
                    style={{
                      border: "none",
                      borderRadius: 0,
                      flexGrow: 1,
                      backgroundColor: "transparent",
                      fontSize: "1.05rem",
                      fontWeight: "700",
                      letterSpacing: "3px",
                      textAlign: "center",
                      boxShadow: "none",
                      outline: "none",
                    }}
                    onKeyDown={handleEnter}
                    disabled={isSubmitting}
                  />
                </div>

                <div
                  className="mt-2 body-font"
                  style={{
                    fontSize: "0.76rem",
                    color: "var(--airmail-ink)",
                    opacity: 0.6,
                  }}
                >
                  Ketik 2 digit terakhir dan tekan <strong>Enter</strong>
                </div>
              </div>
            </>
          )}

          {scanMode === "manual" && (
            <div className="mb-3">
              <FieldLabel>Kode Shipment Lengkap</FieldLabel>
              <div className="d-flex gap-2">
                <TextInput
                  autoFocus
                  value={manualCode}
                  onChange={(e) =>
                    setManualCode(
                      e.target.value
                        .replace(/[^a-zA-Z0-9-]/g, "")
                        .toUpperCase(),
                    )
                  }
                  placeholder="SPID-XXX-..."
                  onKeyDown={handleEnter}
                  disabled={isSubmitting}
                  style={{
                    flexGrow: 1,
                    fontSize: "1rem",
                    fontWeight: "600",
                    letterSpacing: "1px",
                  }}
                />
                <button
                  type="button"
                  onClick={() => setIsScanning(true)}
                  disabled={isSubmitting}
                  className="btn d-flex align-items-center justify-content-center text-white"
                  style={{
                    backgroundColor: "var(--airmail-ink)",
                    borderRadius: 6,
                    border: "none",
                    minWidth: 54,
                  }}
                  title="Scan Barcode via Kamera"
                >
                  <Camera size={20} />
                </button>
              </div>
              <div
                className="mt-2 body-font"
                style={{
                  fontSize: "0.76rem",
                  color: "var(--airmail-ink)",
                  opacity: 0.6,
                }}
              >
                Ketik manual atau klik icon kamera untuk scan.
              </div>
            </div>
          )}

          <div className="d-flex flex-column flex-md-row gap-2 mt-3">
            <GhostButton
              onClick={onClose}
              disabled={isSubmitting}
              style={{ flex: 1 }}
            >
              Batal
            </GhostButton>
            <PrimaryButton
              onClick={onSubmit}
              disabled={isSubmitDisabled}
              style={{ flex: 1 }}
            >
              {isSubmitting ? (
                <Loader2 size={16} className="spin" />
              ) : (
                <ScanLine size={16} />
              )}
              Tambah ke Box
            </PrimaryButton>
          </div>
        </div>
      </ModalShell>

      {/* Render Kamera kalau tombol icon Camera diklik */}
      {isScanning && (
        <ScannerOverlay
          onClose={() => setIsScanning(false)}
          onScan={(scannedText) => {
            setManualCode(scannedText);
            setIsScanning(false);
          }}
        />
      )}
    </>
  );
}

function ScanSuccessModal({ result, onScanAgain, onClose }) {
  const shipment = result?.shipment || result?.box_shipment?.shipment;
  const box = result?.box;

  return (
    <ModalShell onClose={onClose}>
      <div className="p-3 p-md-4">
        <ModalHeader
          icon={CheckCircle2}
          title="Scan Berhasil"
          description="Shipment berhasil masuk ke box aktif."
          onClose={onClose}
        />

        <div className="tracking-row mb-3">
          <div className="tracking-code mb-1">SHIPMENT</div>
          <div
            className="body-font fw-semibold"
            style={{ color: "var(--airmail-ink)" }}
          >
            {shipment?.code || "Shipment berhasil ditambahkan"}
          </div>
          <div
            className="body-font"
            style={{
              color: "var(--airmail-ink)",
              opacity: 0.6,
              fontSize: "0.78rem",
            }}
          >
            {safeText(shipment?.sender_name)} →{" "}
            {safeText(shipment?.recipient_name)}
          </div>
        </div>

        <div className="tracking-row mb-3">
          <div className="tracking-code mb-1">BOX</div>
          <div
            className="body-font fw-semibold"
            style={{ color: "var(--airmail-ink)" }}
          >
            {box?.code || "-"}
          </div>
        </div>

        <div className="d-flex flex-column flex-md-row gap-2">
          <PrimaryButton onClick={onScanAgain} style={{ flex: 1 }}>
            <ScanLine size={16} />
            Scan Lainnya
          </PrimaryButton>
          <GhostButton onClick={onClose} style={{ flex: 1 }}>
            Keluar
          </GhostButton>
        </div>
      </div>
    </ModalShell>
  );
}

function ConfirmStatusModal({ box, isSubmitting, onClose, onConfirm }) {
  const isLocked = box?.status === "locked";

  return (
    <ModalShell onClose={onClose}>
      <div className="p-3 p-md-4">
        <ModalHeader
          icon={isLocked ? Unlock : LockKeyhole}
          title={isLocked ? "Konfirmasi Buka Box" : "Konfirmasi Kunci Box"}
          description={
            isLocked
              ? "Box akan dibuka kembali agar shipment bisa ditambah atau dikeluarkan."
              : "Box yang dikunci siap diproses untuk pickup driver."
          }
          onClose={onClose}
        />

        <div className="tracking-row mb-3">
          <div className="tracking-code mb-1">BOX</div>
          <div
            className="body-font fw-semibold"
            style={{ color: "var(--airmail-ink)" }}
          >
            {box?.code}
          </div>
        </div>

        <div className="d-flex flex-column flex-md-row gap-2">
          <GhostButton
            onClick={onClose}
            disabled={isSubmitting}
            style={{ flex: 1 }}
          >
            Batal
          </GhostButton>
          <PrimaryButton
            onClick={onConfirm}
            disabled={isSubmitting}
            style={{ flex: 1 }}
          >
            {isSubmitting ? (
              <Loader2 size={16} className="spin" />
            ) : isLocked ? (
              <Unlock size={16} />
            ) : (
              <LockKeyhole size={16} />
            )}
            {isLocked ? "Buka Box" : "Kunci Box"}
          </PrimaryButton>
        </div>
      </div>
    </ModalShell>
  );
}

export default function PicBoxesPage() {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const locationId = resolveLocationId(user);

  const [boxes, setBoxes] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isFetching, setIsFetching] = useState(false);
  const [isError, setIsError] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [toast, setToast] = useState(null);
  const [keyword, setKeyword] = useState("");
  const [status, setStatus] = useState("all");

  const [shipmentCounts, setShipmentCounts] = useState({});

  const [qrBox, setQrBox] = useState(null);
  const [deleteBox, setDeleteBox] = useState(null);
  const [cannotDeleteBox, setCannotDeleteBox] = useState(null);
  const [cannotDeleteCount, setCannotDeleteCount] = useState(0);
  const [emptyBox, setEmptyBox] = useState(null);
  const [emptyReason, setEmptyReason] = useState(
    "Dikosongkan oleh PIC dari halaman Kelola Box.",
  );
  const [shipmentsBox, setShipmentsBox] = useState(null);
  const [boxShipments, setBoxShipments] = useState([]);
  const [isShipmentListLoading, setIsShipmentListLoading] = useState(false);

  // State untuk Modal Scan
  const [scanBox, setScanBox] = useState(null);
  const [scanMode, setScanMode] = useState("current"); // 'current' | 'manual'
  const [scanManualCode, setScanManualCode] = useState("");
  const [scanCodeSuffix, setScanCodeSuffix] = useState("");
  const [scanDate, setScanDate] = useState(getTodayDate());

  const [scanSuccess, setScanSuccess] = useState(null);
  const [statusBox, setStatusBox] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [unlockedBoxes, setUnlockedBoxes] = useState([]);
  const [isLeavePromptOpen, setIsLeavePromptOpen] = useState(false);
  const [isLockingBeforeLeave, setIsLockingBeforeLeave] = useState(false);

  const bypassLeaveGuardRef = useRef(false);
  const pendingLeaveActionRef = useRef(null);

  const locationName = resolveLocationName(user, boxes);
  const knownUnlockedBoxes = useMemo(() => {
    const boxesById = new Map();

    [...unlockedBoxes, ...boxes]
      .filter(
        (item) =>
          item?.status === "open" &&
          !item?.locked_at &&
          resolveActiveCount(item, shipmentCounts) > 0,
      )
      .forEach((item) => boxesById.set(item.id, item));

    return [...boxesById.values()];
  }, [boxes, shipmentCounts, unlockedBoxes]);
  const hasUnlockedBoxes = knownUnlockedBoxes.length > 0;

  const refreshUnlockedBoxes = useCallback(async () => {
    if (!locationId) {
      setUnlockedBoxes([]);
      return [];
    }

    const rows = await fetchOpenBoxesByLocation(locationId);
    setUnlockedBoxes(rows);
    return rows;
  }, [locationId]);

  async function loadBoxShipments(box, activeOnly = true) {
    const response = await axiosInstance.get(`/boxes/${box.id}/shipments`, {
      params: { active_only: activeOnly },
    });
    return getBoxShipmentsFromResponse(response.data);
  }

  const fetchShipmentCounts = useCallback(async (boxList) => {
    if (!boxList?.length) return;

    const entries = await Promise.all(
      boxList.map(async (box) => {
        try {
          const shipments = await loadBoxShipments(box, true);
          return [box.id, shipments.length];
        } catch {
          return [box.id, getActiveShipmentCount(box)];
        }
      }),
    );

    setShipmentCounts((previous) => ({
      ...previous,
      ...Object.fromEntries(entries),
    }));
  }, []);

  const fetchBoxes = useCallback(
    async ({ silent = false } = {}) => {
      if (!locationId) {
        setBoxes([]);
        setIsLoading(false);
        setIsError(false);
        return;
      }

      if (silent) setIsFetching(true);
      else setIsLoading(true);
      setIsError(false);
      setErrorMessage("");

      const params = {
        page: 1,
        limit: PAGE_LIMIT,
        location_id: locationId,
        ...(keyword.trim() ? { q: keyword.trim() } : {}),
        ...(status !== "all" ? { status } : {}),
      };

      try {
        let response;

        try {
          response = await axiosInstance.get("/boxes", { params });
          // eslint-disable-next-line no-unused-vars
        } catch (adminError) {
          response = await axiosInstance.get("/boxes/search", {
            params: {
              location_id: locationId,
              ...(keyword.trim() ? { q: keyword.trim() } : {}),
              ...(status !== "all" ? { status } : {}),
            },
          });
        }

        const rows = resolveRows(response.data?.data);
        setBoxes(rows);
        setUnlockedBoxes((current) => {
          const boxesById = new Map(current.map((item) => [item.id, item]));
          rows
            .filter((item) => item?.status === "open" && !item?.locked_at)
            .forEach((item) => boxesById.set(item.id, item));
          return [...boxesById.values()];
        });
        fetchShipmentCounts(rows);
      } catch (error) {
        setIsError(true);
        setErrorMessage(getErrorMessage(error, "Gagal mengambil data box."));
      } finally {
        setIsLoading(false);
        setIsFetching(false);
      }
    },
    [fetchShipmentCounts, keyword, locationId, status],
  );

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchBoxes();
  }, [fetchBoxes]);

  useEffect(() => {
    if (!locationId) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    refreshUnlockedBoxes().catch(() => {});
  }, [locationId, refreshUnlockedBoxes]);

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
      );
    } finally {
      setIsLockingBeforeLeave(false);
    }
  }

  function showToast(message, tone = "error") {
    setToast({ message, tone });
    window.clearTimeout(showToast.timeoutId);
    showToast.timeoutId = window.setTimeout(() => setToast(null), 3800);
  }

  async function openShipmentList(box) {
    setShipmentsBox(box);
    setIsShipmentListLoading(true);
    setBoxShipments([]);

    try {
      const shipments = await loadBoxShipments(box, true);
      setBoxShipments(shipments);
      setShipmentCounts((previous) => ({
        ...previous,
        [box.id]: shipments.length,
      }));
    } catch (error) {
      showToast(getErrorMessage(error, "Gagal mengambil daftar shipment."));
      setShipmentsBox(null);
    } finally {
      setIsShipmentListLoading(false);
    }
  }

  async function handleCreateBox() {
    if (!locationId) {
      showToast("Lokasi akun PIC belum tersedia.");
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await axiosInstance.post("/boxes", {
        location_id: locationId,
        box_date: getTodayDate(),
        notes: "Box dibuat otomatis dari halaman Kelola Box PIC.",
      });

      const createdBox = response.data?.data;
      showToast(response.data?.message || "Box berhasil disiapkan.", "success");
      if (createdBox?.id) {
        setShipmentCounts((previous) => ({ ...previous, [createdBox.id]: 0 }));
      }
      await fetchBoxes({ silent: true });
      await refreshUnlockedBoxes().catch(() => {});
      if (createdBox) setQrBox(createdBox);
    } catch (error) {
      showToast(getErrorMessage(error, "Gagal membuat box."));
    } finally {
      setIsSubmitting(false);
    }
  }

  async function prepareDeleteBox(box) {
    setIsSubmitting(true);
    try {
      const shipments = await loadBoxShipments(box, true);
      setShipmentCounts((previous) => ({
        ...previous,
        [box.id]: shipments.length,
      }));
      if (shipments.length > 0) {
        setCannotDeleteBox(box);
        setCannotDeleteCount(shipments.length);
        return;
      }
      setDeleteBox(box);
      // eslint-disable-next-line no-unused-vars
    } catch (error) {
      const count = resolveActiveCount(box, shipmentCounts);
      if (count > 0) {
        setCannotDeleteBox(box);
        setCannotDeleteCount(count);
      } else {
        setDeleteBox(box);
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  async function confirmDeleteBox() {
    if (!deleteBox) return;

    setIsSubmitting(true);
    try {
      await axiosInstance.delete(`/boxes/${deleteBox.id}`);
      showToast("Box berhasil dihapus.", "success");
      setDeleteBox(null);
      setShipmentCounts((previous) => {
        const next = { ...previous };
        delete next[deleteBox.id];
        return next;
      });
      await fetchBoxes({ silent: true });
      await refreshUnlockedBoxes().catch(() => {});
    } catch (error) {
      showToast(getErrorMessage(error, "Gagal menghapus box."));
    } finally {
      setIsSubmitting(false);
    }
  }

  async function openEmptyModal(box) {
    setEmptyBox(box);
    setEmptyReason("Dikosongkan oleh PIC dari halaman Kelola Box.");
    setCannotDeleteBox(null);

    try {
      const shipments = await loadBoxShipments(box, true);
      setBoxShipments(shipments);
      setShipmentCounts((previous) => ({
        ...previous,
        [box.id]: shipments.length,
      }));
    } catch {
      setBoxShipments([]);
    }
  }

  async function confirmEmptyBox() {
    if (!emptyBox) return;

    setIsSubmitting(true);
    try {
      const shipments = boxShipments.length
        ? boxShipments
        : await loadBoxShipments(emptyBox, true);

      if (shipments.length === 0) {
        showToast("Box sudah kosong.", "success");
        setEmptyBox(null);
        await fetchBoxes({ silent: true });
        return;
      }

      for (const entry of shipments) {
        const shipment = normalizeBoxShipment(entry);
        await axiosInstance.post(`/boxes/${emptyBox.id}/remove-shipment`, {
          shipment_id: shipment.id,
          reason: emptyReason.trim(),
        });
      }

      showToast("Isi box berhasil dikosongkan.", "success");
      setShipmentCounts((previous) => ({ ...previous, [emptyBox.id]: 0 }));
      setEmptyBox(null);
      setCannotDeleteBox(null);
      setShipmentsBox(null);
      setBoxShipments([]);
      await fetchBoxes({ silent: true });
    } catch (error) {
      showToast(getErrorMessage(error, "Gagal mengosongkan isi box."));
    } finally {
      setIsSubmitting(false);
    }
  }

  async function removeSingleShipment(box, shipment) {
    setIsSubmitting(true);
    try {
      await axiosInstance.post(`/boxes/${box.id}/remove-shipment`, {
        shipment_id: shipment.id,
        reason:
          "Shipment dikeluarkan manual oleh PIC dari daftar shipment box.",
      });
      showToast("Shipment berhasil dikeluarkan dari box.", "success");
      const shipments = await loadBoxShipments(box, true);
      setBoxShipments(shipments);
      setShipmentCounts((previous) => ({
        ...previous,
        [box.id]: shipments.length,
      }));
      await fetchBoxes({ silent: true });
    } catch (error) {
      showToast(getErrorMessage(error, "Gagal mengeluarkan shipment."));
    } finally {
      setIsSubmitting(false);
    }
  }

  async function submitScanShipment() {
    if (!scanBox) return;

    // eslint-disable-next-line no-useless-assignment
    let fullShipmentCode = "";

    if (scanMode === "current") {
      if (scanCodeSuffix.trim().length !== 2) return;
      const formattedDate = scanDate.replace(/-/g, "");
      const locationCode = scanBox?.location?.code || "LOK";
      fullShipmentCode = `SPID-${locationCode}-${formattedDate}-${scanCodeSuffix.trim()}`;
    } else {
      if (scanManualCode.trim().length < 5) return;
      fullShipmentCode = scanManualCode.trim();
    }

    setIsSubmitting(true);
    try {
      const response = await axiosInstance.post(
        `/boxes/${scanBox.id}/scan-shipment`,
        {
          shipment_code: fullShipmentCode,
          notes: "Shipment ditambahkan melalui halaman Kelola Box PIC.",
        },
      );

      setScanSuccess(response.data?.data || response.data);
      // Reset input
      setScanCodeSuffix("");
      setScanManualCode("");

      setShipmentCounts((previous) => ({
        ...previous,
        [scanBox.id]:
          (previous[scanBox.id] ?? getActiveShipmentCount(scanBox)) + 1,
      }));
      await fetchBoxes({ silent: true });
    } catch (error) {
      showToast(getErrorMessage(error, "Gagal menambahkan shipment ke box."));
    } finally {
      setIsSubmitting(false);
    }
  }

  async function confirmToggleStatusBox() {
    if (!statusBox) return;
    const isLocked = statusBox.status === "locked";

    setIsSubmitting(true);
    try {
      if (isLocked) {
        await axiosInstance.patch(`/boxes/${statusBox.id}`, {
          status: "open",
          locked_at: null,
          notes: statusBox.notes || "Box dibuka kembali oleh PIC.",
        });
        showToast("Box berhasil dibuka kembali.", "success");
      } else {
        await axiosInstance.post(`/boxes/${statusBox.id}/lock`, {
          notes: "Box dikunci oleh PIC dari halaman Kelola Box.",
        });
        showToast("Box berhasil dikunci.", "success");
      }

      setStatusBox(null);
      await fetchBoxes({ silent: true });
      await refreshUnlockedBoxes().catch(() => {});
    } catch (error) {
      showToast(
        getErrorMessage(
          error,
          isLocked ? "Gagal membuka box." : "Gagal mengunci box.",
        ),
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handlePrintBox(box) {
    try {
      const shipments = await loadBoxShipments(box, true);
      printQrBox(box, shipments);
    } catch {
      printQrBox(box, []);
    }
  }

  async function handleAction(action, box) {
    if (action === "detail") navigate(`/pic/boxes/${box.id}`);
    if (action === "qr") setQrBox(box);
    if (action === "download")
      downloadAsset(
        resolveAssetUrl(box.img_qrcode_url),
        `${box.code}-qrcode.png`,
      );
    if (action === "print") handlePrintBox(box);
    if (action === "shipments") openShipmentList(box);
    if (action === "scan") {
      setScanBox(box);
      setScanCodeSuffix("");
      setScanManualCode("");
      setScanDate(getTodayDate());
      setScanMode("current");
    }
    if (action === "empty") openEmptyModal(box);
    if (action === "lockToggle") setStatusBox(box);
    if (action === "delete") prepareDeleteBox(box);
  }

  const filteredBoxes = useMemo(() => {
    const normalizedKeyword = keyword.trim().toLowerCase();

    return boxes.filter((box) => {
      const matchesKeyword =
        !normalizedKeyword ||
        [
          box.code,
          box.status,
          box.notes,
          box.location?.name,
          box.location?.code,
        ]
          .filter(Boolean)
          .some((value) =>
            String(value).toLowerCase().includes(normalizedKeyword),
          );

      const matchesStatus = status === "all" || box.status === status;
      return matchesKeyword && matchesStatus;
    });
  }, [boxes, keyword, status]);

  const activeTodayBoxes = useMemo(
    () =>
      filteredBoxes.filter(
        (box) =>
          isTodayBox(box) &&
          ACTIVE_BOX_STATUSES.includes(String(box.status).toLowerCase()),
      ),
    [filteredBoxes],
  );

  const historyBoxes = useMemo(
    () =>
      filteredBoxes.filter(
        (box) =>
          !isTodayBox(box) ||
          !ACTIVE_BOX_STATUSES.includes(String(box.status).toLowerCase()),
      ),
    [filteredBoxes],
  );

  const stats = useMemo(
    () => ({
      today: activeTodayBoxes.length,
      open: filteredBoxes.filter((box) => box.status === "open").length,
      locked: filteredBoxes.filter((box) => box.status === "locked").length,
      shipments: filteredBoxes.reduce(
        (total, box) => total + resolveActiveCount(box, shipmentCounts),
        0,
      ),
    }),
    [activeTodayBoxes.length, filteredBoxes, shipmentCounts],
  );

  const activeShipmentCountForEmpty =
    boxShipments.length || resolveActiveCount(emptyBox || {}, shipmentCounts);

  return (
    <MainLayout navItems={NAV_ITEMS_PIC} greeting={<Greeting />}>
      <Toast
        message={toast?.message}
        tone={toast?.tone}
        onClose={() => setToast(null)}
      />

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
              <p
                className="body-font mb-1"
                style={{
                  color: "var(--airmail-ink)",
                  opacity: 0.65,
                  fontSize: "0.8rem",
                }}
              >
                Kelola box operasional {isFetching ? "· memperbarui..." : ""}
              </p>
              <h1
                className="header-font fw-bold mb-1"
                style={{ color: "var(--airmail-ink)", fontSize: "1.35rem" }}
              >
                Kelola Box
              </h1>
              <div className="d-flex align-items-center gap-2">
                <MapPin
                  size={15}
                  color="var(--airmail-ink)"
                  style={{ opacity: 0.58 }}
                />
                <span
                  className="body-font"
                  style={{
                    color: "var(--airmail-ink)",
                    opacity: 0.62,
                    fontSize: "0.8rem",
                  }}
                >
                  {locationName}
                </span>
              </div>
            </div>

            <PrimaryButton
              onClick={handleCreateBox}
              disabled={isSubmitting || !locationId}
              style={{ minWidth: 164 }}
            >
              {isSubmitting ? (
                <Loader2 size={16} className="spin" />
              ) : (
                <PackagePlus size={16} />
              )}
              Buat Box Baru
            </PrimaryButton>
          </div>

          <div className="d-flex gap-3 mb-4 overflow-auto pb-1">
            <StatPill icon={Boxes} label="AKTIF HARI INI" value={stats.today} />
            <StatPill icon={Unlock} label="OPEN" value={stats.open} />
            <StatPill
              icon={LockKeyhole}
              label="TERKUNCI"
              value={stats.locked}
            />
            <StatPill icon={Package} label="SHIPMENT" value={stats.shipments} />
          </div>

          <SoftCard className="mb-3">
            <div className="row g-3 align-items-center">
              <div className="col-12 col-lg-7">
                <SearchBox
                  value={keyword}
                  onChange={setKeyword}
                  onSubmit={() => fetchBoxes({ silent: true })}
                  isLoading={isFetching}
                />
              </div>
              <div className="col-12 col-lg-5">
                <div className="d-flex align-items-center gap-2 justify-content-lg-end">
                  <GhostButton
                    onClick={() => fetchBoxes({ silent: true })}
                    disabled={isFetching}
                  >
                    <RefreshCcw size={15} />
                    Refresh
                  </GhostButton>
                  <GhostButton
                    onClick={() => {
                      setKeyword("");
                      setStatus("all");
                    }}
                  >
                    Reset
                  </GhostButton>
                </div>
              </div>
              <div className="col-12">
                <StatusFilter value={status} onChange={setStatus} />
              </div>
            </div>
          </SoftCard>

          {!locationId && (
            <EmptyState
              title="Lokasi PIC belum tersedia"
              description="Akun PIC perlu punya default location agar bisa mengelola box."
            />
          )}

          {locationId && isLoading && <LoadingState />}

          {locationId && isError && !isLoading && (
            <SoftCard>
              <div className="text-center py-4">
                <AlertTriangle size={32} color="#c8482a" className="mb-2" />
                <h2
                  className="header-font fw-bold mb-1"
                  style={{ color: "var(--airmail-ink)", fontSize: "1rem" }}
                >
                  Gagal memuat box
                </h2>
                <p
                  className="body-font mb-3"
                  style={{
                    color: "var(--airmail-ink)",
                    opacity: 0.62,
                    fontSize: "0.84rem",
                  }}
                >
                  {errorMessage}
                </p>
                <PrimaryButton
                  onClick={() => fetchBoxes()}
                  style={{ margin: "0 auto" }}
                >
                  <RefreshCcw size={16} />
                  Muat Ulang
                </PrimaryButton>
              </div>
            </SoftCard>
          )}

          {locationId && !isLoading && !isError && (
            <div className="d-flex flex-column gap-4">
              <BoxSection
                title="Daftar Box Aktif Hari Ini"
                description="Box hari ini yang masih open, terkunci, atau sedang dibawa driver."
                boxes={activeTodayBoxes}
                emptyTitle="Belum ada box aktif hari ini"
                emptyDescription="Buat box baru untuk memulai proses scan shipment hari ini."
                onAction={handleAction}
                shipmentCounts={shipmentCounts}
              />

              <BoxSection
                title="Riwayat Box Sebelumnya"
                description="Box dari hari sebelumnya atau box hari ini yang sudah selesai/batal."
                boxes={historyBoxes}
                emptyTitle="Belum ada riwayat box"
                emptyDescription="Riwayat box akan muncul setelah box selesai, batal, atau melewati hari berjalan."
                onAction={handleAction}
                shipmentCounts={shipmentCounts}
              />
            </div>
          )}
        </div>
      </div>

      {qrBox && (
        <QrModal
          box={qrBox}
          shipments={boxShipments}
          onClose={() => setQrBox(null)}
          onLoadShipments={loadBoxShipments}
        />
      )}

      {deleteBox && (
        <ConfirmDeleteModal
          box={deleteBox}
          isSubmitting={isSubmitting}
          onClose={() => setDeleteBox(null)}
          onConfirm={confirmDeleteBox}
        />
      )}

      {cannotDeleteBox && (
        <CannotDeleteModal
          box={cannotDeleteBox}
          activeCount={cannotDeleteCount}
          isSubmitting={isSubmitting}
          onClose={() => setCannotDeleteBox(null)}
          onEmpty={() => openEmptyModal(cannotDeleteBox)}
        />
      )}

      {emptyBox && (
        <ConfirmEmptyModal
          box={emptyBox}
          count={activeShipmentCountForEmpty}
          reason={emptyReason}
          setReason={setEmptyReason}
          isSubmitting={isSubmitting}
          onClose={() => setEmptyBox(null)}
          onConfirm={confirmEmptyBox}
        />
      )}

      {shipmentsBox && (
        <ShipmentListModal
          box={shipmentsBox}
          shipments={boxShipments}
          isLoading={isShipmentListLoading}
          onClose={() => setShipmentsBox(null)}
          onRemoveOne={removeSingleShipment}
        />
      )}

      {scanBox && !scanSuccess && (
        <ScanShipmentModal
          box={scanBox}
          scanMode={scanMode}
          setScanMode={setScanMode}
          manualCode={scanManualCode}
          setManualCode={setScanManualCode}
          suffixCode={scanCodeSuffix}
          setSuffixCode={setScanCodeSuffix}
          scanDate={scanDate}
          setScanDate={setScanDate}
          isSubmitting={isSubmitting}
          onClose={() => setScanBox(null)}
          onSubmit={submitScanShipment}
        />
      )}

      {scanSuccess && (
        <ScanSuccessModal
          result={scanSuccess}
          onScanAgain={() => {
            setScanSuccess(null);
            setScanCodeSuffix("");
            setScanManualCode("");
          }}
          onClose={() => {
            setScanSuccess(null);
            setScanBox(null);
          }}
        />
      )}

      {statusBox && (
        <ConfirmStatusModal
          box={statusBox}
          isSubmitting={isSubmitting}
          onClose={() => setStatusBox(null)}
          onConfirm={confirmToggleStatusBox}
        />
      )}

      {isLeavePromptOpen && hasUnlockedBoxes && (
        <UnlockedBoxLeaveModal
          boxCount={knownUnlockedBoxes.length}
          boxCodes={knownUnlockedBoxes.map((item) => item.code).filter(Boolean)}
          isLocking={isLockingBeforeLeave}
          onStay={handleStayOnPage}
          onLeave={continuePendingLeave}
          onLockAndLeave={handleLockUnlockedBoxesAndLeave}
        />
      )}
    </MainLayout>
  );
}
