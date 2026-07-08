import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  AlertCircle,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Filter,
  Inbox,
  ListChecks,
  Loader2,
  MapPin,
  Package,
  RefreshCcw,
  Search,
  Truck,
  UserRound,
  X,
  XCircle,
} from "lucide-react";

import MainLayout from "@/layouts/MainLayout";
import Greeting from "@/features/dashboard/components/Greeting";
import { NAV_ITEMS_PIC } from "@/lib/constants/navPic";
import axiosInstance from "@/lib/api/axiosInstance";
import useAuthStore from "@/stores/authStore";

const PAGE_LIMIT = 10;

const STATUS_FILTERS = [
  { key: "all", label: "Semua" },
  { key: "preparing", label: "Preparing" },
  { key: "departed", label: "Menuju Lokasi" },
  { key: "arrived", label: "Sudah Sampai" },
  { key: "completed", label: "Selesai" },
  { key: "cancelled", label: "Batal" },
];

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
  const normalizedStatus = String(status || "preparing").toLowerCase();

  const map = {
    preparing: {
      label: "Preparing",
      variant: "pending",
      icon: Clock3,
      description: "Trip sudah dibuat dan menunggu keberangkatan driver.",
    },
    departed: {
      label: "Menuju Lokasi",
      variant: "transit",
      icon: Truck,
      description: "Driver sedang membawa box menuju lokasi PIC.",
    },
    arrived: {
      label: "Sampai Lokasi",
      variant: "transit",
      icon: MapPin,
      description: "Trip sudah ditandai sampai di lokasi tujuan.",
    },
    completed: {
      label: "Selesai",
      variant: "done",
      icon: CheckCircle2,
      description: "Trip sudah selesai diproses.",
    },
    cancelled: {
      label: "Batal",
      variant: "urgent",
      icon: XCircle,
      description: "Trip tidak dilanjutkan atau sudah dibatalkan.",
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
    return_requested: { label: "Request Return", variant: "urgent" },
    returning: { label: "Returning", variant: "transit" },
    cancelled: { label: "Batal", variant: "urgent" },
  };

  return map[normalized] || { label: normalized.replaceAll("_", " "), variant: "pending" };
}

function getLocationId(user) {
  return user?.default_location_id || user?.location_id || user?.location?.id || user?.defaultLocation?.id || "";
}

function getLocationName(user) {
  return user?.location?.name || user?.defaultLocation?.name || user?.default_location?.name || "Lokasi PIC";
}

// function getTripBoxCount(trip) {
//   if (trip?.box_count !== undefined) return Number(trip.box_count || 0);
//   return trip?.box ? 1 : 0;
// }

// Fallback only. The /driver-trips list endpoint does NOT return any of
// these count fields on trip/box, so this will almost always resolve to 0.
// The real count is fetched separately per-box via
// GET /boxes/:boxId/shipments and stored in the shipmentCounts map — see
// resolveTripShipmentCount below.
function getTripShipmentCount(trip) {
  return Number(
    trip?.shipment_count ||
      trip?.shipments_count ||
      trip?.box?.shipment_count ||
      trip?.box?.shipments_count ||
      trip?.box?.box_shipments_count ||
      trip?.box?.active_shipments_count ||
      trip?.box?.boxShipments?.filter((item) => !item.removed_at).length ||
      trip?.currentShipments?.length ||
      0,
  );
}

// Resolves the "real" shipment count for a trip's box: prefer the value
// fetched from /boxes/:boxId/shipments (stored in shipmentCounts, keyed by
// box id), fall back to whatever might be embedded in the trip/box object.
function resolveTripShipmentCount(trip, shipmentCounts) {
  const boxId = trip?.box?.id;
  const fetched = boxId ? shipmentCounts?.[boxId] : undefined;
  return typeof fetched === "number" ? fetched : getTripShipmentCount(trip);
}

function resolveTripsResponse(payload) {
  const data = payload?.data ?? payload;

  if (Array.isArray(data)) {
    return {
      rows: data,
      pagination: {
        page: 1,
        limit: data.length,
        totalData: data.length,
        totalPage: 1,
      },
    };
  }

  if (Array.isArray(data?.rows)) {
    return {
      rows: data.rows,
      pagination: data.pagination || {
        page: 1,
        limit: data.rows.length,
        totalData: data.rows.length,
        totalPage: 1,
      },
    };
  }

  return {
    rows: [],
    pagination: {
      page: 1,
      limit: PAGE_LIMIT,
      totalData: 0,
      totalPage: 1,
    },
  };
}

