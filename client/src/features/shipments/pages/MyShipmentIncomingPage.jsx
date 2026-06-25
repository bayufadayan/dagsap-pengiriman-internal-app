import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  AlertCircle,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  Clock3,
  Eye,
  Filter,
  Info,
  Loader2,
  MapPin,
  MoreHorizontal,
  Package,
  PackageCheck,
  PackageSearch,
  RefreshCw,
  RotateCcw,
  Search,
  Send,
  Truck,
  X,
  XCircle,
} from "lucide-react";

import MainLayout from "@/layouts/MainLayout";
import Greeting from "@/features/dashboard/components/Greeting";
import { NAV_ITEMS_USER } from "@/lib/constants/navUser";
import axiosInstance from "@/lib/api/axiosInstance";

const PAGE_LIMIT = 10;

const STATUS_FILTERS = [
  { key: "all", label: "Semua" },
  { key: "pending", label: "Pending" },
  { key: "at_origin", label: "Di Asal" },
  { key: "boxed", label: "Boxed" },
  { key: "ready_for_pickup", label: "Siap Pickup" },
  { key: "picked_up", label: "Dipickup" },
  { key: "in_transit", label: "Berjalan" },
  { key: "at_location", label: "Tiba" },
  { key: "completed", label: "Selesai" },
  { key: "cancelled", label: "Batal" },
];

