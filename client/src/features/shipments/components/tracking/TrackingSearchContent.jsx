import {
  ArrowRight,
  CalendarDays,
  Loader2,
  MapPin,
  PackageSearch,
  Search,
  SearchX,
  ShieldCheck,
  UserRound,
  XCircle,
} from "lucide-react";

import SectionTitle from "@/components/shared/SectionTitle";
import { formatDate, safeText } from "@/utils/formatters";

import { getStatusMeta as getShipmentStatusMeta } from "../../utils/shipmentMeta";

const getTrackingSearchStatusMeta = (status) =>
  getShipmentStatusMeta(status, "tracking-search");

function getLocationName(value) {
  if (!value) return "-";
  if (typeof value === "string") return value;
  return value.name || value.code || "-";
}

function getLocationCode(value) {
  if (!value || typeof value === "string") return "";
  return value.code || "";
}

export function TrackingSoftCard({ children, className = "", style }) {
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

export function InfoRow({ label, value, icon: Icon }) {
  return (
    <div className="tracking-row d-flex align-items-start gap-2">
      {Icon && <Icon size={15} color="var(--airmail-ink)" style={{ opacity: 0.62, flexShrink: 0, marginTop: 2 }} />}
      <div style={{ minWidth: 0 }}>
        <div className="tracking-code mb-1">{label}</div>
        <div className="body-font text-truncate" style={{ color: "var(--airmail-ink)", fontSize: "0.84rem" }}>
          {safeText(value)}
        </div>
      </div>
    </div>
  );
}

export function TrackingSearchPanel({ code, setCode, onSearch, isLoading }) {
  return (
    <TrackingSoftCard>
      <SectionTitle
        icon={PackageSearch}
        title="Cari Shipment"
        description="Masukkan kode shipment, lalu verifikasi 4 digit nomor telepon untuk membuka detail tracking."
      />

      <form
        onSubmit={(event) => {
          event.preventDefault();
          onSearch();
        }}
      >
        <div className="row g-2 align-items-center">
          <div className="col-12 col-md">
            <div
              className="d-flex align-items-center gap-2"
              style={{
                border: "1px solid var(--airmail-pale)",
                borderRadius: 6,
                minHeight: 46,
                padding: "0 0.75rem",
                backgroundColor: "#fff",
              }}
            >
              <Search size={16} color="var(--airmail-ink)" style={{ opacity: 0.55 }} />

              <input
                type="text"
                value={code}
                onChange={(event) => setCode(event.target.value.toUpperCase())}
                placeholder="Contoh: SHP-20260625-001"
                className="border-0 body-font flex-grow-1"
                style={{
                  outline: "none",
                  boxShadow: "none",
                  color: "var(--airmail-ink)",
                  fontSize: "0.86rem",
                  minWidth: 0,
                }}
              />
            </div>
          </div>

          <div className="col-12 col-md-auto">
            <button
              type="submit"
              disabled={isLoading || !code.trim()}
              className="btn w-100 d-flex align-items-center justify-content-center gap-2 fw-semibold"
              style={{
                backgroundColor: "var(--airmail-mid)",
                color: "var(--airmail-white)",
                border: "none",
                borderRadius: 6,
                minHeight: 46,
                minWidth: 148,
                opacity: isLoading || !code.trim() ? 0.65 : 1,
              }}
            >
              {isLoading ? <Loader2 size={16} className="spin" /> : <Search size={16} />}
              {isLoading ? "Mencari..." : "Cari Shipment"}
            </button>
          </div>
        </div>
      </form>
    </TrackingSoftCard>
  );
}

export function TrackingInitialState() {
  return (
    <TrackingSoftCard className="mt-3">
      <div className="text-center py-4">
        <PackageSearch size={46} color="var(--airmail-ink)" style={{ opacity: 0.38 }} />

        <h3 className="header-font fw-bold mt-3 mb-2" style={{ color: "var(--airmail-ink)", fontSize: "1rem" }}>
          Belum Ada Pencarian
        </h3>

        <p className="body-font mb-0" style={{ color: "var(--airmail-ink)", opacity: 0.6, fontSize: "0.82rem" }}>
          Kode shipment biasanya diawali dengan SHP dan bisa dilihat di label atau detail kiriman.
        </p>
      </div>
    </TrackingSoftCard>
  );
}

export function TrackingNotFoundState({ code }) {
  return (
    <TrackingSoftCard className="mt-3">
      <div className="text-center py-4">
        <SearchX size={46} color="var(--airmail-ink)" style={{ opacity: 0.38 }} />

        <h3 className="header-font fw-bold mt-3 mb-2" style={{ color: "var(--airmail-ink)", fontSize: "1rem" }}>
          Shipment Tidak Ditemukan
        </h3>

        <p className="body-font mb-0" style={{ color: "var(--airmail-ink)", opacity: 0.6, fontSize: "0.82rem" }}>
          Tidak ada shipment dengan kode {code ? `“${code}”` : "tersebut"} pada daftar kiriman Anda.
        </p>
      </div>
    </TrackingSoftCard>
  );
}

export function TrackingErrorState({ message }) {
  return (
    <TrackingSoftCard className="mt-3">
      <div className="text-center py-4">
        <XCircle size={42} color="#c8482a" style={{ opacity: 0.85 }} />

        <h3 className="header-font fw-bold mt-3 mb-2" style={{ color: "var(--airmail-ink)", fontSize: "1rem" }}>
          Pencarian Gagal
        </h3>

        <p className="body-font mb-0" style={{ color: "var(--airmail-ink)", opacity: 0.62, fontSize: "0.82rem" }}>
          {message || "Silakan coba lagi beberapa saat lagi."}
        </p>
      </div>
    </TrackingSoftCard>
  );
}

export function TrackingResultCard({ shipment, onOpenVerify }) {
  const statusMeta = getTrackingSearchStatusMeta(shipment?.status);
  const StatusIcon = statusMeta.icon;

  return (
    <TrackingSoftCard className="mt-3">
      <div className="d-flex align-items-start justify-content-between gap-3 mb-3">
        <div style={{ minWidth: 0 }}>
          <div className="tracking-code mb-1">KODE SHIPMENT</div>

          <h2
            className="header-font fw-bold mb-0 text-truncate"
            style={{ color: "var(--airmail-ink)", fontSize: "1.08rem" }}
          >
            {safeText(shipment?.code)}
          </h2>
        </div>

        <span className={`status-stamp status-stamp--${statusMeta.variant} flex-shrink-0`}>{statusMeta.label}</span>
      </div>

      <div
        className="mb-3"
        style={{
          border: "1px solid var(--airmail-pale)",
          borderRadius: 8,
          padding: "1rem",
          backgroundColor: "rgba(234, 241, 251, 0.35)",
        }}
      >
        <div className="row g-3 align-items-center">
          <div className="col-12 col-md-5">
            <div className="tracking-code mb-1">ASAL</div>
            <div
              className="body-font fw-semibold text-truncate"
              style={{ color: "var(--airmail-ink)", fontSize: "0.9rem" }}
            >
              {getLocationName(shipment?.originLocation || shipment?.origin_location)}
            </div>
            {getLocationCode(shipment?.originLocation || shipment?.origin_location) && (
              <div className="tracking-code mt-1">
                {getLocationCode(shipment?.originLocation || shipment?.origin_location)}
              </div>
            )}
          </div>

          <div className="col-12 col-md-2 d-flex justify-content-md-center">
            <ArrowRight size={18} color="var(--airmail-ink)" style={{ opacity: 0.45 }} />
          </div>

          <div className="col-12 col-md-5">
            <div className="tracking-code mb-1">TUJUAN</div>
            <div
              className="body-font fw-semibold text-truncate"
              style={{ color: "var(--airmail-ink)", fontSize: "0.9rem" }}
            >
              {getLocationName(shipment?.destinationLocation || shipment?.destination_location)}
            </div>
            {getLocationCode(shipment?.destinationLocation || shipment?.destination_location) && (
              <div className="tracking-code mt-1">
                {getLocationCode(shipment?.destinationLocation || shipment?.destination_location)}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="row g-2">
        <div className="col-12 col-md-6">
          <InfoRow icon={UserRound} label="PENGIRIM" value={shipment?.sender_name} />
        </div>
        <div className="col-12 col-md-6">
          <InfoRow icon={UserRound} label="PENERIMA" value={shipment?.recipient_name} />
        </div>
        <div className="col-12 col-md-6">
          <InfoRow
            icon={MapPin}
            label="POSISI SAAT INI"
            value={getLocationName(shipment?.currentLocation || shipment?.current_location)}
          />
        </div>
        <div className="col-12 col-md-6">
          <InfoRow icon={CalendarDays} label="DIBUAT" value={formatDate(shipment?.created_at)} />
        </div>
      </div>

      <div
        className="d-flex align-items-start gap-2 mt-3 p-3"
        style={{
          border: "1px solid var(--airmail-pale)",
          borderRadius: 8,
          backgroundColor: "#fff",
        }}
      >
        <StatusIcon size={17} color="var(--airmail-ink)" style={{ opacity: 0.68, marginTop: 1 }} />
        <p className="body-font mb-0" style={{ color: "var(--airmail-ink)", opacity: 0.68, fontSize: "0.8rem" }}>
          {statusMeta.description} Untuk membuka tracking lengkap, lakukan verifikasi singkat terlebih dahulu.
        </p>
      </div>

      <button
        type="button"
        onClick={onOpenVerify}
        className="btn d-flex align-items-center justify-content-center gap-2 w-100 fw-semibold mt-3"
        style={{
          backgroundColor: "var(--airmail-mid)",
          color: "var(--airmail-white)",
          borderRadius: 6,
          border: "none",
          minHeight: 46,
          fontSize: "0.86rem",
        }}
      >
        <ShieldCheck size={16} />
        Verifikasi & Lihat Tracking
      </button>
    </TrackingSoftCard>
  );
}