function getBoxShipmentsFromResponse(payload) {
  const data = payload?.data ?? payload;

  if (Array.isArray(data?.box_shipments)) return data.box_shipments;
  if (Array.isArray(data?.boxShipments)) return data.boxShipments;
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
    boxShipmentId: entry?.id,
    added_at: entry?.added_at,
    removed_at: entry?.removed_at,
    addedBy: entry?.addedBy,
  };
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
        placeholder="Cari kode trip, box, driver, atau catatan..."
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

function StatusFilter({ activeStatus, onChange }) {
  return (
    <div className="d-flex gap-2 overflow-auto pb-1">
      {STATUS_FILTERS.map((status) => {
        const isActive = activeStatus === status.key;

        return (
          <button
            key={status.key}
            type="button"
            onClick={() => onChange(status.key)}
            className="btn body-font fw-semibold flex-shrink-0"
            style={{
              backgroundColor: isActive ? "var(--airmail-mid)" : "#fff",
              color: isActive ? "var(--airmail-white)" : "var(--airmail-ink)",
              border: "1px solid #c3c6d6",
              borderRadius: 999,
              padding: "0.45rem 0.85rem",
              fontSize: "0.78rem",
            }}
          >
            {status.label}
          </button>
        );
      })}
    </div>
  );
}

function StatTile({ icon: Icon, label, value, description }) {
  return (
    <SoftCard>
      <div className="d-flex align-items-start justify-content-between gap-3">
        <div>
          <div className="body-font mb-1" style={{ color: "var(--airmail-ink)", opacity: 0.62, fontSize: "0.78rem" }}>
            {label}
          </div>

          <div className="header-font fw-bold mb-1" style={{ color: "var(--airmail-ink)", fontSize: "1.35rem" }}>
            {value || 0}
          </div>

          <div className="body-font" style={{ color: "var(--airmail-ink)", opacity: 0.55, fontSize: "0.75rem" }}>
            {description}
          </div>
        </div>

        <div
          className="d-flex align-items-center justify-content-center flex-shrink-0"
          style={{
            width: 40,
            height: 40,
            borderRadius: 8,
            backgroundColor: "var(--airmail-pale)",
            color: "var(--airmail-ink)",
          }}
        >
          <Icon size={19} />
        </div>
      </div>
    </SoftCard>
  );
}

function ModalShell({ children, maxWidth = 760, onClose }) {
  return (
    <div
      className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-end align-items-md-center justify-content-center"
      style={{ backgroundColor: "rgba(26,43,76,0.28)", zIndex: 1080, padding: "1rem" }}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose?.();
      }}
    >
      <div
        className="bg-white w-100"
        style={{
          maxWidth,
          borderRadius: 10,
          border: "1px solid #c3c6d6",
          overflow: "hidden",
          maxHeight: "92vh",
        }}
      >
        <div className="airmail-stripe" style={{ height: 6 }} />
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

// Aksen visual per status: border kiri + tint background tipis supaya
// PIC bisa langsung bedain kondisi trip tanpa harus baca label satu-satu.
const STATUS_CARD_STYLES = {
  pending: {
    accent: "#c9922b",
    tint: "rgba(201, 146, 43, 0.05)",
  },
  transit: {
    accent: "var(--airmail-mid)",
    tint: "#FFFFFF",
  },
  done: {
    accent: "#2f9e58",
    tint: "rgba(47, 158, 88, 0.05)",
  },
  urgent: {
    accent: "#c8482a",
    tint: "rgba(200, 72, 42, 0.05)",
  },
};