function getStatusMeta(status) {
  const normalizedStatus = String(status || "pending").toLowerCase();

  const map = {
    pending: { label: "Menunggu", variant: "pending", icon: Clock3 },
    at_origin: { label: "Di Lokasi Asal", variant: "pending", icon: MapPin },
    boxed: { label: "Masuk Box", variant: "transit", icon: Package },
    ready_for_pickup: { label: "Siap Pickup", variant: "transit", icon: PackageSearch },
    picked_up: { label: "Dipickup", variant: "transit", icon: Truck },
    in_transit: { label: "Dalam Perjalanan", variant: "transit", icon: Send },
    at_location: { label: "Tiba di Lokasi", variant: "transit", icon: MapPin },
    delivered: { label: "Terkirim", variant: "done", icon: PackageCheck },
    confirmed: { label: "Dikonfirmasi", variant: "done", icon: CheckCircle2 },
    completed: { label: "Selesai", variant: "done", icon: CheckCircle2 },
    return_requested: { label: "Retur Diminta", variant: "urgent", icon: RotateCcw },
    returning: { label: "Retur Berjalan", variant: "transit", icon: RotateCcw },
    cancelled: { label: "Dibatalkan", variant: "urgent", icon: XCircle },
  };

  return (
    map[normalizedStatus] || {
      label: normalizedStatus.replaceAll("_", " ") || "Tidak Diketahui",
      variant: "pending",
      icon: Clock3,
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

function resolveShipmentRows(response) {
  const payload = response?.data?.data || response?.data || {};

  return {
    rows: Array.isArray(payload.rows) ? payload.rows : [],
    pagination: payload.pagination || {
      page: 1,
      limit: PAGE_LIMIT,
      totalData: 0,
      totalPage: 1,
    },
  };
}

function getErrorMessage(error, fallback = "Terjadi kesalahan. Silakan coba lagi.") {
  return error?.response?.data?.message || error?.message || fallback;
}

function getTrackingData(response) {
  const data = response?.data?.data || response?.data || {};

  return {
    shipment: data.shipment || null,
    timeline: Array.isArray(data.timeline) ? data.timeline : [],
  };
}

function getDetailData(response) {
  const data = response?.data?.data || response?.data || null;
  return data?.id ? data : null;
}

function isConfirmable(shipment) {
  return ["at_location", "delivered", "confirmed"].includes(shipment?.status);
}

function isFinished(shipment) {
  return ["completed", "cancelled"].includes(shipment?.status);
}

function canShowReturnAction(shipment) {
  if (shipment?.is_round_trip === true) return true;
  if (shipment?.is_round_trip === false) return false;

  // Beberapa response list lama belum membawa is_round_trip.
  // Tombol tetap ditampilkan, validasi akhirnya tetap dari backend/detail shipment.
  return true;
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

function ToastMessage({ toast, onClose }) {
  if (!toast?.message) return null;

  const isError = toast.type === "error";

  return (
    <div
      className="position-fixed end-0 top-0 p-3"
      style={{ zIndex: 1300, maxWidth: 420, width: "100%" }}
    >
      <div
        className="d-flex align-items-start justify-content-between gap-3 bg-white"
        style={{
          border: isError ? "1px solid rgba(200, 72, 42, 0.25)" : "1px solid var(--airmail-pale)",
          borderLeft: isError ? "4px solid #c8482a" : "4px solid var(--airmail-mid)",
          borderRadius: 8,
          padding: "0.85rem 0.95rem",
          boxShadow: "0 10px 30px rgba(26,43,76,0.10)",
        }}
      >
        <div className="d-flex align-items-start gap-2">
          {isError ? (
            <AlertCircle size={17} color="#c8482a" className="mt-1 flex-shrink-0" />
          ) : (
            <CheckCircle2 size={17} color="var(--airmail-mid)" className="mt-1 flex-shrink-0" />
          )}

          <div>
            <div
              className="body-font fw-semibold mb-1"
              style={{ color: "var(--airmail-ink)", fontSize: "0.84rem" }}
            >
              {toast.title || (isError ? "Gagal" : "Berhasil")}
            </div>
            <div
              className="body-font"
              style={{ color: "var(--airmail-ink)", opacity: 0.7, fontSize: "0.78rem" }}
            >
              {toast.message}
            </div>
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
        placeholder="Cari kode, pengirim, penerima, lokasi..."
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

function RoundTripFilter({ active, onChange }) {
  return (
    <button
      type="button"
      onClick={() => onChange(!active)}
      className="btn d-flex align-items-center justify-content-center gap-2 fw-semibold w-100"
      style={{
        backgroundColor: active ? "var(--airmail-mid)" : "#fff",
        color: active ? "var(--airmail-white)" : "var(--airmail-ink)",
        border: "1px solid var(--airmail-pale)",
        borderRadius: 6,
        minHeight: 44,
        fontSize: "0.84rem",
      }}
    >
      <RotateCcw size={16} />
      Round Trip
    </button>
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
          {isFiltered ? "Shipment tidak ditemukan" : "Belum ada shipment masuk"}
        </h2>

        <p
          className="body-font mb-0"
          style={{ color: "var(--airmail-ink)", opacity: 0.62, fontSize: "0.84rem" }}
        >
          {isFiltered
            ? "Coba ubah kata kunci, status, atau filter round trip."
            : "Kiriman yang ditujukan ke Anda akan muncul di sini."}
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
          Memuat shipment masuk...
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
          Gagal memuat shipment masuk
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

function MoreMenu({ shipment, isOpen, onToggle, onDetail, onTracking, onReturn }) {
  return (
    <div className="position-relative">
      <button
        type="button"
        onClick={(event) => {
          event.stopPropagation();
          onToggle();
        }}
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
        <MoreHorizontal size={16} />
      </button>

      {isOpen && (
        <div
          className="position-absolute bg-white"
          onClick={(event) => event.stopPropagation()}
          style={{
            top: "calc(100% + 6px)",
            right: 0,
            zIndex: 30,
            width: 210,
            border: "1px solid var(--airmail-pale)",
            borderRadius: 8,
            boxShadow: "0 12px 30px rgba(26,43,76,0.12)",
            overflow: "hidden",
          }}
        >
          <button
            type="button"
            onClick={onDetail}
            className="btn w-100 text-start d-flex align-items-center gap-2"
            style={{ borderRadius: 0, color: "var(--airmail-ink)", fontSize: "0.82rem" }}
          >
            <Eye size={15} />
            Detail Incoming
          </button>
          <button
            type="button"
            onClick={onTracking}
            className="btn w-100 text-start d-flex align-items-center gap-2"
            style={{
              borderRadius: 0,
              color: "var(--airmail-ink)",
              fontSize: "0.82rem",
              borderTop: "1px solid var(--airmail-pale)",
            }}
          >
            <PackageSearch size={15} />
            Lacak Shipment
          </button>
          {canShowReturnAction(shipment) && !isFinished(shipment) && (
            <button
              type="button"
              onClick={onReturn}
              className="btn w-100 text-start d-flex align-items-center gap-2"
              style={{
                borderRadius: 0,
                color: "var(--airmail-ink)",
                fontSize: "0.82rem",
                borderTop: "1px solid var(--airmail-pale)",
              }}
            >
              <RotateCcw size={15} />
              Kirim Balik
            </button>
          )}
        </div>
      )}
    </div>
  );
}

function ShipmentCard({
  shipment,
  menuOpen,
  onToggleMenu,
  onDetail,
  onTracking,
  onConfirm,
  onReturn,
}) {
  const statusMeta = getStatusMeta(shipment.status);
  const StatusIcon = statusMeta.icon;
  const confirmable = isConfirmable(shipment);
  const showReturn = canShowReturnAction(shipment) && !isFinished(shipment);

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onDetail}
      onKeyDown={(event) => event.key === "Enter" && onDetail()}
      className="tracking-row w-100 text-start"
      style={{
        backgroundColor: "#fff",
        borderRadius: 8,
        padding: "1rem",
        cursor: "pointer",
      }}
    >
      <div className="d-flex align-items-start justify-content-between gap-3">
        <div style={{ minWidth: 0 }}>
          <div className="d-flex align-items-center gap-2 flex-wrap mb-1">
            <span className="tracking-code">{safeText(shipment.code)}</span>
            {shipment.is_round_trip && (
              <span
                className="d-inline-flex align-items-center gap-1 body-font fw-semibold"
                style={{
                  color: "var(--airmail-mid)",
                  backgroundColor: "var(--airmail-pale)",
                  borderRadius: 999,
                  padding: "0.22rem 0.48rem",
                  fontSize: "0.68rem",
                }}
              >
                <RotateCcw size={12} />
                Round Trip
              </span>
            )}
          </div>

          <div
            className="body-font fw-semibold mb-2"
            style={{ color: "var(--airmail-ink)", fontSize: "0.92rem" }}
          >
            {safeText(shipment.sender_name)} → {safeText(shipment.recipient_name)}
          </div>
        </div>

        <div className="d-flex align-items-start gap-2 flex-shrink-0">
          <span className={`status-stamp status-stamp--${statusMeta.variant}`}>
            {statusMeta.label}
          </span>
          <MoreMenu
            shipment={shipment}
            isOpen={menuOpen}
            onToggle={onToggleMenu}
            onDetail={onDetail}
            onTracking={onTracking}
            onReturn={onReturn}
          />
        </div>
      </div>

      <div
        className="d-flex align-items-center gap-2 mb-2 body-font"
        style={{ color: "var(--airmail-ink)", fontSize: "0.8rem", minWidth: 0 }}
      >
        <MapPin size={15} style={{ opacity: 0.65, flexShrink: 0 }} />
        <span className="text-truncate">{safeText(shipment.origin_location)}</span>
        <ArrowRight size={14} style={{ opacity: 0.5, flexShrink: 0 }} />
        <span className="text-truncate">{safeText(shipment.destination_location)}</span>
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
            Posisi: {safeText(shipment.current_location)}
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

      <div className="d-flex flex-column flex-md-row gap-2 mt-3">
        <button
          type="button"
          disabled={!confirmable}
          onClick={(event) => {
            event.stopPropagation();
            onConfirm();
          }}
          className="btn d-flex align-items-center justify-content-center gap-2 fw-semibold flex-grow-1"
          style={{
            backgroundColor: confirmable ? "var(--airmail-mid)" : "var(--airmail-pale)",
            color: confirmable ? "var(--airmail-white)" : "var(--airmail-ink)",
            borderRadius: 6,
            border: "1px solid var(--airmail-pale)",
            minHeight: 40,
            fontSize: "0.82rem",
            opacity: confirmable ? 1 : 0.62,
          }}
        >
          <CheckCircle2 size={15} />
          Konfirmasi Sampai
        </button>

        {showReturn && (
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              onReturn();
            }}
            className="btn d-flex align-items-center justify-content-center gap-2 fw-semibold flex-grow-1"
            style={{
              backgroundColor: "#fff",
              color: "var(--airmail-ink)",
              borderRadius: 6,
              border: "1px solid var(--airmail-pale)",
              minHeight: 40,
              fontSize: "0.82rem",
            }}
          >
            <RotateCcw size={15} />
            Kirim Balik
          </button>
        )}
      </div>
    </div>
  );
}

function SummaryCard({ summary }) {
  return (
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
        Total mengikuti hasil filter. Angka status kecil dihitung dari data halaman ini.
      </p>

      <div className="d-flex flex-column gap-2">
        <div className="tracking-row d-flex align-items-center justify-content-between">
          <div>
            <div className="tracking-code">TOTAL HASIL</div>
            <div className="body-font" style={{ color: "var(--airmail-ink)", fontSize: "0.84rem" }}>
              Semua incoming sesuai filter
            </div>
          </div>

          <strong style={{ color: "var(--airmail-ink)" }}>{summary.total}</strong>
        </div>

        <div className="tracking-row d-flex align-items-center justify-content-between">
          <div>
            <div className="tracking-code">PERLU KONFIRMASI</div>
            <div className="body-font" style={{ color: "var(--airmail-ink)", fontSize: "0.84rem" }}>
              Status tiba / terkirim
            </div>
          </div>

          <span className="status-stamp status-stamp--transit">{summary.needConfirm}</span>
        </div>

        <div className="tracking-row d-flex align-items-center justify-content-between">
          <div>
            <div className="tracking-code">ROUND TRIP</div>
            <div className="body-font" style={{ color: "var(--airmail-ink)", fontSize: "0.84rem" }}>
              Bisa dikirim balik
            </div>
          </div>

          <span className="status-stamp status-stamp--pending">{summary.roundTrip}</span>
        </div>

        <div className="tracking-row d-flex align-items-center justify-content-between">
          <div>
            <div className="tracking-code">SELESAI</div>
            <div className="body-font" style={{ color: "var(--airmail-ink)", fontSize: "0.84rem" }}>
              Completed
            </div>
          </div>

          <span className="status-stamp status-stamp--done">{summary.completed}</span>
        </div>
      </div>
    </SoftCard>
  );
}

function InfoCard() {
  return (
    <SoftCard
      className="mt-3 d-none d-lg-block"
      style={{ backgroundColor: "rgba(234, 241, 251, 0.45)" }}
    >
      <div className="d-flex align-items-center gap-2 mb-2">
        <Info size={16} color="var(--airmail-ink)" />
        <div className="tracking-code">CATATAN</div>
      </div>

      <p
        className="body-font mb-0"
        style={{ color: "var(--airmail-ink)", opacity: 0.68, fontSize: "0.8rem" }}
      >
        Konfirmasi hanya bisa dilakukan saat shipment sudah berada di lokasi tujuan dan tidak sedang
        berada di box aktif.
      </p>
    </SoftCard>
  );
}

function BaseModal({ children, maxWidth = 520 }) {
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
          maxHeight: "92vh",
          overflowY: "auto",
        }}
      >
        <div className="airmail-stripe" style={{ height: 6 }} />
        {children}
      </div>
    </div>
  );
}

function ConfirmReceivedModal({ shipment, notes, onChangeNotes, onClose, onSubmit, isLoading }) {
  if (!shipment) return null;

  return (
    <BaseModal>
      <div className="p-3 p-md-4">
        <div className="d-flex align-items-start justify-content-between gap-3 mb-3">
          <SectionTitle
            icon={CheckCircle2}
            title="Konfirmasi Shipment Selesai"
            description="Pastikan shipment memang sudah Anda terima sebelum dikonfirmasi."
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
          <div
            className="body-font fw-semibold"
            style={{ color: "var(--airmail-ink)", fontSize: "0.9rem" }}
          >
            {shipment.code}
          </div>
          <div
            className="body-font"
            style={{ color: "var(--airmail-ink)", opacity: 0.62, fontSize: "0.78rem" }}
          >
            Dari {safeText(shipment.sender_name)} · {safeText(shipment.origin_location)}
          </div>
        </div>

        <label
          className="body-font fw-semibold mb-1"
          style={{ color: "var(--airmail-ink)", fontSize: "0.78rem" }}
        >
          Catatan Opsional
        </label>
        <textarea
          value={notes}
          onChange={(event) => onChangeNotes(event.target.value)}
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
            }}
          >
            Batal
          </button>

          <button
            type="button"
            onClick={onSubmit}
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
            {isLoading ? "Memproses..." : "Ya, Selesaikan"}
          </button>
        </div>
      </div>
    </BaseModal>
  );
}

