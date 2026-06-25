import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  AlertTriangle,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  Clock3,
  Eye,
  Filter,
  Loader2,
  MapPin,
  MoreVertical,
  Package,
  PackageCheck,
  PackageSearch,
  RefreshCcw,
  RotateCcw,
  Search,
  Send,
  Trash2,
  X,
  XCircle,
} from "lucide-react";

import MainLayout from "@/layouts/MainLayout";
import Greeting from "@/features/dashboard/components/Greeting";
import { NAV_ITEMS_USER } from "@/lib/constants/navUser";
import axiosInstance from "@/lib/api/axiosInstance";

const PAGE_LIMIT = 10;

const CANCELABLE_STATUSES = ["pending", "at_origin", "boxed", "ready_for_pickup"];

const STATUS_FILTERS = [
  { key: "all", label: "Semua" },
  { key: "pending", label: "Pending" },
  { key: "at_origin", label: "Di Asal" },
  { key: "boxed", label: "Boxed" },
  { key: "ready_for_pickup", label: "Siap Pickup" },
  { key: "in_transit", label: "Berjalan" },
  { key: "completed", label: "Selesai" },
  { key: "cancelled", label: "Batal" },
];

function getStatusMeta(status) {
  const normalizedStatus = String(status || "pending").toLowerCase();

  const map = {
    pending: {
      label: "Menunggu",
      variant: "pending",
      icon: Clock3,
      description: "Shipment baru dibuat dan menunggu diproses.",
    },
    at_origin: {
      label: "Di Lokasi Asal",
      variant: "pending",
      icon: MapPin,
      description: "Shipment masih berada di lokasi asal.",
    },
    boxed: {
      label: "Dalam Box",
      variant: "transit",
      icon: Package,
      description: "Shipment sudah masuk ke box.",
    },
    ready_for_pickup: {
      label: "Siap Pickup",
      variant: "transit",
      icon: PackageSearch,
      description: "Shipment siap dijemput driver.",
    },
    picked_up: {
      label: "Dipickup",
      variant: "transit",
      icon: Send,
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
      description: "Shipment sudah diterima.",
    },
    confirmed: {
      label: "Dikonfirmasi",
      variant: "done",
      icon: CheckCircle2,
      description: "Penerimaan shipment sudah dikonfirmasi.",
    },
    completed: {
      label: "Selesai",
      variant: "done",
      icon: CheckCircle2,
      description: "Shipment selesai diproses.",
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
      description: "Shipment sedang dikembalikan.",
    },
    cancelled: {
      label: "Dibatalkan",
      variant: "urgent",
      icon: XCircle,
      description: "Shipment sudah dibatalkan.",
    },
  };

  return (
    map[normalizedStatus] || {
      label: normalizedStatus.replaceAll("_", " ") || "Tidak Diketahui",
      variant: "pending",
      icon: Clock3,
      description: "Status shipment belum dikenali tampilan.",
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

function getLocationName(value) {
  if (!value) return "-";
  if (typeof value === "string") return value;
  return value.name || value.code || "-";
}

function resolveListResponse(response, fallbackPage = 1) {
  const result = response?.data?.data || response?.data || {};

  return {
    rows: Array.isArray(result.rows) ? result.rows : [],
    pagination: result.pagination || {
      page: fallbackPage,
      limit: PAGE_LIMIT,
      totalData: 0,
      totalPage: 1,
    },
  };
}

function resolveTrackingResponse(response) {
  const data = response?.data?.data || response?.data || {};

  return {
    shipment: data.shipment || null,
    timeline: Array.isArray(data.timeline) ? data.timeline : [],
  };
}

function canCancelShipment(shipment) {
  return CANCELABLE_STATUSES.includes(String(shipment?.status || "").toLowerCase());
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
      <div className="d-flex align-items-start gap-2" style={{ minWidth: 0 }}>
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

        <div style={{ minWidth: 0 }}>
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

function TextArea({ style, ...props }) {
  return (
    <textarea
      {...props}
      className="form-control body-font"
      style={{
        minHeight: 98,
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
        placeholder="Cari kode shipment, penerima, lokasi..."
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

function RoundTripToggle({ isActive, onChange }) {
  return (
    <button
      type="button"
      onClick={() => onChange(!isActive)}
      className="btn d-flex align-items-center justify-content-between gap-3 w-100 fw-semibold"
      style={{
        border: "1px solid var(--airmail-pale)",
        color: isActive ? "var(--airmail-mid)" : "var(--airmail-ink)",
        backgroundColor: isActive ? "var(--airmail-pale)" : "#fff",
        borderRadius: 6,
        minHeight: 44,
        fontSize: "0.84rem",
      }}
    >
      <span className="d-flex align-items-center gap-2">
        <RotateCcw size={16} />
        Round Trip
      </span>
      <span className="tracking-code">{isActive ? "AKTIF" : "SEMUA"}</span>
    </button>
  );
}

function SummaryTile({ label, value, icon: Icon, tone = "info" }) {
  const tones = {
    info: { bg: "var(--airmail-pale)", color: "var(--airmail-ink)" },
    done: { bg: "rgba(46, 125, 90, 0.12)", color: "#2e7d5a" },
    urgent: { bg: "rgba(200, 72, 42, 0.1)", color: "#c8482a" },
  };
  const selectedTone = tones[tone] || tones.info;

  return (
    <div
      className="tracking-row d-flex align-items-center justify-content-between gap-3"
      style={{ borderRadius: 8 }}
    >
      <div>
        <div className="tracking-code mb-1">{label}</div>
        <div
          className="header-font fw-bold"
          style={{ color: "var(--airmail-ink)", fontSize: "1.05rem", lineHeight: 1 }}
        >
          {value}
        </div>
      </div>

      <div
        className="d-flex align-items-center justify-content-center"
        style={{
          width: 34,
          height: 34,
          borderRadius: 6,
          backgroundColor: selectedTone.bg,
          color: selectedTone.color,
        }}
      >
        <Icon size={16} />
      </div>
    </div>
  );
}

function ShipmentSummary({ summary, isRoundTripOnly }) {
  return (
    <SoftCard>
      <div className="airmail-stripe mb-3" style={{ height: 6, borderRadius: 999 }} />

      <SectionTitle
        icon={Package}
        title="Ringkasan"
        description={
          isRoundTripOnly
            ? "Data sedang difilter round trip."
            : "Berdasarkan data yang sedang tampil."
        }
      />

      <div className="d-flex flex-column gap-2">
        <SummaryTile label="TOTAL" value={summary.total} icon={Package} />
        <SummaryTile label="AKTIF" value={summary.active} icon={Send} />
        <SummaryTile label="SELESAI" value={summary.done} icon={CheckCircle2} tone="done" />
        <SummaryTile label="BATAL" value={summary.cancelled} icon={XCircle} tone="urgent" />
      </div>
    </SoftCard>
  );
}

function EmptyState({ isFiltered }) {
  return (
    <SoftCard>
      <div className="text-center py-4">
        <div
          className="d-inline-flex align-items-center justify-content-center mb-3"
          style={{
            width: 54,
            height: 54,
            borderRadius: 12,
            backgroundColor: "var(--airmail-pale)",
            color: "var(--airmail-ink)",
          }}
        >
          <PackageSearch size={24} />
        </div>

        <h2
          className="header-font fw-bold mb-1"
          style={{ color: "var(--airmail-ink)", fontSize: "1rem" }}
        >
          {isFiltered ? "Shipment tidak ditemukan" : "Belum ada shipment"}
        </h2>

        <p
          className="body-font mb-0"
          style={{ color: "var(--airmail-ink)", opacity: 0.62, fontSize: "0.84rem" }}
        >
          {isFiltered
            ? "Coba ubah kata kunci atau status filter."
            : "Shipment yang Anda buat akan muncul di sini."}
        </p>
      </div>
    </SoftCard>
  );
}

function LoadingState() {
  return (
    <SoftCard>
      <div className="d-flex align-items-center justify-content-center gap-2 py-4">
        <Loader2 size={18} className="spin" color="var(--airmail-ink)" />
        <span
          className="body-font"
          style={{ color: "var(--airmail-ink)", opacity: 0.68, fontSize: "0.86rem" }}
        >
          Memuat shipment...
        </span>
      </div>
    </SoftCard>
  );
}

function ErrorState({ message, onRetry }) {
  return (
    <SoftCard>
      <div className="text-center py-4">
        <XCircle size={28} color="#c8482a" className="mb-2" />
        <h2
          className="header-font fw-bold mb-1"
          style={{ color: "var(--airmail-ink)", fontSize: "1rem" }}
        >
          Gagal memuat shipment
        </h2>
        <p
          className="body-font mb-3"
          style={{ color: "var(--airmail-ink)", opacity: 0.62, fontSize: "0.84rem" }}
        >
          {message || "Silakan coba lagi."}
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

function Toast({ toast, onClose }) {
  if (!toast) return null;

  const isError = toast.type === "error";

  return (
    <div
      className="position-fixed"
      style={{
        right: 16,
        top: 16,
        zIndex: 1090,
        width: "min(360px, calc(100vw - 32px))",
      }}
    >
      <div
        className="bg-white d-flex align-items-start gap-3"
        style={{
          border: `1px solid ${isError ? "rgba(200, 72, 42, 0.25)" : "var(--airmail-pale)"}`,
          borderRadius: 8,
          padding: "0.9rem",
          boxShadow: "0 10px 30px rgba(26,43,76,0.1)",
        }}
      >
        <div
          className="d-flex align-items-center justify-content-center flex-shrink-0"
          style={{
            width: 32,
            height: 32,
            borderRadius: 6,
            backgroundColor: isError ? "rgba(200, 72, 42, 0.1)" : "var(--airmail-pale)",
            color: isError ? "#c8482a" : "var(--airmail-ink)",
          }}
        >
          {isError ? <AlertTriangle size={16} /> : <CheckCircle2 size={16} />}
        </div>

        <div className="flex-grow-1" style={{ minWidth: 0 }}>
          <div
            className="body-font fw-semibold mb-1"
            style={{ color: "var(--airmail-ink)", fontSize: "0.86rem" }}
          >
            {isError ? "Terjadi Kesalahan" : "Berhasil"}
          </div>
          <div
            className="body-font"
            style={{ color: "var(--airmail-ink)", opacity: 0.68, fontSize: "0.8rem" }}
          >
            {toast.message}
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="btn p-0 d-flex align-items-center justify-content-center"
          style={{ color: "var(--airmail-ink)", opacity: 0.55 }}
        >
          <X size={16} />
        </button>
      </div>
    </div>
  );
}

function ModalShell({ children, maxWidth = 520, onClose }) {
  return (
    <div
      className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-end align-items-md-center justify-content-center"
      style={{
        backgroundColor: "rgba(26,43,76,0.28)",
        zIndex: 1050,
        padding: "1rem",
      }}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose?.();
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

function CannotCancelModal({ shipment, message, onClose, onTrack }) {
  const statusMeta = getStatusMeta(shipment?.status);

  return (
    <ModalShell onClose={onClose}>
      <div className="p-3 p-md-4">
        <div className="d-flex align-items-start justify-content-between gap-3 mb-3">
          <SectionTitle
            icon={AlertTriangle}
            title="Shipment Tidak Bisa Dibatalkan"
            description="Status shipment sudah melewati batas pembatalan biasa."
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
          <div className="tracking-code mb-1">{safeText(shipment?.code)}</div>
          <div
            className="body-font fw-semibold mb-1"
            style={{ color: "var(--airmail-ink)", fontSize: "0.9rem" }}
          >
            Status saat ini: {statusMeta.label}
          </div>
          <p
            className="body-font mb-0"
            style={{ color: "var(--airmail-ink)", opacity: 0.64, fontSize: "0.82rem" }}
          >
            {message ||
              "Shipment yang sudah diproses lebih lanjut perlu ditangani lewat tracking atau komplain."}
          </p>
        </div>

        <div className="d-flex flex-column flex-md-row gap-2">
          <button
            type="button"
            onClick={onClose}
            className="btn fw-semibold w-100"
            style={{
              border: "1px solid var(--airmail-pale)",
              color: "var(--airmail-ink)",
              borderRadius: 6,
              minHeight: 44,
              fontSize: "0.84rem",
            }}
          >
            Tutup
          </button>
          <button
            type="button"
            onClick={onTrack}
            className="btn fw-semibold w-100 d-flex align-items-center justify-content-center gap-2"
            style={{
              backgroundColor: "var(--airmail-mid)",
              color: "var(--airmail-white)",
              borderRadius: 6,
              border: "none",
              minHeight: 44,
              fontSize: "0.84rem",
            }}
          >
            <PackageSearch size={16} />
            Lihat Tracking
          </button>
        </div>
      </div>
    </ModalShell>
  );
}

function CancelShipmentModal({
  shipment,
  reason,
  onReasonChange,
  onClose,
  onSubmit,
  isSubmitting,
}) {
  return (
    <ModalShell onClose={isSubmitting ? undefined : onClose}>
      <div className="p-3 p-md-4">
        <div className="d-flex align-items-start justify-content-between gap-3 mb-3">
          <SectionTitle
            icon={Trash2}
            title="Batalkan Shipment"
            description="Shipment akan dihentikan dan tidak dilanjutkan ke proses berikutnya."
          />

          <button
            type="button"
            disabled={isSubmitting}
            onClick={onClose}
            className="btn d-flex align-items-center justify-content-center"
            style={{
              width: 34,
              height: 34,
              borderRadius: 6,
              border: "1px solid var(--airmail-pale)",
              color: "var(--airmail-ink)",
              opacity: isSubmitting ? 0.5 : 1,
            }}
          >
            <X size={16} />
          </button>
        </div>

        <div className="tracking-row mb-3">
          <div className="tracking-code mb-1">SHIPMENT</div>
          <div
            className="body-font fw-semibold"
            style={{ color: "var(--airmail-ink)", fontSize: "0.9rem" }}
          >
            {safeText(shipment?.code)} · {safeText(shipment?.recipient_name)}
          </div>
        </div>

        <FieldLabel>Alasan Pembatalan</FieldLabel>
        <TextArea
          value={reason}
          disabled={isSubmitting}
          onChange={(event) => onReasonChange(event.target.value)}
          placeholder="Contoh: Barang tidak jadi dikirim / data pengiriman salah."
        />

        <div className="d-flex flex-column flex-md-row gap-2 mt-4">
          <button
            type="button"
            disabled={isSubmitting}
            onClick={onClose}
            className="btn fw-semibold w-100"
            style={{
              border: "1px solid var(--airmail-pale)",
              color: "var(--airmail-ink)",
              borderRadius: 6,
              minHeight: 46,
              fontSize: "0.84rem",
              opacity: isSubmitting ? 0.5 : 1,
            }}
          >
            Batal
          </button>

          <button
            type="button"
            disabled={isSubmitting || reason.trim().length < 3}
            onClick={onSubmit}
            className="btn fw-semibold w-100 d-flex align-items-center justify-content-center gap-2"
            style={{
              backgroundColor: "#c8482a",
              color: "var(--airmail-white)",
              borderRadius: 6,
              border: "none",
              minHeight: 46,
              fontSize: "0.84rem",
              opacity: isSubmitting || reason.trim().length < 3 ? 0.65 : 1,
            }}
          >
            {isSubmitting ? <Loader2 size={16} className="spin" /> : <Trash2 size={16} />}
            {isSubmitting ? "Membatalkan..." : "Ya, Batalkan"}
          </button>
        </div>
      </div>
    </ModalShell>
  );
}

function TrackingModal({ shipment, data, isLoading, error, onClose, onRetry }) {
  const timeline = data?.timeline || [];

  return (
    <ModalShell maxWidth={720} onClose={onClose}>
      <div className="p-3 p-md-4">
        <div className="d-flex align-items-start justify-content-between gap-3 mb-3">
          <SectionTitle
            icon={PackageSearch}
            title="Riwayat Tracking"
            description={safeText(shipment?.code, "Detail aktivitas shipment")}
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

        {isLoading && (
          <div className="d-flex align-items-center justify-content-center gap-2 py-5">
            <Loader2 size={18} className="spin" color="var(--airmail-ink)" />
            <span
              className="body-font"
              style={{ color: "var(--airmail-ink)", opacity: 0.68, fontSize: "0.86rem" }}
            >
              Memuat tracking...
            </span>
          </div>
        )}

        {!isLoading && error && (
          <div className="text-center py-4">
            <XCircle size={28} color="#c8482a" className="mb-2" />
            <p
              className="body-font fw-semibold mb-1"
              style={{ color: "var(--airmail-ink)", fontSize: "0.9rem" }}
            >
              Gagal memuat tracking
            </p>
            <p
              className="body-font mb-3"
              style={{ color: "var(--airmail-ink)", opacity: 0.62, fontSize: "0.84rem" }}
            >
              {error}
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
              Coba Lagi
            </button>
          </div>
        )}

        {!isLoading && !error && timeline.length === 0 && (
          <div className="text-center py-4">
            <PackageSearch size={28} color="var(--airmail-ink)" style={{ opacity: 0.42 }} />
            <p
              className="body-font mb-0 mt-2"
              style={{ color: "var(--airmail-ink)", opacity: 0.62, fontSize: "0.84rem" }}
            >
              Tracking belum tersedia.
            </p>
          </div>
        )}

        {!isLoading && !error && timeline.length > 0 && (
          <div
            className="d-flex flex-column gap-2"
            style={{ maxHeight: "62vh", overflowY: "auto" }}
          >
            {timeline.map((item, index) => {
              const statusMeta = getStatusMeta(item.shipment_status || item.status);
              const StatusIcon = statusMeta.icon;
              const actorName = item.actor?.name || item.actor_name || "Sistem";
              const locationName =
                item.location?.name || item.toLocation?.name || item.fromLocation?.name || "-";

              return (
                <div key={item.id || `${item.event_type}-${index}`} className="tracking-row">
                  <div className="d-flex align-items-start gap-3">
                    <div
                      className="d-flex align-items-center justify-content-center flex-shrink-0"
                      style={{
                        width: 34,
                        height: 34,
                        borderRadius: 999,
                        backgroundColor: "var(--airmail-pale)",
                        color: "var(--airmail-ink)",
                      }}
                    >
                      <StatusIcon size={16} />
                    </div>

                    <div className="flex-grow-1" style={{ minWidth: 0 }}>
                      <div className="d-flex align-items-start justify-content-between gap-2 mb-1">
                        <div
                          className="body-font fw-semibold"
                          style={{ color: "var(--airmail-ink)", fontSize: "0.86rem" }}
                        >
                          {String(item.event_type || "status_changed").replaceAll("_", " ")}
                        </div>
                        <span className={`status-stamp status-stamp--${statusMeta.variant}`}>
                          {statusMeta.label}
                        </span>
                      </div>

                      <div
                        className="body-font"
                        style={{ color: "var(--airmail-ink)", opacity: 0.64, fontSize: "0.78rem" }}
                      >
                        {safeText(item.notes, "Tidak ada catatan")} · {safeText(actorName)}
                      </div>

                      <div className="tracking-code mt-1">
                        {formatDate(item.created_at)} · {locationName}
                      </div>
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

function ActionMenu({ shipment, isOpen, onToggle, onDetail, onTrack, onCancel }) {
  return (
    <div className="position-relative" onClick={(event) => event.stopPropagation()}>
      <button
        type="button"
        onClick={onToggle}
        className="btn d-flex align-items-center justify-content-center"
        style={{
          width: 34,
          height: 34,
          borderRadius: 6,
          border: "1px solid var(--airmail-pale)",
          color: "var(--airmail-ink)",
          backgroundColor: "#fff",
        }}
      >
        <MoreVertical size={16} />
      </button>

      {isOpen && (
        <div
          className="position-absolute bg-white"
          style={{
            right: 0,
            top: "calc(100% + 6px)",
            width: 190,
            zIndex: 20,
            border: "1px solid var(--airmail-pale)",
            borderRadius: 8,
            overflow: "hidden",
            boxShadow: "0 10px 28px rgba(26,43,76,0.1)",
          }}
        >
          <button
            type="button"
            onClick={onDetail}
            className="btn w-100 d-flex align-items-center gap-2 text-start"
            style={{ borderRadius: 0, color: "var(--airmail-ink)", fontSize: "0.82rem" }}
          >
            <Eye size={15} />
            Detail Shipment
          </button>

          <button
            type="button"
            onClick={onTrack}
            className="btn w-100 d-flex align-items-center gap-2 text-start"
            style={{ borderRadius: 0, color: "var(--airmail-ink)", fontSize: "0.82rem" }}
          >
            <PackageSearch size={15} />
            Lacak Shipment
          </button>

          <button
            type="button"
            onClick={onCancel}
            disabled={String(shipment?.status || "").toLowerCase() === "cancelled"}
            className="btn w-100 d-flex align-items-center gap-2 text-start"
            style={{
              borderRadius: 0,
              color: "#c8482a",
              fontSize: "0.82rem",
              opacity: String(shipment?.status || "").toLowerCase() === "cancelled" ? 0.45 : 1,
            }}
          >
            <Trash2 size={15} />
            Batalkan
          </button>
        </div>
      )}
    </div>
  );
}

function ShipmentCard({
  shipment,
  isActionOpen,
  isSummaryOpen,
  onActionToggle,
  onSummaryToggle,
  onDetail,
  onTrack,
  onCancel,
}) {
  const statusMeta = getStatusMeta(shipment.status);
  const StatusIcon = statusMeta.icon;
  const originName = getLocationName(shipment.origin_location || shipment.originLocation);
  const destinationName = getLocationName(
    shipment.destination_location || shipment.destinationLocation,
  );
  const currentName = getLocationName(shipment.current_location || shipment.currentLocation);

  return (
    <div
      className="tracking-row w-100"
      style={{
        backgroundColor: "#fff",
        borderRadius: 8,
        padding: "1rem",
      }}
    >
      <div className="d-flex align-items-start justify-content-between gap-3">
        <button
          type="button"
          onClick={onDetail}
          className="border-0 bg-transparent text-start p-0 flex-grow-1"
          style={{ minWidth: 0 }}
        >
          <div className="tracking-code mb-1">{safeText(shipment.code)}</div>

          <div
            className="body-font fw-semibold mb-2 text-truncate"
            style={{ color: "var(--airmail-ink)", fontSize: "0.92rem" }}
          >
            {safeText(shipment.sender_name)} → {safeText(shipment.recipient_name)}
          </div>
        </button>

        <div className="d-flex align-items-center gap-2 flex-shrink-0">
          <span
            className={`status-stamp status-stamp--${statusMeta.variant} d-none d-md-inline-flex`}
          >
            {statusMeta.label}
          </span>

          <ActionMenu
            shipment={shipment}
            isOpen={isActionOpen}
            onToggle={onActionToggle}
            onDetail={onDetail}
            onTrack={onTrack}
            onCancel={onCancel}
          />
        </div>
      </div>

      <div
        className="d-flex align-items-center gap-2 mb-2 body-font"
        style={{ color: "var(--airmail-ink)", fontSize: "0.8rem", minWidth: 0 }}
      >
        <MapPin size={15} style={{ opacity: 0.65, flexShrink: 0 }} />
        <span className="text-truncate">{originName}</span>
        <ArrowRight size={14} style={{ opacity: 0.5, flexShrink: 0 }} />
        <span className="text-truncate">{destinationName}</span>
      </div>

      <div className="d-flex align-items-center justify-content-between gap-2 d-md-none mb-2">
        <span className={`status-stamp status-stamp--${statusMeta.variant}`}>
          {statusMeta.label}
        </span>

        <button
          type="button"
          onClick={onSummaryToggle}
          className="btn d-flex align-items-center gap-1 fw-semibold"
          style={{
            border: "1px solid var(--airmail-pale)",
            color: "var(--airmail-ink)",
            borderRadius: 6,
            padding: "0.35rem 0.55rem",
            fontSize: "0.76rem",
          }}
        >
          Ringkasan
          <ChevronDown size={14} style={{ transform: isSummaryOpen ? "rotate(180deg)" : "none" }} />
        </button>
      </div>

      <div
        className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-2 mt-3 pt-3"
        style={{ borderTop: "1px solid var(--airmail-pale)" }}
      >
        <div className="d-flex align-items-center gap-2" style={{ minWidth: 0 }}>
          <StatusIcon
            size={16}
            color="var(--airmail-ink)"
            style={{ opacity: 0.7, flexShrink: 0 }}
          />
          <span
            className="body-font text-truncate"
            style={{ color: "var(--airmail-ink)", opacity: 0.68, fontSize: "0.78rem" }}
          >
            Posisi: {currentName}
          </span>
        </div>

        <div
          className="d-flex align-items-center gap-1 body-font flex-shrink-0"
          style={{ color: "var(--airmail-ink)", opacity: 0.62, fontSize: "0.76rem" }}
        >
          <CalendarDays size={14} />
          {formatDate(shipment.created_at)}
        </div>
      </div>

      {isSummaryOpen && (
        <div className="d-md-none mt-3 pt-3" style={{ borderTop: "1px solid var(--airmail-pale)" }}>
          <div className="row g-2">
            <div className="col-12">
              <div className="tracking-code mb-1">KETERANGAN STATUS</div>
              <p
                className="body-font mb-0"
                style={{ color: "var(--airmail-ink)", opacity: 0.66, fontSize: "0.8rem" }}
              >
                {statusMeta.description}
              </p>
            </div>
            <div className="col-6">
              <div className="tracking-code mb-1">ASAL</div>
              <div
                className="body-font text-truncate"
                style={{ color: "var(--airmail-ink)", fontSize: "0.82rem" }}
              >
                {originName}
              </div>
            </div>
            <div className="col-6">
              <div className="tracking-code mb-1">TUJUAN</div>
              <div
                className="body-font text-truncate"
                style={{ color: "var(--airmail-ink)", fontSize: "0.82rem" }}
              >
                {destinationName}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function MyShipmentPage() {
  const navigate = useNavigate();

  const [page, setPage] = useState(1);
  const [activeFilter, setActiveFilter] = useState("all");
  const [isRoundTripOnly, setIsRoundTripOnly] = useState(false);
  const [searchInput, setSearchInput] = useState("");
  const [searchKeyword, setSearchKeyword] = useState("");

  const [shipments, setShipments] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: PAGE_LIMIT,
    totalData: 0,
    totalPage: 1,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isFetching, setIsFetching] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const [openActionId, setOpenActionId] = useState(null);
  const [expandedShipmentId, setExpandedShipmentId] = useState(null);
  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelReason, setCancelReason] = useState("");
  const [isCancelling, setIsCancelling] = useState(false);
  const [cannotCancelState, setCannotCancelState] = useState(null);

  const [trackingTarget, setTrackingTarget] = useState(null);
  const [trackingData, setTrackingData] = useState(null);
  const [isTrackingLoading, setIsTrackingLoading] = useState(false);
  const [trackingError, setTrackingError] = useState("");

  const [toast, setToast] = useState(null);

  const queryParams = useMemo(() => {
    return {
      page,
      limit: PAGE_LIMIT,
      ...(activeFilter !== "all" ? { status: activeFilter } : {}),
      ...(isRoundTripOnly ? { is_round_trip: true } : {}),
      ...(searchKeyword.trim() ? { q: searchKeyword.trim() } : {}),
    };
  }, [page, activeFilter, isRoundTripOnly, searchKeyword]);

  const isFiltered = activeFilter !== "all" || Boolean(searchKeyword.trim()) || isRoundTripOnly;

  const summary = useMemo(() => {
    return {
      total: pagination.totalData || 0,
      active: shipments.filter(
        (item) => !["completed", "confirmed", "delivered", "cancelled"].includes(item.status),
      ).length,
      done: shipments.filter((item) =>
        ["completed", "confirmed", "delivered"].includes(item.status),
      ).length,
      cancelled: shipments.filter((item) => item.status === "cancelled").length,
    };
  }, [shipments, pagination.totalData]);

  function showToast(nextToast) {
    setToast(nextToast);
    window.setTimeout(() => {
      setToast(null);
    }, 3200);
  }

  const fetchShipments = useCallback(async () => {
    setErrorMessage("");
    setIsFetching(true);

    try {
      const response = await axiosInstance.get("/shipments/my", {
        params: queryParams,
      });

      const resolved = resolveListResponse(response, page);
      setShipments(resolved.rows);
      setPagination(resolved.pagination);
    } catch (error) {
      setErrorMessage(error?.response?.data?.message || "Gagal memuat daftar shipment.");
    } finally {
      setIsLoading(false);
      setIsFetching(false);
    }
  }, [page, queryParams]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchShipments();
  }, [fetchShipments]);

  useEffect(() => {
    function handleClickOutside() {
      setOpenActionId(null);
    }

    window.addEventListener("click", handleClickOutside);
    return () => window.removeEventListener("click", handleClickOutside);
  }, []);

  function handleChangeFilter(filter) {
    setActiveFilter(filter);
    setPage(1);
  }

  function handleRoundTripChange(value) {
    setIsRoundTripOnly(value);
    setPage(1);
  }

  function handleSearchSubmit() {
    setSearchKeyword(searchInput);
    setPage(1);
  }

  function handleResetSearch() {
    setSearchInput("");
    setSearchKeyword("");
    setActiveFilter("all");
    setIsRoundTripOnly(false);
    setPage(1);
  }

  function openDetail(shipment) {
    navigate(`/user/shipments/${shipment.id}`);
  }

  async function openTracking(shipment) {
    setOpenActionId(null);
    setTrackingTarget(shipment);
    setTrackingData(null);
    setTrackingError("");
    setIsTrackingLoading(true);

    try {
      const response = await axiosInstance.get(`/shipments/${shipment.id}/tracking`);
      setTrackingData(resolveTrackingResponse(response));
    } catch (error) {
      setTrackingError(error?.response?.data?.message || "Gagal mengambil riwayat tracking.");
    } finally {
      setIsTrackingLoading(false);
    }
  }

  function handleCancelRequest(shipment) {
    setOpenActionId(null);

    if (!canCancelShipment(shipment)) {
      setCannotCancelState({
        shipment,
        message:
          "Shipment ini sudah masuk proses lanjutan, jadi pembatalan langsung tidak tersedia dari halaman ini.",
      });
      return;
    }

    setCancelTarget(shipment);
    setCancelReason("");
  }

  async function submitCancelShipment() {
    if (!cancelTarget || cancelReason.trim().length < 3) return;

    setIsCancelling(true);

    try {
      await axiosInstance.post(`/shipments/${cancelTarget.id}/cancel`, {
        reason: cancelReason.trim(),
      });

      setCancelTarget(null);
      setCancelReason("");
      showToast({ type: "success", message: "Shipment berhasil dibatalkan." });
      await fetchShipments();
    } catch (error) {
      const message = error?.response?.data?.message || "Shipment gagal dibatalkan.";

      setCancelTarget(null);
      setCancelReason("");
      setCannotCancelState({ shipment: cancelTarget, message });
    } finally {
      setIsCancelling(false);
    }
  }

  return (
    <MainLayout navItems={NAV_ITEMS_USER} greeting={<Greeting />}>
      <Toast toast={toast} onClose={() => setToast(null)} />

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
                Daftar shipment yang Anda buat
              </p>

              <h1
                className="header-font fw-bold mb-0"
                style={{ color: "var(--airmail-ink)", fontSize: "1.35rem" }}
              >
                My Shipments
              </h1>
            </div>

            <button
              type="button"
              onClick={() => navigate("/user/create-shipment")}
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
              <Package size={16} />
              Buat Shipment
            </button>
          </div>

          <div className="row g-4">
            <div className="col-12 col-lg-8">
              <SoftCard className="mb-3">
                <div className="row g-2 align-items-center">
                  <div className="col-12 col-md-7">
                    <SearchBox
                      value={searchInput}
                      onChange={setSearchInput}
                      onSubmit={handleSearchSubmit}
                      isLoading={isFetching}
                    />
                  </div>

                  <div className="col-12 col-md-3">
                    <RoundTripToggle isActive={isRoundTripOnly} onChange={handleRoundTripChange} />
                  </div>

                  <div className="col-12 col-md-2">
                    <button
                      type="button"
                      onClick={handleResetSearch}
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
                      Reset
                    </button>
                  </div>
                </div>

                <div className="mt-3">
                  <StatusFilter activeFilter={activeFilter} onChange={handleChangeFilter} />
                </div>
              </SoftCard>

              {isLoading && <LoadingState />}

              {!isLoading && errorMessage && (
                <ErrorState message={errorMessage} onRetry={fetchShipments} />
              )}

              {!isLoading && !errorMessage && shipments.length === 0 && (
                <EmptyState isFiltered={isFiltered} />
              )}

              {!isLoading && !errorMessage && shipments.length > 0 && (
                <>
                  <div className="d-flex flex-column gap-2">
                    {shipments.map((shipment) => (
                      <ShipmentCard
                        key={shipment.id}
                        shipment={shipment}
                        isActionOpen={openActionId === shipment.id}
                        isSummaryOpen={expandedShipmentId === shipment.id}
                        onActionToggle={(event) => {
                          event.stopPropagation();
                          setOpenActionId((current) =>
                            current === shipment.id ? null : shipment.id,
                          );
                        }}
                        onSummaryToggle={() => {
                          setExpandedShipmentId((current) =>
                            current === shipment.id ? null : shipment.id,
                          );
                        }}
                        onDetail={() => openDetail(shipment)}
                        onTrack={() => openTracking(shipment)}
                        onCancel={() => handleCancelRequest(shipment)}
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
                      className="body-font text-center"
                      style={{ color: "var(--airmail-ink)", opacity: 0.66, fontSize: "0.8rem" }}
                    >
                      Page {pagination.page || page} / {pagination.totalPage || 1}
                      {isFetching ? " · memperbarui..." : ""}
                    </div>

                    <button
                      type="button"
                      disabled={
                        (pagination.page || page) >= (pagination.totalPage || 1) || isFetching
                      }
                      onClick={() => setPage((current) => current + 1)}
                      className="btn fw-semibold"
                      style={{
                        border: "1px solid var(--airmail-pale)",
                        color: "var(--airmail-ink)",
                        borderRadius: 6,
                        minHeight: 40,
                        padding: "0 0.9rem",
                        fontSize: "0.82rem",
                        opacity:
                          (pagination.page || page) >= (pagination.totalPage || 1) || isFetching
                            ? 0.5
                            : 1,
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
                <div className="d-flex flex-column gap-3">
                  <ShipmentSummary summary={summary} isRoundTripOnly={isRoundTripOnly} />

                  <SoftCard>
                    <SectionTitle
                      icon={PackageCheck}
                      title="Aksi Halaman"
                      description="Pintasan yang masih berhubungan dengan shipment Anda."
                    />

                    <div className="d-flex flex-column gap-2">
                      <button
                        type="button"
                        onClick={() => navigate("/user/create-shipment")}
                        className="tracking-row d-flex align-items-center justify-content-between gap-3 border-0 text-start"
                        style={{ backgroundColor: "#fff" }}
                      >
                        <span className="d-flex align-items-center gap-3">
                          <Package size={17} color="var(--airmail-ink)" />
                          <span
                            className="body-font fw-semibold"
                            style={{ color: "var(--airmail-ink)", fontSize: "0.84rem" }}
                          >
                            Buat Shipment Baru
                          </span>
                        </span>
                        <ArrowRight size={15} color="var(--airmail-mid)" />
                      </button>

                      <button
                        type="button"
                        onClick={fetchShipments}
                        disabled={isFetching}
                        className="tracking-row d-flex align-items-center justify-content-between gap-3 border-0 text-start"
                        style={{ backgroundColor: "#fff", opacity: isFetching ? 0.65 : 1 }}
                      >
                        <span className="d-flex align-items-center gap-3">
                          {isFetching ? (
                            <Loader2 size={17} className="spin" />
                          ) : (
                            <RefreshCcw size={17} />
                          )}
                          <span
                            className="body-font fw-semibold"
                            style={{ color: "var(--airmail-ink)", fontSize: "0.84rem" }}
                          >
                            Refresh Data
                          </span>
                        </span>
                        <ArrowRight size={15} color="var(--airmail-mid)" />
                      </button>
                    </div>
                  </SoftCard>
                </div>
              </div>
            </div>
          </div>
        </div>

        {cancelTarget && (
          <CancelShipmentModal
            shipment={cancelTarget}
            reason={cancelReason}
            onReasonChange={setCancelReason}
            onClose={() => {
              if (!isCancelling) {
                setCancelTarget(null);
                setCancelReason("");
              }
            }}
            onSubmit={submitCancelShipment}
            isSubmitting={isCancelling}
          />
        )}

        {cannotCancelState && (
          <CannotCancelModal
            shipment={cannotCancelState.shipment}
            message={cannotCancelState.message}
            onClose={() => setCannotCancelState(null)}
            onTrack={() => {
              const target = cannotCancelState.shipment;
              setCannotCancelState(null);
              openTracking(target);
            }}
          />
        )}

        {trackingTarget && (
          <TrackingModal
            shipment={trackingTarget}
            data={trackingData}
            isLoading={isTrackingLoading}
            error={trackingError}
            onClose={() => {
              setTrackingTarget(null);
              setTrackingData(null);
              setTrackingError("");
            }}
            onRetry={() => openTracking(trackingTarget)}
          />
        )}
      </div>
    </MainLayout>
  );
}