function TripCard({ trip, onDetail, onShowShipments, shipmentCounts }) {
  const statusMeta = getStatusMeta(trip?.status);
  const StatusIcon = statusMeta.icon;
  const box = trip?.box;
  const fromLocation = trip?.fromLocation;
  const toLocation = trip?.toLocation;
  const shipmentCount = resolveTripShipmentCount(trip, shipmentCounts);

  const cardStyle = STATUS_CARD_STYLES[statusMeta.variant] || STATUS_CARD_STYLES.pending;

  // Trip yang sudah selesai/batal tidak butuh aksi lagi — tombol dibikin
  // pasif (bukan disabled total, tetap bisa lihat detail/shipment untuk
  // riwayat, tapi tidak ditonjolkan sebagai CTA aktif).
  const isFinal = ["done", "urgent"].includes(statusMeta.variant);

  return (
    <div
      className="tracking-row w-100 text-start"
      style={{
        backgroundColor: cardStyle.tint,
        borderRadius: 8,
        padding: "1rem",
        border: "1px solid #c3c6d6",
        borderLeft: `4px solid ${cardStyle.accent}`,
      }}
    >
      <div className="d-flex align-items-start justify-content-between gap-3 mb-3">
        <div style={{ minWidth: 0 }}>
          <h3
            className="header-font fw-bold mb-1 text-truncate"
            style={{ color: "var(--airmail-ink)", fontSize: "1rem" }}
          >
            {safeText(box?.code, "Box belum tersedia")}
          </h3>

          <div
            className="body-font d-flex align-items-center gap-2 flex-wrap"
            style={{ color: "var(--airmail-ink)", opacity: 0.62, fontSize: "0.78rem" }}
          >
            <UserRound size={14} />
            {safeText(trip?.driver?.name, "Driver belum tersedia")}
          </div>
        </div>

        <span
          className="d-inline-flex align-items-center gap-1 status-stamp"
          style={{
            backgroundColor: cardStyle.accent,
            color: "#fff",
            borderRadius: 999,
            padding: "0.3rem 0.65rem",
            fontSize: "0.74rem",
            fontWeight: 600,
            flexShrink: 0,
          }}
        >
          <StatusIcon size={12} />
          {statusMeta.label}
        </span>
      </div>

      <div
        className="d-flex align-items-center gap-2 mb-3 body-font"
        style={{ color: "var(--airmail-ink)", fontSize: "0.82rem", minWidth: 0 }}
      >
        <MapPin size={15} style={{ opacity: 0.65, flexShrink: 0 }} />
        <span className="text-truncate">{safeText(fromLocation?.name)}</span>
        <ArrowRight size={14} style={{ opacity: 0.5, flexShrink: 0 }} />
        <span className="text-truncate">{safeText(toLocation?.name)}</span>
      </div>

      <div className="row g-2 mb-3">
        <div className="col-6 col-md-6">
          <div
            style={{
              border: "1px solid #c3c6d6",
              borderRadius: 8,
              padding: "0.7rem",
              backgroundColor: "#fff",
            }}
          >
            <div className="tracking-code mb-1">SHIPMENT</div>
            <div className="body-font fw-bold" style={{ color: "var(--airmail-ink)", fontSize: "0.9rem" }}>
              {shipmentCount}
            </div>
          </div>
        </div>

        <div className="col-12 col-md-6">
          <div
            className="d-flex align-items-center justify-content-between gap-2"
            style={{
              border: "1px solid #c3c6d6",
              borderRadius: 8,
              padding: "0.7rem",
              backgroundColor: "#fff",
              height: "100%",
            }}
          >
            <div style={{ minWidth: 0 }}>
              <div className="tracking-code mb-1">UPDATE</div>
              <div
                className="body-font fw-semibold text-truncate"
                style={{ color: "var(--airmail-ink)", fontSize: "0.8rem" }}
              >
                {formatDate(trip?.arrived_at || trip?.departed_at || trip?.created_at)}
              </div>
            </div>

            <StatusIcon size={17} color={cardStyle.accent} style={{ opacity: 0.85 }} />
          </div>
        </div>
      </div>

      <div className="d-flex flex-column flex-md-row gap-2">
        <button
          type="button"
          onClick={onDetail}
          className="btn d-flex align-items-center justify-content-center gap-2 fw-semibold"
          style={{
            border: "1px solid #c3c6d6",
            color: "var(--airmail-ink)",
            backgroundColor: "#fff",
            borderRadius: 6,
            minHeight: 42,
            padding: "0 0.85rem",
            fontSize: "0.82rem",
            flex: 1,
          }}
        >
          <Truck size={15} />
          Detail Box Masuk
        </button>

        <button
          type="button"
          onClick={onShowShipments}
          disabled={!box?.id}
          className="btn d-flex align-items-center justify-content-center gap-2 fw-semibold"
          style={{
            backgroundColor: isFinal ? "#fff" : cardStyle.accent,
            color: isFinal ? "var(--airmail-ink)" : "#fff",
            border: isFinal ? "1px solid #c3c6d6" : "none",
            borderRadius: 6,
            minHeight: 42,
            padding: "0 0.85rem",
            fontSize: "0.82rem",
            opacity: box?.id ? 1 : 0.55,
            flex: 1,
          }}
        >
          <ListChecks size={15} />
          Lihat Shipment
        </button>
      </div>
    </div>
  );
}

