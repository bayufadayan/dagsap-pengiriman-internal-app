import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  AlertCircle,
  Box,
  CheckCircle2,
  Clock3,
  Loader2,
  MapPin,
  MoreVertical,
  Package,
  PackageCheck,
  QrCode,
  RefreshCcw,
  Route,
  ScanLine,
  ShieldAlert,
  Truck,
  Undo2,
  X,
  XCircle,
} from "lucide-react";

import MainLayout from "@/layouts/MainLayout";
import Greeting from "@/features/dashboard/components/Greeting";
import { NAV_ITEMS_DRIVER } from "@/lib/constants/navDriver";
import axiosInstance from "@/lib/api/axiosInstance";
import useAuthStore from "@/stores/authStore";

const PAGE_LIMIT = 100;
const ARRIVE_DELAY_MINUTES = 3;
const ACTIVE_TRIP_STATUSES = ["preparing", "departed", "arrived"];
const CARRYING_TRIP_STATUSES = ["departed", "arrived"];

function safeText(value, fallback = "-") {
  if (value === null || value === undefined || value === "") return fallback;
  return value;
}

// eslint-disable-next-line no-unused-vars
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

function getTodayKey(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(
    date.getDate(),
  ).padStart(2, "0")}`;
}

function isToday(value) {
  if (!value) return false;

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return false;

  return getTodayKey(date) === getTodayKey();
}

function getMinutesSince(value) {
  if (!value) return 0;

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 0;

  return Math.max(0, Math.floor((Date.now() - date.getTime()) / 60000));
}

function getStatusMeta(status) {
  const normalizedStatus = String(status || "preparing").toLowerCase();

  const map = {
    preparing: {
      label: "Menunggu Pickup",
      variant: "pending",
      icon: Clock3,
      description: "Trip sudah dibuat dan menunggu driver melakukan pickup box.",
    },
    departed: {
      label: "Sedang Dibawa",
      variant: "transit",
      icon: Truck,
      description: "Box sedang dibawa oleh driver menuju lokasi tujuan.",
    },
    arrived: {
      label: "Sudah Sampai",
      variant: "transit",
      icon: MapPin,
      description: "Driver sudah sampai. Lanjutkan konfirmasi delivery / scan box.",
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
      description: "Trip pickup dibatalkan.",
    },
  };

  return (
    map[normalizedStatus] || {
      label: normalizedStatus.replaceAll("_", " ") || "Tidak Diketahui",
      variant: "pending",
      icon: Clock3,
      description: "Status trip belum dikenali oleh tampilan.",
    }
  );
}

function getBoxStatusMeta(status) {
  const normalizedStatus = String(status || "locked").toLowerCase();

  const map = {
    open: { label: "Open", variant: "pending" },
    locked: { label: "Terkunci", variant: "pending" },
    picked_up: { label: "Dipickup", variant: "transit" },
    completed: { label: "Selesai", variant: "done" },
    cancelled: { label: "Batal", variant: "urgent" },
  };

  return map[normalizedStatus] || { label: safeText(status), variant: "pending" };
}

function getShipmentStatusMeta(status) {
  const normalizedStatus = String(status || "pending").toLowerCase();

  const map = {
    pending: { label: "Pending", variant: "pending" },
    at_origin: { label: "Di Asal", variant: "pending" },
    boxed: { label: "Dalam Box", variant: "transit" },
    ready_for_pickup: { label: "Siap Pickup", variant: "transit" },
    picked_up: { label: "Dipickup", variant: "transit" },
    in_transit: { label: "Transit", variant: "transit" },
    at_location: { label: "Tiba", variant: "transit" },
    delivered: { label: "Terkirim", variant: "done" },
    confirmed: { label: "Dikonfirmasi", variant: "done" },
    completed: { label: "Selesai", variant: "done" },
    cancelled: { label: "Batal", variant: "urgent" },
  };

  return map[normalizedStatus] || { label: safeText(status), variant: "pending" };
}

function getLocationLabel(location) {
  if (!location) return "-";

  const codeAndType = [location.code, location.type].filter(Boolean).join(" · ");
  return codeAndType ? `${location.name || "-"} · ${codeAndType}` : location.name || "-";
}

function resolveRows(response) {
  const payload = response?.data ?? response;
  const data = payload?.data ?? payload;

  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.rows)) return data.rows;
  if (Array.isArray(data?.data?.rows)) return data.data.rows;

  return [];
}

function resolveData(response) {
  const payload = response?.data ?? response;
  return payload?.data ?? payload ?? null;
}

function resolveDriverTripShipments(response) {
  const data = resolveData(response);

  const candidates = [
    data?.shipments,
    data?.box_shipments,
    data?.boxShipments,
    data?.rows,
    data?.box?.boxShipments,
    data?.trip?.box?.boxShipments,
  ];

  const rows = candidates.find((item) => Array.isArray(item)) || [];

  return rows
    .map((item) => item?.shipment || item?.Shipment || item)
    .filter(Boolean)
    .map((shipment) => ({
      ...shipment,
      id: shipment.id || shipment.shipment_id,
      code: shipment.code || shipment.shipment_code,
      sender_name: shipment.sender_name || shipment.sender?.name,
      recipient_name: shipment.recipient_name || shipment.recipient?.name,
      destinationLocation: shipment.destinationLocation || shipment.destination_location,
    }));
}

function getTripShipmentCount(trip, shipments = []) {
  if (shipments.length) return shipments.length;

  return Number(
    trip?.shipment_count ||
      trip?.shipments_count ||
      trip?.box?.shipment_count ||
      trip?.box?.shipments_count ||
      trip?.box?.active_shipments_count ||
      0,
  );
}

function getArriveDelayInfo(trip) {
  if (trip.status !== "departed") {
    return {
      isReady: false,
      remainingMinutes: 0,
      label: "Trip belum pickup",
    };
  }

  const minutesSincePickup = getMinutesSince(trip.departed_at);
  const remainingMinutes = Math.max(ARRIVE_DELAY_MINUTES - minutesSincePickup, 0);

  return {
    isReady: remainingMinutes <= 0,
    remainingMinutes,
    label: remainingMinutes <= 0 ? "Bisa ditandai sampai" : `Tunggu ${remainingMinutes} menit lagi`,
  };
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
        <div>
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

function ShipmentMiniRow({ shipment }) {
  const statusMeta = getShipmentStatusMeta(shipment?.status);

  return (
    <div
      className="d-flex align-items-start justify-content-between gap-3"
      style={{ borderTop: "1px solid var(--airmail-pale)", paddingTop: "0.7rem" }}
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

      <span className={`status-stamp status-stamp--${statusMeta.variant}`}>{statusMeta.label}</span>
    </div>
  );
}

function DriverBoxCard({
  trip,
  shipments = [],
  openActionId,
  onToggleAction,
  onViewBox,
  onPickup,
  onArrive,
  onCancelPickup,
  onOpenDelivery,
  isBusy,
}) {
  const statusMeta = getStatusMeta(trip.status);
  const boxMeta = getBoxStatusMeta(trip.box?.status);
  const StatusIcon = statusMeta.icon;
  const shipmentCount = getTripShipmentCount(trip, shipments);
  const delayInfo = getArriveDelayInfo(trip);
  const isActionOpen = openActionId === trip.id;

  const canPickup = trip.status === "preparing";
  const canArrive = trip.status === "departed";
  const canCancel = ["preparing", "departed"].includes(trip.status);
  const canConfirmDelivery = trip.status === "arrived";

  return (
    <div
      className="tracking-row position-relative"
      style={{ backgroundColor: "#fff", borderRadius: 8, padding: "1rem" }}
    >
      <div className="d-flex align-items-start justify-content-between gap-3 mb-3">
        <div style={{ minWidth: 0 }}>
          <div className="tracking-code mb-1">{safeText(trip.code)}</div>
          <h3
            className="header-font fw-bold mb-1 text-truncate"
            style={{ color: "var(--airmail-ink)", fontSize: "1rem" }}
          >
            {safeText(trip.box?.code || trip.box_code || "Box Driver")}
          </h3>
          <p
            className="body-font mb-0"
            style={{ color: "var(--airmail-ink)", opacity: 0.62, fontSize: "0.78rem" }}
          >
            {safeText(trip.fromLocation?.name)} →{" "}
            {safeText(trip.toLocation?.name, "Tujuan belum tersedia")}
          </p>
        </div>

        <div className="d-flex align-items-start gap-2">
          <span className={`status-stamp status-stamp--${statusMeta.variant}`}>
            {statusMeta.label}
          </span>

          <button
            type="button"
            onClick={() => onToggleAction(isActionOpen ? null : trip.id)}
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
        </div>
      </div>

      {isActionOpen && (
        <div
          className="position-absolute end-0 mt-1 bg-white"
          style={{
            top: 46,
            zIndex: 10,
            width: 230,
            border: "1px solid var(--airmail-pale)",
            borderRadius: 8,
            boxShadow: "0 12px 30px rgba(26, 43, 76, 0.1)",
            overflow: "hidden",
          }}
        >
          <button
            type="button"
            onClick={() => {
              onToggleAction(null);
              onViewBox(trip);
            }}
            className="btn w-100 text-start body-font d-flex align-items-center gap-2"
            style={{ color: "var(--airmail-ink)", fontSize: "0.82rem", padding: "0.75rem" }}
          >
            <Box size={15} />
            Lihat Detail Box
          </button>

          {canCancel && (
            <button
              type="button"
              onClick={() => {
                onToggleAction(null);
                onCancelPickup(trip);
              }}
              className="btn w-100 text-start body-font d-flex align-items-center gap-2"
              style={{ color: "#c8482a", fontSize: "0.82rem", padding: "0.75rem" }}
            >
              <Undo2 size={15} />
              Batalkan Pickup
            </button>
          )}
        </div>
      )}

      <div className="row g-2 mb-3">
        <div className="col-6 col-md-3">
          <MiniBox label="SHIPMENT" value={`${shipmentCount} item`} />
        </div>
        <div className="col-6 col-md-3">
          <MiniBox label="BOX" value={boxMeta.label} />
        </div>
        <div className="col-6 col-md-3">
          <MiniBox label="PICKUP" value={formatDateTime(trip.departed_at)} />
        </div>
        <div className="col-6 col-md-3">
          <MiniBox label="SAMPAI" value={formatDateTime(trip.arrived_at)} />
        </div>
      </div>

      <div
        style={{
          border: "1px solid var(--airmail-pale)",
          borderRadius: 8,
          padding: "0.85rem",
          backgroundColor: "rgba(234, 241, 251, 0.35)",
        }}
      >
        <div className="d-flex align-items-start gap-3">
          <div
            className="d-flex align-items-center justify-content-center flex-shrink-0"
            style={{
              width: 38,
              height: 38,
              borderRadius: 8,
              backgroundColor: "#fff",
              color: "var(--airmail-ink)",
              border: "1px solid var(--airmail-pale)",
            }}
          >
            <StatusIcon size={18} />
          </div>

          <div style={{ minWidth: 0 }}>
            <div className="tracking-code mb-1">STATUS OPERASIONAL</div>
            <div
              className="body-font fw-semibold mb-1"
              style={{ color: "var(--airmail-ink)", fontSize: "0.84rem" }}
            >
              {statusMeta.description}
            </div>
            <div
              className="body-font"
              style={{ color: "var(--airmail-ink)", opacity: 0.62, fontSize: "0.76rem" }}
            >
              {canArrive ? delayInfo.label : safeText(trip.notes, "Tidak ada catatan trip.")}
            </div>
          </div>
        </div>
      </div>

      {shipments.length > 0 && (
        <div className="d-flex flex-column gap-2 mt-3">
          {shipments.slice(0, 3).map((shipment) => (
            <ShipmentMiniRow key={shipment.id || shipment.code} shipment={shipment} />
          ))}

          {shipments.length > 3 && (
            <p
              className="body-font mb-0"
              style={{ color: "var(--airmail-mid)", fontSize: "0.78rem" }}
            >
              +{shipments.length - 3} shipment lainnya di dalam box
            </p>
          )}
        </div>
      )}

      <div
        className="d-flex flex-column flex-md-row align-items-stretch gap-2 mt-3 pt-3"
        style={{ borderTop: "1px solid var(--airmail-pale)" }}
      >
        <button
          type="button"
          onClick={() => onViewBox(trip)}
          className="btn d-flex align-items-center justify-content-center gap-2 fw-semibold"
          style={{
            border: "1px solid var(--airmail-pale)",
            color: "var(--airmail-ink)",
            borderRadius: 6,
            minHeight: 42,
            fontSize: "0.82rem",
          }}
        >
          <Box size={15} />
          Detail Box
        </button>

        {canPickup && (
          <button
            type="button"
            disabled={isBusy}
            onClick={() => onPickup(trip)}
            className="btn d-flex align-items-center justify-content-center gap-2 fw-semibold flex-grow-1"
            style={{
              backgroundColor: "var(--airmail-mid)",
              color: "var(--airmail-white)",
              borderRadius: 6,
              border: "none",
              minHeight: 42,
              fontSize: "0.82rem",
              opacity: isBusy ? 0.65 : 1,
            }}
          >
            {isBusy ? <Loader2 size={15} className="spin" /> : <PackageCheck size={15} />}
            Pickup Box
          </button>
        )}

        {canArrive && (
          <button
            type="button"
            disabled={isBusy || !delayInfo.isReady}
            onClick={() => onArrive(trip)}
            className="btn d-flex align-items-center justify-content-center gap-2 fw-semibold flex-grow-1"
            style={{
              backgroundColor: delayInfo.isReady ? "var(--airmail-mid)" : "var(--airmail-pale)",
              color: delayInfo.isReady ? "var(--airmail-white)" : "var(--airmail-ink)",
              borderRadius: 6,
              border: "none",
              minHeight: 42,
              fontSize: "0.82rem",
              opacity: isBusy ? 0.65 : 1,
            }}
          >
            {isBusy ? <Loader2 size={15} className="spin" /> : <MapPin size={15} />}
            Sudah Sampai
          </button>
        )}

        {canConfirmDelivery && (
          <button
            type="button"
            onClick={() => onOpenDelivery(trip)}
            className="btn d-flex align-items-center justify-content-center gap-2 fw-semibold flex-grow-1"
            style={{
              backgroundColor: "var(--airmail-mid)",
              color: "var(--airmail-white)",
              borderRadius: 6,
              border: "none",
              minHeight: 42,
              fontSize: "0.82rem",
            }}
          >
            <ScanLine size={15} />
            Konfirmasi Delivery
          </button>
        )}
      </div>
    </div>
  );
}

function MiniBox({ label, value }) {
  return (
    <div
      style={{
        border: "1px solid var(--airmail-pale)",
        borderRadius: 8,
        padding: "0.72rem",
        backgroundColor: "#fff",
        minHeight: "100%",
      }}
    >
      <div className="tracking-code mb-1">{label}</div>
      <div
        className="body-font fw-semibold text-truncate"
        style={{ color: "var(--airmail-ink)", fontSize: "0.8rem" }}
      >
        {safeText(value)}
      </div>
    </div>
  );
}

function EmptyState() {
  return (
    <SoftCard>
      <div className="text-center py-5">
        <Truck size={36} color="var(--airmail-ink)" style={{ opacity: 0.45 }} />
        <h2
          className="header-font fw-bold mt-3 mb-1"
          style={{ color: "var(--airmail-ink)", fontSize: "1rem" }}
        >
          Belum ada box yang dibawa
        </h2>
        <p
          className="body-font mb-0"
          style={{ color: "var(--airmail-ink)", opacity: 0.62, fontSize: "0.84rem" }}
        >
          Box pickup atau delivery aktif akan muncul di sini.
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
          style={{ color: "var(--airmail-ink)", opacity: 0.68, fontSize: "0.86rem" }}
        >
          Memuat dashboard driver...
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
          Gagal memuat dashboard driver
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

function Toast({ toast, onClose }) {
  if (!toast) return null;

  const isError = toast.type === "error";

  return (
    <div
      className="position-fixed start-50 translate-middle-x px-3"
      style={{ zIndex: 1080, bottom: 22, width: "100%", maxWidth: 520 }}
    >
      <div
        className="d-flex align-items-start justify-content-between gap-3 bg-white"
        style={{
          border: `1px solid ${isError ? "rgba(200, 72, 42, 0.34)" : "var(--airmail-pale)"}`,
          borderRadius: 10,
          boxShadow: "0 16px 40px rgba(26,43,76,0.13)",
          padding: "0.9rem 1rem",
        }}
      >
        <div className="d-flex align-items-start gap-2">
          {isError ? (
            <XCircle size={18} color="#c8482a" />
          ) : (
            <CheckCircle2 size={18} color="var(--airmail-mid)" />
          )}
          <div>
            <div
              className="body-font fw-semibold mb-1"
              style={{ color: isError ? "#c8482a" : "var(--airmail-ink)", fontSize: "0.86rem" }}
            >
              {toast.title}
            </div>
            {toast.message && (
              <div
                className="body-font"
                style={{ color: "var(--airmail-ink)", opacity: 0.65, fontSize: "0.78rem" }}
              >
                {toast.message}
              </div>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="btn p-0 d-flex align-items-center justify-content-center"
          style={{ color: "var(--airmail-ink)", opacity: 0.58 }}
        >
          <X size={16} />
        </button>
      </div>
    </div>
  );
}

function ModalShell({ children, maxWidth = 460 }) {
  return (
    <div
      className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-end align-items-md-center justify-content-center"
      style={{ backgroundColor: "rgba(26,43,76,0.28)", zIndex: 1050, padding: "1rem" }}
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

function CancelPickupModal({ trip, reason, onChangeReason, onClose, onConfirm, isLoading }) {
  if (!trip) return null;

  return (
    <ModalShell>
      <div className="p-3 p-md-4">
        <div className="d-flex align-items-start gap-3 mb-3">
          <div
            className="d-flex align-items-center justify-content-center flex-shrink-0"
            style={{
              width: 42,
              height: 42,
              borderRadius: 8,
              backgroundColor: "rgba(200, 72, 42, 0.1)",
              color: "#c8482a",
            }}
          >
            <ShieldAlert size={20} />
          </div>

          <div>
            <h2
              className="header-font fw-bold mb-1"
              style={{ color: "var(--airmail-ink)", fontSize: "1.05rem" }}
            >
              Batalkan Pickup Box?
            </h2>
            <p
              className="body-font mb-0"
              style={{ color: "var(--airmail-ink)", opacity: 0.62, fontSize: "0.82rem" }}
            >
              Trip {trip.code} akan ditandai batal. Gunakan ini hanya kalau pickup memang tidak
              jadi.
            </p>
          </div>
        </div>

        <div className="tracking-row mb-3" style={{ borderRadius: 8 }}>
          <div className="tracking-code mb-1">BOX</div>
          <div
            className="body-font fw-semibold"
            style={{ color: "var(--airmail-ink)", fontSize: "0.86rem" }}
          >
            {safeText(trip.box?.code)}
          </div>
        </div>

        <label className="tracking-code mb-2 d-block">ALASAN BATAL</label>
        <textarea
          value={reason}
          onChange={(event) => onChangeReason(event.target.value)}
          rows={3}
          placeholder="Contoh: pickup tertunda karena box salah / belum siap."
          className="form-control body-font mb-3"
          style={{
            border: "1px solid var(--airmail-pale)",
            borderRadius: 8,
            boxShadow: "none",
            color: "var(--airmail-ink)",
            fontSize: "0.86rem",
          }}
        />

        <div className="d-flex flex-column flex-md-row gap-2">
          <button
            type="button"
            onClick={onClose}
            disabled={isLoading}
            className="btn fw-semibold flex-fill"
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
            onClick={onConfirm}
            disabled={isLoading}
            className="btn d-flex align-items-center justify-content-center gap-2 fw-semibold flex-fill"
            style={{
              backgroundColor: "#c8482a",
              color: "var(--airmail-white)",
              borderRadius: 6,
              border: "none",
              minHeight: 44,
              fontSize: "0.84rem",
              opacity: isLoading ? 0.65 : 1,
            }}
          >
            {isLoading ? <Loader2 size={16} className="spin" /> : <Undo2 size={16} />}
            Ya, Batal
          </button>
        </div>
      </div>
    </ModalShell>
  );
}

function DeliveryConfirmModal({ trip, onClose, onScan }) {
  if (!trip) return null;

  return (
    <ModalShell>
      <div className="p-3 p-md-4">
        <div className="d-flex align-items-start gap-3 mb-3">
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
            <QrCode size={20} />
          </div>

          <div>
            <h2
              className="header-font fw-bold mb-1"
              style={{ color: "var(--airmail-ink)", fontSize: "1.05rem" }}
            >
              Konfirmasi Delivery
            </h2>
            <p
              className="body-font mb-0"
              style={{ color: "var(--airmail-ink)", opacity: 0.62, fontSize: "0.82rem" }}
            >
              Lanjut ke halaman detail box untuk scan / konfirmasi delivery shipment di dalam box.
            </p>
          </div>
        </div>

        <div className="d-flex flex-column gap-2 mb-3">
          <InfoRow label="TRIP" value={trip.code} />
          <InfoRow label="BOX" value={trip.box?.code} />
          <InfoRow label="TUJUAN" value={getLocationLabel(trip.toLocation)} />
        </div>

        <div className="d-flex flex-column flex-md-row gap-2">
          <button
            type="button"
            onClick={onClose}
            className="btn fw-semibold flex-fill"
            style={{
              border: "1px solid var(--airmail-pale)",
              color: "var(--airmail-ink)",
              borderRadius: 6,
              minHeight: 44,
              fontSize: "0.84rem",
            }}
          >
            Batalkan
          </button>
          <button
            type="button"
            onClick={onScan}
            className="btn d-flex align-items-center justify-content-center gap-2 fw-semibold flex-fill"
            style={{
              backgroundColor: "var(--airmail-mid)",
              color: "var(--airmail-white)",
              borderRadius: 6,
              border: "none",
              minHeight: 44,
              fontSize: "0.84rem",
            }}
          >
            <ScanLine size={16} />
            Scan
          </button>
        </div>
      </div>
    </ModalShell>
  );
}

export default function DriverDashboardPage() {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);

  const [profile, setProfile] = useState(user || null);
  const [trips, setTrips] = useState([]);
  const [shipmentsByTrip, setShipmentsByTrip] = useState({});
  const [isLoading, setIsLoading] = useState(true);
  const [isFetching, setIsFetching] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [openActionId, setOpenActionId] = useState(null);
  const [busyTripId, setBusyTripId] = useState(null);
  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelReason, setCancelReason] = useState("");
  const [isCancelling, setIsCancelling] = useState(false);
  const [deliveryTarget, setDeliveryTarget] = useState(null);
  const [toast, setToast] = useState(null);

  const showToast = useCallback((payload) => {
    setToast(payload);
    window.setTimeout(() => setToast(null), 3200);
  }, []);

  const fetchDashboard = useCallback(
    async ({ silent = false } = {}) => {
      if (silent) setIsFetching(true);
      else setIsLoading(true);

      setErrorMessage("");

      try {
        let currentProfile = profile || user || null;

        if (!currentProfile?.id) {
          const profileResponse = await axiosInstance.get("/users/me");
          currentProfile = resolveData(profileResponse);
          setProfile(currentProfile);
        }

        const tripResponse = await axiosInstance.get("/driver-trips", {
          params: {
            page: 1,
            limit: PAGE_LIMIT,
            ...(currentProfile?.id ? { driver_id: currentProfile.id } : {}),
          },
        });

        const rows = resolveRows(tripResponse);
        const sortedRows = rows.sort((a, b) => {
          const bTime = new Date(b.updated_at || b.created_at || 0).getTime();
          const aTime = new Date(a.updated_at || a.created_at || 0).getTime();
          return bTime - aTime;
        });

        setTrips(sortedRows);

        const activeRows = sortedRows.filter((trip) => ACTIVE_TRIP_STATUSES.includes(trip.status));

        const shipmentResults = await Promise.allSettled(
          activeRows.map((trip) => axiosInstance.get(`/driver-trips/${trip.id}/shipments`)),
        );

        const shipmentMap = {};

        shipmentResults.forEach((result, index) => {
          const trip = activeRows[index];
          shipmentMap[trip.id] =
            result.status === "fulfilled" ? resolveDriverTripShipments(result.value) : [];
        });

        setShipmentsByTrip(shipmentMap);
      } catch (error) {
        setErrorMessage(
          error?.response?.data?.message || error?.message || "Gagal memuat dashboard driver.",
        );
      } finally {
        setIsLoading(false);
        setIsFetching(false);
      }
    },
    [profile, user],
  );

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchDashboard();
  }, [fetchDashboard]);

  const activeTrips = useMemo(() => {
    const priority = { departed: 1, arrived: 2, preparing: 3 };

    return trips
      .filter((trip) => ACTIVE_TRIP_STATUSES.includes(trip.status))
      .sort((a, b) => (priority[a.status] || 99) - (priority[b.status] || 99));
  }, [trips]);

  const stats = useMemo(() => {
    const todayTrips = trips.filter(
      (trip) => isToday(trip.created_at) || isToday(trip.departed_at),
    );
    const carryingTrips = trips.filter((trip) => CARRYING_TRIP_STATUSES.includes(trip.status));
    const completedToday = trips.filter(
      (trip) => trip.status === "completed" && isToday(trip.completed_at),
    );
    const carriedShipments = carryingTrips.reduce((total, trip) => {
      return total + getTripShipmentCount(trip, shipmentsByTrip[trip.id] || []);
    }, 0);

    return {
      tripsToday: todayTrips.length,
      carryingBoxes: carryingTrips.length,
      carryingShipments: carriedShipments,
      completedToday: completedToday.length,
    };
  }, [trips, shipmentsByTrip]);

  async function refreshAfterAction(message) {
    await fetchDashboard({ silent: true });
    if (message) showToast({ type: "success", title: message });
  }

  async function handlePickup(trip) {
    setBusyTripId(trip.id);

    try {
      await axiosInstance.post(`/driver-trips/${trip.id}/depart`, {
        notes: "Pickup box dikonfirmasi oleh driver dari dashboard.",
      });

      await refreshAfterAction("Pickup box berhasil dikonfirmasi.");
    } catch (error) {
      showToast({
        type: "error",
        title: "Gagal pickup box",
        message: error?.response?.data?.message || error?.message,
      });
    } finally {
      setBusyTripId(null);
    }
  }

  async function handleArrive(trip) {
    setBusyTripId(trip.id);

    try {
      await axiosInstance.post(`/driver-trips/${trip.id}/arrive`, {
        notes: "Driver sudah sampai di lokasi tujuan dari dashboard.",
      });

      await refreshAfterAction("Trip berhasil ditandai sampai lokasi.");
    } catch (error) {
      showToast({
        type: "error",
        title: "Gagal menandai sampai",
        message: error?.response?.data?.message || error?.message,
      });
    } finally {
      setBusyTripId(null);
    }
  }

  function handleOpenCancel(trip) {
    setCancelTarget(trip);
    setCancelReason("Pickup box dibatalkan oleh driver.");
  }

  async function handleConfirmCancel() {
    if (!cancelTarget) return;

    setIsCancelling(true);

    try {
      await axiosInstance.patch(`/driver-trips/${cancelTarget.id}`, {
        status: "cancelled",
        notes: cancelReason.trim() || "Pickup box dibatalkan oleh driver.",
      });

      setCancelTarget(null);
      setCancelReason("");
      await refreshAfterAction("Pickup box berhasil dibatalkan.");
    } catch (error) {
      showToast({
        type: "error",
        title: "Gagal membatalkan pickup",
        message: error?.response?.data?.message || error?.message,
      });
    } finally {
      setIsCancelling(false);
    }
  }

  function handleViewBox(trip) {
    if (!trip?.box?.id && !trip?.box_id) return;
    navigate(`/driver/box/${trip.box?.id || trip.box_id}?tripId=${trip.id}`);
  }

  function handleOpenDelivery(trip) {
    setDeliveryTarget(trip);
  }

  function handleScanDelivery() {
    if (!deliveryTarget) return;

    const boxId = deliveryTarget.box?.id || deliveryTarget.box_id;
    setDeliveryTarget(null);

    if (boxId) {
      navigate(`/driver/box/${boxId}?tripId=${deliveryTarget.id}&mode=delivery`);
    } else {
      navigate(`/driver/trips/${deliveryTarget.id}`);
    }
  }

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
              <p
                className="body-font mb-1"
                style={{ color: "var(--airmail-ink)", opacity: 0.65, fontSize: "0.8rem" }}
              >
                Operasional driver {isFetching && !isLoading ? "· memperbarui..." : ""}
              </p>

              <h1
                className="header-font fw-bold mb-1"
                style={{ color: "var(--airmail-ink)", fontSize: "1.35rem" }}
              >
                Dashboard Driver
              </h1>

              <div className="d-flex align-items-center gap-2">
                <Truck size={15} color="var(--airmail-ink)" style={{ opacity: 0.58 }} />
                <span
                  className="body-font"
                  style={{ color: "var(--airmail-ink)", opacity: 0.62, fontSize: "0.8rem" }}
                >
                  {safeText(profile?.name || user?.name, "Driver")}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => navigate("/driver/scan")}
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
              <QrCode size={16} />
              Scan Box
            </button>
          </div>

          {isLoading && <LoadingState />}

          {!isLoading && errorMessage && (
            <ErrorState message={errorMessage} onRetry={() => fetchDashboard()} />
          )}

          {!isLoading && !errorMessage && (
            <div className="row g-4">
              <div className="col-12 col-lg-8">
                <div className="row g-3 mb-4">
                  <div className="col-12 col-md-6">
                    <StatCard
                      icon={Route}
                      label="Trips Hari Ini"
                      value={stats.tripsToday}
                      description="Total trip driver yang dibuat / pickup hari ini."
                    />
                  </div>

                  <div className="col-12 col-md-6">
                    <StatCard
                      icon={Box}
                      label="Box Dibawa"
                      value={stats.carryingBoxes}
                      description="Box yang sedang dalam perjalanan / belum selesai."
                    />
                  </div>

                  <div className="col-12 col-md-6">
                    <StatCard
                      icon={Package}
                      label="Shipment Dibawa"
                      value={stats.carryingShipments}
                      description="Estimasi shipment aktif di box yang sedang dibawa."
                    />
                  </div>

                  <div className="col-12 col-md-6">
                    <StatCard
                      icon={CheckCircle2}
                      label="Trips Selesai"
                      value={stats.completedToday}
                      description="Trip yang sudah completed pada hari ini."
                    />
                  </div>
                </div>

                <SoftCard>
                  <SectionTitle
                    icon={Truck}
                    title="Box yang Dibawa"
                    description="Daftar trip aktif: menunggu pickup, sedang dibawa, atau sudah sampai."
                  />

                  {activeTrips.length === 0 && <EmptyState />}

                  {activeTrips.length > 0 && (
                    <div className="d-flex flex-column gap-2">
                      {activeTrips.map((trip) => (
                        <DriverBoxCard
                          key={trip.id}
                          trip={trip}
                          shipments={shipmentsByTrip[trip.id] || []}
                          openActionId={openActionId}
                          onToggleAction={setOpenActionId}
                          onViewBox={handleViewBox}
                          onPickup={handlePickup}
                          onArrive={handleArrive}
                          onCancelPickup={handleOpenCancel}
                          onOpenDelivery={handleOpenDelivery}
                          isBusy={busyTripId === trip.id}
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
                      description="Shortcut kerja utama driver saat pickup dan delivery."
                    />

                    <div className="d-flex flex-column gap-2">
                      <QuickAction
                        icon={ScanLine}
                        label="Scan Box"
                        description="Scan QR box untuk pickup atau delivery."
                        onClick={() => navigate("/driver/scan")}
                      />

                      <QuickAction
                        icon={Route}
                        label="Daftar Trip"
                        description="Lihat riwayat dan trip aktif driver."
                        onClick={() => navigate("/driver/trips")}
                      />

                      <QuickAction
                        icon={Box}
                        label="Box Saya"
                        description="Cek box yang sedang ditugaskan."
                        onClick={() => navigate("/driver/box")}
                      />
                    </div>
                  </SoftCard>

                  <SoftCard className="mt-3">
                    <SectionTitle
                      icon={Clock3}
                      title="Ringkasan Operasional"
                      description="Informasi cepat kondisi tugas driver."
                    />

                    <div className="d-flex flex-column gap-2">
                      <InfoRow label="DRIVER" value={profile?.name || user?.name} />
                      <InfoRow label="TRIP AKTIF" value={`${activeTrips.length} trip`} />
                      <InfoRow label="BOX DALAM PERJALANAN" value={`${stats.carryingBoxes} box`} />
                      <InfoRow
                        label="DELAY TOMBOL SAMPAI"
                        value={`${ARRIVE_DELAY_MINUTES} menit setelah pickup`}
                      />
                    </div>
                  </SoftCard>

                  <SoftCard
                    className="mt-3 d-none d-lg-block"
                    style={{ backgroundColor: "rgba(234, 241, 251, 0.45)" }}
                  >
                    <div className="d-flex align-items-center gap-2 mb-2">
                      <RefreshCcw size={16} color="var(--airmail-ink)" />
                      <div className="tracking-code">CATATAN</div>
                    </div>

                    <p
                      className="body-font mb-0"
                      style={{ color: "var(--airmail-ink)", opacity: 0.68, fontSize: "0.8rem" }}
                    >
                      Alur driver: pickup box, tunggu jeda perjalanan, tandai sampai lokasi, lalu
                      konfirmasi delivery melalui scan box.
                    </p>
                  </SoftCard>

                  <button
                    type="button"
                    onClick={() => navigate("/driver/scan")}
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
                    <QrCode size={17} />
                    Scan Box
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        <CancelPickupModal
          trip={cancelTarget}
          reason={cancelReason}
          onChangeReason={setCancelReason}
          onClose={() => {
            if (!isCancelling) {
              setCancelTarget(null);
              setCancelReason("");
            }
          }}
          onConfirm={handleConfirmCancel}
          isLoading={isCancelling}
        />

        <DeliveryConfirmModal
          trip={deliveryTarget}
          onClose={() => setDeliveryTarget(null)}
          onScan={handleScanDelivery}
        />

        <Toast toast={toast} onClose={() => setToast(null)} />
      </div>
    </MainLayout>
  );
}
