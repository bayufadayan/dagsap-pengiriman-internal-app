import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Loader2,
  LockKeyhole,
  MapPin,
  Package,
  PackageSearch,
  RotateCcw,
  Search,
  SearchX,
  Send,
  ShieldCheck,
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
      label: "Masuk Box",
      variant: "transit",
      icon: Package,
      description: "Shipment sudah masuk ke dalam box.",
    },
    ready_for_pickup: {
      label: "Siap Pickup",
      variant: "transit",
      icon: PackageSearch,
      description: "Shipment sudah siap dijemput driver.",
    },
    picked_up: {
      label: "Dipickup",
      variant: "transit",
      icon: Truck,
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
      description: "Shipment sudah diterima penerima.",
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
      description: "Shipment sudah selesai.",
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
      description: "Status shipment belum dikenali.",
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

function getLocationCode(value) {
  if (!value || typeof value === "string") return "";
  return value.code || "";
}

function getShipmentRows(response) {
  if (Array.isArray(response?.data?.data?.rows)) return response.data.data.rows;
  if (Array.isArray(response?.data?.rows)) return response.data.rows;
  if (Array.isArray(response?.data?.data)) return response.data.data;
  if (Array.isArray(response?.data)) return response.data;
  return [];
}

function resolveShipmentDetail(response) {
  if (response?.data?.data?.id) return response.data.data;
  if (response?.data?.id) return response.data;
  return response?.data?.data || null;
}

function getPhoneLastFour(phone) {
  const digits = String(phone || "").replace(/\D/g, "");
  if (digits.length < 4) return "";
  return digits.slice(-4);
}

function getAllowedPhoneLastFour(shipment) {
  return [shipment?.sender_phone, shipment?.recipient_phone].map(getPhoneLastFour).filter(Boolean);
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

function InfoRow({ label, value, icon: Icon }) {
  return (
    <div className="tracking-row d-flex align-items-start gap-2">
      {Icon && (
        <Icon
          size={15}
          color="var(--airmail-ink)"
          style={{ opacity: 0.62, flexShrink: 0, marginTop: 2 }}
        />
      )}
      <div style={{ minWidth: 0 }}>
        <div className="tracking-code mb-1">{label}</div>
        <div
          className="body-font text-truncate"
          style={{ color: "var(--airmail-ink)", fontSize: "0.84rem" }}
        >
          {safeText(value)}
        </div>
      </div>
    </div>
  );
}

function SearchPanel({ code, setCode, onSearch, isLoading }) {
  return (
    <SoftCard>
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
    </SoftCard>
  );
}

function InitialState() {
  return (
    <SoftCard className="mt-3">
      <div className="text-center py-4">
        <PackageSearch size={46} color="var(--airmail-ink)" style={{ opacity: 0.38 }} />

        <h3
          className="header-font fw-bold mt-3 mb-2"
          style={{ color: "var(--airmail-ink)", fontSize: "1rem" }}
        >
          Belum Ada Pencarian
        </h3>

        <p
          className="body-font mb-0"
          style={{ color: "var(--airmail-ink)", opacity: 0.6, fontSize: "0.82rem" }}
        >
          Kode shipment biasanya diawali dengan SHP dan bisa dilihat di label atau detail kiriman.
        </p>
      </div>
    </SoftCard>
  );
}

function NotFoundState({ code }) {
  return (
    <SoftCard className="mt-3">
      <div className="text-center py-4">
        <SearchX size={46} color="var(--airmail-ink)" style={{ opacity: 0.38 }} />

        <h3
          className="header-font fw-bold mt-3 mb-2"
          style={{ color: "var(--airmail-ink)", fontSize: "1rem" }}
        >
          Shipment Tidak Ditemukan
        </h3>

        <p
          className="body-font mb-0"
          style={{ color: "var(--airmail-ink)", opacity: 0.6, fontSize: "0.82rem" }}
        >
          Tidak ada shipment dengan kode {code ? `“${code}”` : "tersebut"} pada daftar kiriman Anda.
        </p>
      </div>
    </SoftCard>
  );
}

function ErrorState({ message }) {
  return (
    <SoftCard className="mt-3">
      <div className="text-center py-4">
        <XCircle size={42} color="#c8482a" style={{ opacity: 0.85 }} />

        <h3
          className="header-font fw-bold mt-3 mb-2"
          style={{ color: "var(--airmail-ink)", fontSize: "1rem" }}
        >
          Pencarian Gagal
        </h3>

        <p
          className="body-font mb-0"
          style={{ color: "var(--airmail-ink)", opacity: 0.62, fontSize: "0.82rem" }}
        >
          {message || "Silakan coba lagi beberapa saat lagi."}
        </p>
      </div>
    </SoftCard>
  );
}

function ResultCard({ shipment, onOpenVerify }) {
  const statusMeta = getStatusMeta(shipment?.status);
  const StatusIcon = statusMeta.icon;

  return (
    <SoftCard className="mt-3">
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

        <span className={`status-stamp status-stamp--${statusMeta.variant} flex-shrink-0`}>
          {statusMeta.label}
        </span>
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
        <p
          className="body-font mb-0"
          style={{ color: "var(--airmail-ink)", opacity: 0.68, fontSize: "0.8rem" }}
        >
          {statusMeta.description} Untuk membuka tracking lengkap, lakukan verifikasi singkat
          terlebih dahulu.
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
    </SoftCard>
  );
}

function VerifyPhoneModal({ shipment, value, setValue, onClose, onConfirm }) {
  const allowedPhoneDigits = getAllowedPhoneLastFour(shipment);
  const hasPhoneData = allowedPhoneDigits.length > 0;

  return (
    <div
      className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-end align-items-md-center justify-content-center"
      style={{ backgroundColor: "rgba(26,43,76,0.28)", zIndex: 1050, padding: "1rem" }}
    >
      <div
        className="bg-white w-100"
        style={{
          maxWidth: 460,
          borderRadius: 10,
          border: "1px solid var(--airmail-pale)",
          overflow: "hidden",
        }}
      >
        <div className="airmail-stripe" style={{ height: 6 }} />

        <div className="p-3 p-md-4">
          <div className="d-flex align-items-start justify-content-between gap-3 mb-3">
            <SectionTitle
              icon={LockKeyhole}
              title="Verifikasi Pencarian"
              description="Masukkan 4 digit terakhir nomor telepon pengirim atau penerima."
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
              style={{ color: "var(--airmail-ink)", fontSize: "0.86rem" }}
            >
              {safeText(shipment?.code)}
            </div>
          </div>

          {!hasPhoneData && (
            <div
              className="body-font mb-3"
              style={{
                color: "var(--airmail-ink)",
                backgroundColor: "rgba(234, 241, 251, 0.55)",
                border: "1px solid var(--airmail-pale)",
                borderRadius: 8,
                padding: "0.75rem 0.9rem",
                fontSize: "0.8rem",
              }}
            >
              Nomor telepon belum tersimpan di data shipment. Untuk demo sementara, masukkan 0000.
            </div>
          )}

          <label
            className="body-font fw-semibold mb-1"
            style={{ color: "var(--airmail-ink)", fontSize: "0.78rem" }}
          >
            4 Digit Nomor Telepon
          </label>

          <input
            type="text"
            inputMode="numeric"
            maxLength={4}
            value={value}
            onChange={(event) => setValue(event.target.value.replace(/\D/g, "").slice(0, 4))}
            onKeyDown={(event) => {
              if (event.key === "Enter" && value.length === 4) onConfirm();
            }}
            placeholder="••••"
            className="form-control body-font text-center fw-bold"
            style={{
              minHeight: 50,
              borderRadius: 6,
              borderColor: "var(--airmail-pale)",
              color: "var(--airmail-ink)",
              fontSize: "1.15rem",
              letterSpacing: "0.35rem",
              boxShadow: "none",
            }}
            autoFocus
          />

          <div className="d-flex flex-column flex-md-row gap-2 mt-4">
            <button
              type="button"
              onClick={onClose}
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
              onClick={onConfirm}
              disabled={value.length !== 4}
              className="btn fw-semibold w-100"
              style={{
                backgroundColor: "var(--airmail-mid)",
                color: "var(--airmail-white)",
                borderRadius: 6,
                border: "none",
                minHeight: 46,
                opacity: value.length !== 4 ? 0.6 : 1,
              }}
            >
              OK
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function WrongPhoneModal({ onRetry, onCancel }) {
  return (
    <div
      className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-end align-items-md-center justify-content-center"
      style={{ backgroundColor: "rgba(26,43,76,0.28)", zIndex: 1060, padding: "1rem" }}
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
            <XCircle size={25} />
          </div>

          <h2
            className="header-font fw-bold mb-2"
            style={{ color: "var(--airmail-ink)", fontSize: "1.05rem" }}
          >
            Nomor Telepon Salah
          </h2>

          <p
            className="body-font mb-4"
            style={{ color: "var(--airmail-ink)", opacity: 0.62, fontSize: "0.84rem" }}
          >
            4 digit yang Anda masukkan tidak cocok dengan data shipment ini.
          </p>

          <div className="d-flex flex-column flex-md-row gap-2">
            <button
              type="button"
              onClick={onCancel}
              className="btn fw-semibold w-100"
              style={{
                border: "1px solid var(--airmail-pale)",
                color: "var(--airmail-ink)",
                borderRadius: 6,
                minHeight: 46,
              }}
            >
              Batalkan
            </button>

            <button
              type="button"
              onClick={onRetry}
              className="btn fw-semibold w-100"
              style={{
                backgroundColor: "var(--airmail-mid)",
                color: "var(--airmail-white)",
                borderRadius: 6,
                border: "none",
                minHeight: 46,
              }}
            >
              Ulangi
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function TrackingShipmentPage() {
  const navigate = useNavigate();

  const [trackingCode, setTrackingCode] = useState("");
  const [searchState, setSearchState] = useState("initial");
  const [foundShipment, setFoundShipment] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [isVerifyOpen, setIsVerifyOpen] = useState(false);
  const [isWrongPhoneOpen, setIsWrongPhoneOpen] = useState(false);
  const [phoneDigits, setPhoneDigits] = useState("");

  async function findShipmentByCode(code) {
    const query = code.trim().toUpperCase();

    const requests = [
      axiosInstance.get("/shipments/my", {
        params: { page: 1, limit: 10, q: query },
      }),
      axiosInstance.get("/shipments/incoming/my", {
        params: { page: 1, limit: 10, q: query },
      }),
    ];

    const results = await Promise.allSettled(requests);
    const rows = results.flatMap((result) => {
      if (result.status !== "fulfilled") return [];
      return getShipmentRows(result.value);
    });

    const exactMatch = rows.find((item) => String(item?.code || "").toUpperCase() === query);
    if (!exactMatch?.id) return null;

    const detailResponse = await axiosInstance.get(`/shipments/${exactMatch.id}/detail`);
    return resolveShipmentDetail(detailResponse);
  }

  async function handleSearch() {
    const cleanCode = trackingCode.trim().toUpperCase();
    if (!cleanCode) return;

    setIsSearching(true);
    setSearchState("loading");
    setFoundShipment(null);
    setErrorMessage("");
    setPhoneDigits("");
    setIsVerifyOpen(false);
    setIsWrongPhoneOpen(false);

    try {
      const shipment = await findShipmentByCode(cleanCode);

      if (!shipment) {
        setSearchState("not-found");
        return;
      }

      setFoundShipment(shipment);
      setSearchState("found");
      setIsVerifyOpen(true);
    } catch (error) {
      setSearchState("error");
      setErrorMessage(
        error?.response?.data?.message || "Gagal mencari shipment. Silakan coba lagi.",
      );
    } finally {
      setIsSearching(false);
    }
  }

  function handleConfirmPhone() {
    const allowedPhoneDigits = getAllowedPhoneLastFour(foundShipment);
    const isDemoFallbackAllowed = allowedPhoneDigits.length === 0 && phoneDigits === "0000";
    const isMatch = allowedPhoneDigits.includes(phoneDigits) || isDemoFallbackAllowed;

    if (!isMatch) {
      setIsVerifyOpen(false);
      setIsWrongPhoneOpen(true);
      return;
    }

    setIsVerifyOpen(false);
    navigate(`/user/tracking/${foundShipment.id}`);
  }

  function handleRetryPhone() {
    setPhoneDigits("");
    setIsWrongPhoneOpen(false);
    setIsVerifyOpen(true);
  }

  return (
    <MainLayout navItems={NAV_ITEMS_USER} greeting={<Greeting />}>
      <div className="min-vh-100 min-vh-md-auto pb-5 pb-md-0">
        <div className="airmail-stripe airmail-stripe--top d-md-none" style={{ height: "10px" }} />

        <div className="px-3 pt-4 pb-2 d-md-none">
          <Greeting />
        </div>

        <div className="px-3 px-md-0">
          <div className="mt-3 mt-md-0 mb-4">
            <p
              className="body-font mb-1"
              style={{ color: "var(--airmail-ink)", opacity: 0.65, fontSize: "0.8rem" }}
            >
              Lacak status pengiriman
            </p>

            <h1
              className="header-font fw-bold mb-0"
              style={{ color: "var(--airmail-ink)", fontSize: "1.35rem" }}
            >
              Tracking Shipment
            </h1>
          </div>

          <div className="mx-auto" style={{ maxWidth: 1120 }}>
            <div className="row g-4">
              <div className="col-12 col-lg-8">
                <SearchPanel
                  code={trackingCode}
                  setCode={setTrackingCode}
                  onSearch={handleSearch}
                  isLoading={isSearching}
                />

                {searchState === "initial" && <InitialState />}
                {searchState === "loading" && (
                  <SoftCard className="mt-3">
                    <div className="d-flex align-items-center justify-content-center gap-2 py-4">
                      <Loader2 size={18} className="spin" color="var(--airmail-ink)" />
                      <span
                        className="body-font"
                        style={{ color: "var(--airmail-ink)", opacity: 0.68, fontSize: "0.86rem" }}
                      >
                        Mencari shipment...
                      </span>
                    </div>
                  </SoftCard>
                )}
                {searchState === "not-found" && <NotFoundState code={trackingCode.trim()} />}
                {searchState === "error" && <ErrorState message={errorMessage} />}
                {searchState === "found" && foundShipment && (
                  <ResultCard
                    shipment={foundShipment}
                    onOpenVerify={() => {
                      setPhoneDigits("");
                      setIsVerifyOpen(true);
                    }}
                  />
                )}
              </div>

                {/* di hide dulu */}
              <div className="col-12 col-lg-4 d-none">
                <div className="position-sticky" style={{ top: 24 }}>
                  <SoftCard style={{ backgroundColor: "rgba(234, 241, 251, 0.45)" }}>
                    <div className="airmail-stripe mb-3" style={{ height: 6, borderRadius: 999 }} />

                    <SectionTitle
                      icon={ShieldCheck}
                      title="Verifikasi Aman"
                      description="Detail tracking hanya dibuka setelah kode shipment dan 4 digit nomor telepon cocok."
                    />

                    <div className="d-flex flex-column gap-2">
                      <InfoRow label="LANGKAH 1" value="Masukkan kode shipment" icon={Search} />
                      <InfoRow
                        label="LANGKAH 2"
                        value="Cek ringkasan shipment"
                        icon={PackageSearch}
                      />
                      <InfoRow
                        label="LANGKAH 3"
                        value="Verifikasi 4 digit nomor telepon"
                        icon={LockKeyhole}
                      />
                    </div>
                  </SoftCard>
                </div>
              </div>
            </div>
          </div>
        </div>

        {isVerifyOpen && foundShipment && (
          <VerifyPhoneModal
            shipment={foundShipment}
            value={phoneDigits}
            setValue={setPhoneDigits}
            onClose={() => setIsVerifyOpen(false)}
            onConfirm={handleConfirmPhone}
          />
        )}

        {isWrongPhoneOpen && (
          <WrongPhoneModal
            onRetry={handleRetryPhone}
            onCancel={() => {
              setIsWrongPhoneOpen(false);
              setPhoneDigits("");
            }}
          />
        )}
      </div>
    </MainLayout>
  );
}