function ShipmentListModal({ trip, box, shipments, isLoading, errorMessage, onClose, onRetry }) {
  const statusMeta = getStatusMeta(trip?.status);

  return (
    <ModalShell maxWidth={820} onClose={onClose}>
      <div className="p-3 p-md-4" style={{ overflowY: "auto", maxHeight: "calc(92vh - 6px)" }}>
        <ModalHeader
          icon={ListChecks}
          title="Daftar Shipment Incoming"
          description={box?.code || trip?.code || "Shipment dalam box incoming."}
          onClose={onClose}
        />

        <div className="row g-2 mb-3">
          <div className="col-12 col-md-4">
            <InfoRow label="TRIP" value={trip?.code} />
          </div>
          <div className="col-12 col-md-4">
            <InfoRow label="BOX" value={box?.code} />
          </div>
          <div className="col-12 col-md-4">
            <InfoRow label="STATUS TRIP" value={statusMeta.label} />
          </div>
        </div>

        {isLoading && (
          <div className="d-flex align-items-center justify-content-center gap-2 py-4">
            <Loader2 size={18} className="spin" />
            <span className="body-font" style={{ color: "var(--airmail-ink)", fontSize: "0.84rem" }}>
              Memuat shipment...
            </span>
          </div>
        )}

        {!isLoading && errorMessage && (
          <div className="tracking-row">
            <div className="d-flex align-items-start gap-2">
              <AlertCircle size={18} color="#c8482a" className="mt-1" />
              <div>
                <div className="body-font fw-semibold mb-1" style={{ color: "#c8482a", fontSize: "0.86rem" }}>
                  Gagal memuat shipment
                </div>
                <p
                  className="body-font mb-3"
                  style={{ color: "var(--airmail-ink)", opacity: 0.65, fontSize: "0.82rem" }}
                >
                  {errorMessage}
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
                    minHeight: 38,
                    padding: "0 0.9rem",
                    fontSize: "0.82rem",
                  }}
                >
                  Coba Lagi
                </button>
              </div>
            </div>
          </div>
        )}

        {!isLoading && !errorMessage && shipments.length === 0 && (
          <div className="text-center py-4">
            <Package size={36} color="var(--airmail-ink)" style={{ opacity: 0.45 }} />
            <h2 className="header-font fw-bold mt-3 mb-1" style={{ color: "var(--airmail-ink)", fontSize: "1rem" }}>
              Belum ada shipment
            </h2>
            <p className="body-font mb-0" style={{ color: "var(--airmail-ink)", opacity: 0.62, fontSize: "0.84rem" }}>
              Box ini belum memiliki shipment aktif atau data shipment belum dikirim oleh backend.
            </p>
          </div>
        )}

        {!isLoading && !errorMessage && shipments.length > 0 && (
          <div className="d-flex flex-column gap-2">
            {shipments.map((entry, index) => {
              const shipment = normalizeBoxShipment(entry);
              const shipmentStatusMeta = getShipmentStatusMeta(shipment.status);

              return (
                <div key={entry.id || shipment.id || index} className="tracking-row">
                  <div className="d-flex align-items-start justify-content-between gap-3">
                    <div style={{ minWidth: 0 }}>
                      <div className="tracking-code mb-1">{safeText(shipment.code, `SHIPMENT-${index + 1}`)}</div>

                      <div
                        className="body-font fw-semibold text-truncate"
                        style={{ color: "var(--airmail-ink)", fontSize: "0.86rem" }}
                      >
                        {safeText(shipment.sender_name)} → {safeText(shipment.recipient_name)}
                      </div>

                      <div
                        className="body-font"
                        style={{ color: "var(--airmail-ink)", opacity: 0.58, fontSize: "0.76rem" }}
                      >
                        Ditambahkan: {formatDate(entry?.added_at || shipment?.added_at)}
                        {" · "}
                        {entry?.addedBy?.name || shipment?.addedBy?.name || "-"}
                      </div>
                    </div>

                    <span className={`status-stamp status-stamp--${shipmentStatusMeta.variant}`}>
                      {shipmentStatusMeta.label}
                    </span>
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

function LoadingState() {
  return (
    <SoftCard>
      <div className="d-flex align-items-center justify-content-center gap-2 py-5">
        <Loader2 size={18} className="spin" color="var(--airmail-ink)" />
        <span className="body-font" style={{ color: "var(--airmail-ink)", opacity: 0.68, fontSize: "0.86rem" }}>
          Memuat incoming trip...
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
          Gagal memuat incoming trip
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

function EmptyState({ isFiltered }) {
  return (
    <SoftCard>
      <div className="text-center py-5">
        <Inbox size={34} color="var(--airmail-ink)" style={{ opacity: 0.45 }} />

        <h2 className="header-font fw-bold mt-3 mb-1" style={{ color: "var(--airmail-ink)", fontSize: "1rem" }}>
          {isFiltered ? "Box masuk tidak di temukan" : "Belum ada box masuk"}
        </h2>

        <p className="body-font mb-0" style={{ color: "var(--airmail-ink)", opacity: 0.62, fontSize: "0.84rem" }}>
          {isFiltered ? "Coba ubah kode pencarian atau filter status." : "Box yang di bawa driver akan muncul di sini."}
        </p>
      </div>
    </SoftCard>
  );
}

export default function PicIncomingBoxPage() {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);

  const locationId = getLocationId(user);
  const locationName = getLocationName(user);

  const [trips, setTrips] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: PAGE_LIMIT,
    totalData: 0,
    totalPage: 1,
  });
  const [page, setPage] = useState(1);
  const [activeStatus, setActiveStatus] = useState("all");
  const [searchInput, setSearchInput] = useState("");
  const [searchKeyword, setSearchKeyword] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isFetching, setIsFetching] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  // Map boxId -> jumlah shipment aktif, diisi dari GET /boxes/:id/shipments
  // karena endpoint list /driver-trips tidak pernah mengirim field count
  // apa pun pada trip atau box-nya.
  const [shipmentCounts, setShipmentCounts] = useState({});

  const [shipmentTrip, setShipmentTrip] = useState(null);
  const [shipmentBox, setShipmentBox] = useState(null);
  const [boxShipments, setBoxShipments] = useState([]);
  const [isShipmentListLoading, setIsShipmentListLoading] = useState(false);
  const [shipmentListError, setShipmentListError] = useState("");

  const queryParams = useMemo(() => {
    return {
      page,
      limit: PAGE_LIMIT,
      ...(locationId ? { to_location_id: locationId } : {}),
      ...(activeStatus !== "all" ? { status: activeStatus } : {}),
      ...(searchKeyword.trim() ? { q: searchKeyword.trim() } : {}),
    };
  }, [activeStatus, locationId, page, searchKeyword]);

  const loadBoxShipments = useCallback(async (box) => {
    if (!box?.id) {
      return [];
    }

    const response = await axiosInstance.get(`/boxes/${box.id}/shipments`, {
      params: {
        active_only: true,
      },
    });

    return getBoxShipmentsFromResponse(response.data);
  }, []);

  // Fetch jumlah shipment aktif untuk tiap box pada daftar trip yang baru
  // di-load. Fire-and-forget: tidak memblokir render daftar trip, angka
  // SHIPMENT di card akan terisi begitu masing-masing request selesai.
  const fetchShipmentCounts = useCallback(
    async (tripList) => {
      const tripsWithBox = (tripList || []).filter((trip) => trip?.box?.id);
      if (!tripsWithBox.length) return;

      const entries = await Promise.all(
        tripsWithBox.map(async (trip) => {
          try {
            const shipments = await loadBoxShipments(trip.box);
            return [trip.box.id, shipments.length];
          } catch {
            return [trip.box.id, getTripShipmentCount(trip)];
          }
        }),
      );

      setShipmentCounts((previous) => ({
        ...previous,
        ...Object.fromEntries(entries),
      }));
    },
    [loadBoxShipments],
  );

  const fetchTrips = useCallback(async () => {
    setErrorMessage("");
    setIsFetching(true);

    try {
      const response = await axiosInstance.get("/driver-trips", { params: queryParams });
      const result = resolveTripsResponse(response.data);

      setTrips(result.rows);
      setPagination({
        page: result.pagination?.page || page,
        limit: result.pagination?.limit || PAGE_LIMIT,
        totalData: result.pagination?.totalData || 0,
        totalPage: result.pagination?.totalPage || 1,
      });
      // Tidak di-await supaya daftar trip langsung tampil, count menyusul.
      fetchShipmentCounts(result.rows);
    } catch (error) {
      setErrorMessage(error?.response?.data?.message || error?.message || "Gagal memuat data.");
      setTrips([]);
    } finally {
      setIsLoading(false);
      setIsFetching(false);
    }
  }, [fetchShipmentCounts, page, queryParams]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchTrips();
  }, [fetchTrips]);

  function handleSearchSubmit() {
    setSearchKeyword(searchInput);
    setPage(1);
  }

  function handleResetFilter() {
    setSearchInput("");
    setSearchKeyword("");
    setActiveStatus("all");
    setPage(1);
  }

  function handleStatusChange(status) {
    setActiveStatus(status);
    setPage(1);
  }

  async function openShipmentList(trip) {
    const box = trip?.box;

    if (!box?.id) {
      setShipmentTrip(trip);
      setShipmentBox(null);
      setBoxShipments([]);
      setShipmentListError("Box belum tersedia pada trip ini.");
      return;
    }

    setShipmentTrip(trip);
    setShipmentBox(box);
    setBoxShipments([]);
    setShipmentListError("");
    setIsShipmentListLoading(true);

    try {
      const shipments = await loadBoxShipments(box);
      setBoxShipments(shipments);
      setShipmentCounts((previous) => ({ ...previous, [box.id]: shipments.length }));
    } catch (error) {
      setShipmentListError(error?.response?.data?.message || error?.message || "Gagal mengambil daftar shipment.");
    } finally {
      setIsShipmentListLoading(false);
    }
  }

  async function retryLoadShipmentList() {
    if (!shipmentBox?.id) return;

    setShipmentListError("");
    setIsShipmentListLoading(true);

    try {
      const shipments = await loadBoxShipments(shipmentBox);
      setBoxShipments(shipments);
      setShipmentCounts((previous) => ({ ...previous, [shipmentBox.id]: shipments.length }));
    } catch (error) {
      setShipmentListError(error?.response?.data?.message || error?.message || "Gagal mengambil daftar shipment.");
    } finally {
      setIsShipmentListLoading(false);
    }
  }

  function closeShipmentList() {
    setShipmentTrip(null);
    setShipmentBox(null);
    setBoxShipments([]);
    setShipmentListError("");
    setIsShipmentListLoading(false);
  }

  const summary = useMemo(() => {
    return {
      total: pagination.totalData || trips.length,
      departed: trips.filter((trip) => trip.status === "departed").length,
      arrived: trips.filter((trip) => trip.status === "arrived").length,
      completed: trips.filter((trip) => trip.status === "completed").length,
    };
  }, [pagination.totalData, trips]);

  const isFiltered = activeStatus !== "all" || Boolean(searchKeyword.trim());

  return (
    <MainLayout navItems={NAV_ITEMS_PIC} greeting={<Greeting />}>
      <div className="min-vh-100 min-vh-md-auto pb-5 pb-md-0">
        <div className="airmail-stripe airmail-stripe--top d-md-none" style={{ height: "10px" }} />

        <div className="px-3 pt-4 pb-2 d-md-none">
          <Greeting />
        </div>

        <div className="px-3 px-md-0">
          <div className="d-flex align-items-start justify-content-between gap-3 mt-3 mt-md-0 mb-4">
            <div>
              <p className="body-font mb-1" style={{ color: "var(--airmail-ink)", opacity: 0.65, fontSize: "0.8rem" }}>
                Box masuk menuju lokasi PIC {isFetching && !isLoading ? "· memperbarui..." : ""}
              </p>

              <h1 className="header-font fw-bold mb-1" style={{ color: "var(--airmail-ink)", fontSize: "1.35rem" }}>
                Incoming Trips / Box
              </h1>

              <div className="d-flex align-items-center gap-2">
                <MapPin size={15} color="var(--airmail-ink)" style={{ opacity: 0.58 }} />
                <span className="body-font" style={{ color: "var(--airmail-ink)", opacity: 0.62, fontSize: "0.8rem" }}>
                  {locationName}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={fetchTrips}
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
              <RefreshCcw size={16} />
              Refresh
            </button>
          </div>

          <div className="row g-3 mb-4">
            <div className="col-6 col-lg-3">
              <StatTile icon={Inbox} label="Total Incoming" value={summary.total} description="Sesuai filter aktif" />
            </div>
            <div className="col-6 col-lg-3">
              <StatTile icon={Truck} label="Menuju Lokasi" value={summary.departed} description="Di halaman ini" />
            </div>
            <div className="col-6 col-lg-3">
              <StatTile
                icon={MapPin}
                label="Sudah Sampai"
                value={summary.arrived}
                description="Perlu discan / bongkar"
              />
            </div>
            <div className="col-6 col-lg-3">
              <StatTile icon={CheckCircle2} label="Selesai" value={summary.completed} description="Trip selesai" />
            </div>
          </div>

          <div className="row g-4">
            <div className="col-12 col-lg-8">
              <SoftCard className="mb-3">
                <div className="row g-2 align-items-center mb-3">
                  <div className="col-12 col-md-8">
                    <SearchBox
                      value={searchInput}
                      onChange={setSearchInput}
                      onSubmit={handleSearchSubmit}
                      isLoading={isFetching}
                    />
                  </div>

                  <div className="col-12 col-md-4">
                    <button
                      type="button"
                      onClick={handleResetFilter}
                      className="btn d-flex align-items-center justify-content-center gap-2 w-100 fw-semibold"
                      style={{
                        border: "1px solid #c3c6d6",
                        color: "var(--airmail-ink)",
                        borderRadius: 6,
                        minHeight: 44,
                        fontSize: "0.84rem",
                      }}
                    >
                      <Filter size={16} />
                      Reset Filter
                    </button>
                  </div>
                </div>

                <StatusFilter activeStatus={activeStatus} onChange={handleStatusChange} />
              </SoftCard>

              {isLoading && <LoadingState />}

              {!isLoading && errorMessage && <ErrorState message={errorMessage} onRetry={fetchTrips} />}

              {!isLoading && !errorMessage && trips.length === 0 && <EmptyState isFiltered={isFiltered} />}

              {!isLoading && !errorMessage && trips.length > 0 && (
                <>
                  <div className="d-flex flex-column gap-2">
                    {trips.map((trip) => (
                      <TripCard
                        key={trip.id}
                        trip={trip}
                        onDetail={() => navigate(`/pic/incoming-box/${trip.id}`)}
                        onShowShipments={() => openShipmentList(trip)}
                        shipmentCounts={shipmentCounts}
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
                        border: "1px solid #c3c6d6",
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
                        border: "1px solid #c3c6d6",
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

            <div className="col-12 col-lg-4">
              <div className="position-sticky" style={{ top: 24 }}>
                <SoftCard>
                  <div className="airmail-stripe mb-3" style={{ height: 6, borderRadius: 999 }} />

                  <SectionTitle
                    icon={Inbox}
                    title="Info Incoming Box"
                    description="Trip yang tampil adalah trip dengan tujuan lokasi PIC Anda."
                  />

                  <div className="d-flex flex-column gap-2">
                    <div className="tracking-row">
                      <div className="tracking-code mb-1">LOKASI TUJUAN</div>
                      <div className="body-font" style={{ color: "var(--airmail-ink)", fontSize: "0.84rem" }}>
                        {locationName}
                      </div>
                    </div>

                    <div className="tracking-row">
                      <div className="tracking-code mb-1">AKSI SELANJUTNYA</div>
                      <div className="body-font" style={{ color: "var(--airmail-ink)", fontSize: "0.84rem" }}>
                        Buka detail trip, tandai sampai lokasi, lalu scan box untuk mengeluarkan shipment. Daftar
                        shipment bisa dilihat langsung dari tombol pada kartu trip.
                      </div>
                    </div>
                  </div>
                </SoftCard>

                <SoftCard className="mt-3" style={{ backgroundColor: "rgba(234, 241, 251, 0.45)" }}>
                  <div className="d-flex align-items-center gap-2 mb-2">
                    <CalendarDays size={16} color="var(--airmail-ink)" />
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
                    Kalau data belum muncul, pastikan akun PIC punya lokasi default dan backend sudah membuka akses
                    endpoint daftar trip dan isi box untuk role PIC.
                  </p>
                </SoftCard>
              </div>
            </div>
          </div>
        </div>
      </div>

      {shipmentTrip && (
        <ShipmentListModal
          trip={shipmentTrip}
          box={shipmentBox}
          shipments={boxShipments}
          isLoading={isShipmentListLoading}
          errorMessage={shipmentListError}
          onClose={closeShipmentList}
          onRetry={retryLoadShipmentList}
        />
      )}
    </MainLayout>
  );
}