function ReturnShipmentModal({ shipment, notes, onChangeNotes, onClose, onSubmit, isLoading }) {
  if (!shipment) return null;

  return (
    <BaseModal>
      <div className="p-3 p-md-4">
        <div className="d-flex align-items-start justify-content-between gap-3 mb-3">
          <SectionTitle
            icon={RotateCcw}
            title="Konfirmasi Kirim Balik"
            description="Sistem akan membuat shipment return otomatis dari shipment ini."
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
          <div className="tracking-code mb-1">SHIPMENT UTAMA</div>
          <div
            className="body-font fw-semibold"
            style={{ color: "var(--airmail-ink)", fontSize: "0.9rem" }}
          >
            {shipment.code}
          </div>
          <div
            className="body-font"
            style={{ color: "var(--airmail-ink)", opacity: 0.62, fontSize: "0.78rem" }}
          >
            {safeText(shipment.origin_location)} → {safeText(shipment.destination_location)}
          </div>
        </div>

        <div
          className="body-font mb-3"
          style={{
            color: "var(--airmail-ink)",
            backgroundColor: "rgba(234, 241, 251, 0.45)",
            border: "1px solid var(--airmail-pale)",
            borderRadius: 8,
            padding: "0.85rem",
            fontSize: "0.82rem",
          }}
        >
          Alur return akan dibalik: penerima menjadi pengirim, dan lokasi tujuan menjadi lokasi
          asal.
        </div>

        <label
          className="body-font fw-semibold mb-1"
          style={{ color: "var(--airmail-ink)", fontSize: "0.78rem" }}
        >
          Catatan Return
        </label>
        <textarea
          value={notes}
          onChange={(event) => onChangeNotes(event.target.value)}
          placeholder="Contoh: Dokumen sudah ditandatangani, dikirim balik ke asal."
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
            }}
          >
            Batal
          </button>

          <button
            type="button"
            onClick={onSubmit}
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
            {isLoading ? "Membuat Return..." : "Ya, Buat Return"}
          </button>
        </div>
      </div>
    </BaseModal>
  );
}

function TrackingModal({ state, onClose }) {
  if (!state.open) return null;

  const timeline = state.data?.timeline || [];

  return (
    <BaseModal maxWidth={720}>
      <div className="p-3 p-md-4">
        <div className="d-flex align-items-start justify-content-between gap-3 mb-3">
          <SectionTitle
            icon={PackageSearch}
            title="Riwayat Tracking"
            description={state.shipment?.code || "Timeline shipment"}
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

        {state.loading && (
          <div className="d-flex align-items-center justify-content-center gap-2 py-4">
            <Loader2 size={18} className="spin" color="var(--airmail-ink)" />
            <span
              className="body-font"
              style={{ color: "var(--airmail-ink)", opacity: 0.68, fontSize: "0.86rem" }}
            >
              Memuat tracking...
            </span>
          </div>
        )}

        {state.error && !state.loading && (
          <div className="text-center py-4">
            <AlertCircle size={28} color="#c8482a" className="mb-2" />
            <p
              className="body-font mb-0"
              style={{ color: "var(--airmail-ink)", opacity: 0.68, fontSize: "0.84rem" }}
            >
              {state.error}
            </p>
          </div>
        )}

        {!state.loading && !state.error && timeline.length === 0 && (
          <div className="text-center py-4">
            <Clock3 size={30} color="var(--airmail-ink)" style={{ opacity: 0.42 }} />
            <p
              className="body-font mb-0 mt-2"
              style={{ color: "var(--airmail-ink)", opacity: 0.62, fontSize: "0.84rem" }}
            >
              Riwayat tracking belum tersedia.
            </p>
          </div>
        )}

        {!state.loading && !state.error && timeline.length > 0 && (
          <div className="d-flex flex-column gap-2">
            {timeline.map((item, index) => {
              const meta = getStatusMeta(item.shipment_status);
              const Icon = meta.icon;

              return (
                <div
                  key={item.id || `${item.event_type}-${index}`}
                  className="tracking-row d-flex align-items-start gap-3"
                >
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
                    <Icon size={16} />
                  </div>

                  <div style={{ minWidth: 0 }}>
                    <div className="d-flex align-items-center gap-2 flex-wrap mb-1">
                      <span
                        className="body-font fw-semibold"
                        style={{ color: "var(--airmail-ink)", fontSize: "0.86rem" }}
                      >
                        {String(item.event_type || "tracking").replaceAll("_", " ")}
                      </span>
                      <span className={`status-stamp status-stamp--${meta.variant}`}>
                        {meta.label}
                      </span>
                    </div>
                    <div
                      className="body-font"
                      style={{ color: "var(--airmail-ink)", opacity: 0.62, fontSize: "0.78rem" }}
                    >
                      {safeText(item.notes, "Tidak ada catatan")}
                    </div>
                    <div className="tracking-code mt-1">
                      {formatDate(item.created_at)}
                      {item.actor?.name ? ` · ${item.actor.name}` : ""}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </BaseModal>
  );
}

export default function MyIncomingShipmentPage() {
  const navigate = useNavigate();

  const [page, setPage] = useState(1);
  const [activeFilter, setActiveFilter] = useState("all");
  const [onlyRoundTrip, setOnlyRoundTrip] = useState(false);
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
  const [openMenuId, setOpenMenuId] = useState(null);
  const [showMobileSummary, setShowMobileSummary] = useState(false);
  const [toast, setToast] = useState(null);

  const [confirmTarget, setConfirmTarget] = useState(null);
  const [confirmNotes, setConfirmNotes] = useState("");
  const [isConfirming, setIsConfirming] = useState(false);

  const [returnTarget, setReturnTarget] = useState(null);
  const [returnNotes, setReturnNotes] = useState("");
  const [isReturning, setIsReturning] = useState(false);

  const [trackingState, setTrackingState] = useState({
    open: false,
    shipment: null,
    loading: false,
    error: "",
    data: null,
  });

  const queryParams = useMemo(() => {
    return {
      page,
      limit: PAGE_LIMIT,
      ...(activeFilter !== "all" ? { status: activeFilter } : {}),
      ...(searchKeyword.trim() ? { q: searchKeyword.trim() } : {}),
      ...(onlyRoundTrip ? { is_round_trip: true } : {}),
    };
  }, [page, activeFilter, searchKeyword, onlyRoundTrip]);

  const loadIncomingShipments = useCallback(async () => {
    setIsFetching(true);
    setErrorMessage("");

    try {
      const response = await axiosInstance.get("/shipments/incoming/my", {
        params: queryParams,
      });
      const result = resolveShipmentRows(response);

      setShipments(result.rows);
      setPagination(result.pagination);
    } catch (error) {
      setErrorMessage(getErrorMessage(error, "Gagal mengambil daftar incoming shipment."));
    } finally {
      setIsLoading(false);
      setIsFetching(false);
    }
  }, [queryParams]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadIncomingShipments();
  }, [loadIncomingShipments]);

  useEffect(() => {
    if (!toast?.message) return undefined;

    const timeout = window.setTimeout(() => setToast(null), 3600);
    return () => window.clearTimeout(timeout);
  }, [toast]);

  const summary = useMemo(() => {
    return {
      total: pagination.totalData || 0,
      needConfirm: shipments.filter((item) => isConfirmable(item)).length,
      roundTrip: shipments.filter((item) => item.is_round_trip).length,
      completed: shipments.filter((item) => item.status === "completed").length,
    };
  }, [shipments, pagination.totalData]);

  const isFiltered = activeFilter !== "all" || Boolean(searchKeyword.trim()) || onlyRoundTrip;

  function handleChangeFilter(filter) {
    setActiveFilter(filter);
    setPage(1);
  }

  function handleSearchSubmit() {
    setSearchKeyword(searchInput);
    setPage(1);
  }

  function handleRoundTripFilter(value) {
    setOnlyRoundTrip(value);
    setPage(1);
  }

  function handleResetSearch() {
    setSearchInput("");
    setSearchKeyword("");
    setActiveFilter("all");
    setOnlyRoundTrip(false);
    setPage(1);
  }

  function openConfirmModal(shipment) {
    if (!isConfirmable(shipment)) {
      setToast({
        type: "error",
        title: "Belum bisa dikonfirmasi",
        message: "Shipment baru bisa dikonfirmasi setelah tiba di lokasi tujuan.",
      });
      return;
    }

    setConfirmTarget(shipment);
    setConfirmNotes("");
    setOpenMenuId(null);
  }

  async function handleConfirmReceived() {
    if (!confirmTarget) return;

    setIsConfirming(true);

    try {
      await axiosInstance.post(`/shipments/${confirmTarget.id}/confirm-received`, {
        notes: confirmNotes.trim() || null,
      });

      setToast({
        type: "success",
        title: "Shipment selesai",
        message: `${confirmTarget.code} berhasil dikonfirmasi diterima.`,
      });
      setConfirmTarget(null);
      setConfirmNotes("");
      await loadIncomingShipments();
    } catch (error) {
      setToast({
        type: "error",
        title: "Gagal konfirmasi",
        message: getErrorMessage(error, "Shipment belum bisa dikonfirmasi."),
      });
    } finally {
      setIsConfirming(false);
    }
  }

  function openReturnModal(shipment) {
    setReturnTarget(shipment);
    setReturnNotes(`Return shipment dari ${shipment.code}`);
    setOpenMenuId(null);
  }

  async function handleCreateReturnShipment() {
    if (!returnTarget) return;

    setIsReturning(true);

    try {
      const detailResponse = await axiosInstance.get(`/shipments/${returnTarget.id}/detail`);
      const detail = getDetailData(detailResponse);

      if (!detail) {
        throw new Error("Detail shipment tidak ditemukan.");
      }

      if (!detail.is_round_trip) {
        throw new Error("Shipment ini bukan round trip, jadi tidak bisa dikirim balik.");
      }

      const payload = {
        notes: returnNotes.trim() || `Return shipment dari ${detail.code}`,
        items: Array.isArray(detail.items)
          ? detail.items.map((item) => ({
              item_name: item.item_name,
              quantity: item.quantity || 1,
              description: item.description || null,
              img_item_url: item.img_item_url || null,
            }))
          : [],
      };

      const response = await axiosInstance.post(
        `/shipments/${returnTarget.id}/create-return`,
        payload,
      );
      const newShipment = getDetailData(response);

      setToast({
        type: "success",
        title: "Return dibuat",
        message: newShipment?.code
          ? `${newShipment.code} berhasil dibuat sebagai shipment balik.`
          : "Shipment balik berhasil dibuat.",
      });
      setReturnTarget(null);
      setReturnNotes("");
      await loadIncomingShipments();
    } catch (error) {
      setToast({
        type: "error",
        title: "Gagal kirim balik",
        message: getErrorMessage(error, "Return shipment belum bisa dibuat."),
      });
    } finally {
      setIsReturning(false);
    }
  }

  async function openTrackingModal(shipment) {
    setOpenMenuId(null);
    setTrackingState({
      open: true,
      shipment,
      loading: true,
      error: "",
      data: null,
    });

    try {
      const response = await axiosInstance.get(`/shipments/${shipment.id}/tracking`);
      const data = getTrackingData(response);

      setTrackingState({
        open: true,
        shipment,
        loading: false,
        error: "",
        data,
      });
    } catch (error) {
      setTrackingState({
        open: true,
        shipment,
        loading: false,
        error: getErrorMessage(error, "Gagal mengambil tracking shipment."),
        data: null,
      });
    }
  }

  function goToDetail(shipment) {
    navigate(`/user/incoming/${shipment.id}`);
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
              <p
                className="body-font mb-1"
                style={{ color: "var(--airmail-ink)", opacity: 0.65, fontSize: "0.8rem" }}
              >
                Kiriman yang ditujukan ke Anda
              </p>

              <h1
                className="header-font fw-bold mb-0"
                style={{ color: "var(--airmail-ink)", fontSize: "1.35rem" }}
              >
                Incoming Shipment
              </h1>
            </div>

            <div className="d-none d-md-flex align-items-center gap-2">
              <button
                type="button"
                onClick={() => loadIncomingShipments()}
                disabled={isFetching}
                className="btn d-flex align-items-center justify-content-center gap-2 fw-semibold"
                style={{
                  border: "1px solid var(--airmail-pale)",
                  color: "var(--airmail-ink)",
                  borderRadius: 6,
                  minHeight: 42,
                  padding: "0 0.9rem",
                  fontSize: "0.84rem",
                  opacity: isFetching ? 0.65 : 1,
                }}
              >
                <RefreshCw size={15} className={isFetching ? "spin" : ""} />
                Muat Ulang
              </button>
            </div>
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

                  <div className="col-6 col-md-3">
                    <RoundTripFilter active={onlyRoundTrip} onChange={handleRoundTripFilter} />
                  </div>

                  <div className="col-6 col-md-2">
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

                <button
                  type="button"
                  onClick={() => setShowMobileSummary((current) => !current)}
                  className="btn d-lg-none d-flex align-items-center justify-content-between w-100 fw-semibold mt-3"
                  style={{
                    border: "1px solid var(--airmail-pale)",
                    color: "var(--airmail-ink)",
                    borderRadius: 6,
                    minHeight: 42,
                    fontSize: "0.84rem",
                  }}
                >
                  Lihat Ringkasan
                  <ChevronDown
                    size={16}
                    style={{ transform: showMobileSummary ? "rotate(180deg)" : "rotate(0deg)" }}
                  />
                </button>
              </SoftCard>

              {showMobileSummary && (
                <div className="d-lg-none mb-3">
                  <SummaryCard summary={summary} />
                </div>
              )}

              {isLoading && <LoadingState />}

              {errorMessage && !isLoading && (
                <ErrorState message={errorMessage} onRetry={loadIncomingShipments} />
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
                        menuOpen={openMenuId === shipment.id}
                        onToggleMenu={() =>
                          setOpenMenuId((current) => (current === shipment.id ? null : shipment.id))
                        }
                        onDetail={() => goToDetail(shipment)}
                        onTracking={() => openTrackingModal(shipment)}
                        onConfirm={() => openConfirmModal(shipment)}
                        onReturn={() => openReturnModal(shipment)}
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
                      className="body-font"
                      style={{ color: "var(--airmail-ink)", opacity: 0.66, fontSize: "0.8rem" }}
                    >
                      Page {pagination.page} / {pagination.totalPage || 1}
                    </div>

                    <button
                      type="button"
                      disabled={pagination.page >= pagination.totalPage || isFetching}
                      onClick={() => setPage((current) => current + 1)}
                      className="btn fw-semibold"
                      style={{
                        border: "1px solid var(--airmail-pale)",
                        color: "var(--airmail-ink)",
                        borderRadius: 6,
                        minHeight: 40,
                        padding: "0 0.9rem",
                        fontSize: "0.82rem",
                        opacity: pagination.page >= pagination.totalPage || isFetching ? 0.5 : 1,
                      }}
                    >
                      Berikutnya
                    </button>
                  </div>
                </>
              )}
            </div>

            <div className="col-12 col-lg-4 d-none d-lg-block">
              <div className="position-sticky" style={{ top: 24 }}>
                <SummaryCard summary={summary} />
                <InfoCard />
              </div>
            </div>
          </div>
        </div>

        <ToastMessage toast={toast} onClose={() => setToast(null)} />

        <ConfirmReceivedModal
          shipment={confirmTarget}
          notes={confirmNotes}
          onChangeNotes={setConfirmNotes}
          onClose={() => setConfirmTarget(null)}
          onSubmit={handleConfirmReceived}
          isLoading={isConfirming}
        />

        <ReturnShipmentModal
          shipment={returnTarget}
          notes={returnNotes}
          onChangeNotes={setReturnNotes}
          onClose={() => setReturnTarget(null)}
          onSubmit={handleCreateReturnShipment}
          isLoading={isReturning}
        />

        <TrackingModal
          state={trackingState}
          onClose={() =>
            setTrackingState({ open: false, shipment: null, loading: false, error: "", data: null })
          }
        />
      </div>
    </MainLayout>
  );
}
