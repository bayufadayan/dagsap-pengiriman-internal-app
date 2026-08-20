import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Html5Qrcode } from "html5-qrcode";
import {
  AlertTriangle,
  ArrowRight,
  Camera,
  CheckCircle2,
  Clock3,
  ImagePlus,
  MapPin,
  Package,
  PackageCheck,
  QrCode,
  RefreshCcw,
  Route,
  ScanLine,
  Search,
  Truck,
  UploadCloud,
  X,
  XCircle,
} from "lucide-react";

import MainLayout from "@/layouts/MainLayout";
import { NAV_ITEMS_DRIVER } from "@/lib/constants/navDriver";
import axiosInstance from "@/lib/api/axiosInstance";
import useAuthStore from "@/stores/authStore";
import Greeting from "@/features/dashboard/components/Greeting";
import LoadingSpinner from "@/components/ui/LoadingSpinner";

const PAGE_LIMIT = 100;

// Status box yang dianggap "siap pickup bebas oleh driver mana pun".
const PICKUP_READY_STATUSES = ["locked"];
const DELIVERY_TRIP_STATUS = "departed";

// Prefix kode box, dipakai untuk merakit kode secara manual (tanpa scan QR).
const BOX_PREFIX = "BOX";

const isDev = typeof import.meta !== "undefined" && Boolean(import.meta.env?.DEV);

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

function safeText(value, fallback = "-") {
  if (value === null || value === undefined || value === "") return fallback;
  return value;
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

function getErrorMessage(error, fallback = "Terjadi kesalahan. Silakan coba lagi.") {
  return error?.response?.data?.message || error?.message || fallback;
}

function getStatusMeta(status) {
  const normalizedStatus = String(status || "preparing").toLowerCase();

  const map = {
    preparing: { label: "Menunggu Berangkat", variant: "pending" },
    departed: { label: "Dalam Perjalanan", variant: "transit" },
    arrived: { label: "Sampai Lokasi", variant: "transit" },
    completed: { label: "Selesai", variant: "done" },
    cancelled: { label: "Dibatalkan", variant: "urgent" },
    open: { label: "Open", variant: "pending" },
    locked: { label: "Siap Pickup", variant: "pending" },
    picked_up: { label: "Dibawa", variant: "transit" },
  };

  return map[normalizedStatus] || { label: normalizedStatus.replaceAll("_", " "), variant: "pending" };
}

function resolveRows(response) {
  const data = response?.data?.data ?? response?.data ?? response;

  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.rows)) return data.rows;
  if (Array.isArray(data?.data)) return data.data;
  if (Array.isArray(data?.boxes)) return data.boxes;
  if (Array.isArray(data?.items)) return data.items;

  return [];
}

function resolveData(response) {
  return response?.data?.data ?? response?.data ?? response;
}

function resolveBoxShipments(response) {
  const data = resolveData(response);

  if (Array.isArray(data?.box_shipments)) return data.box_shipments;
  if (Array.isArray(data?.boxShipments)) return data.boxShipments;
  if (Array.isArray(data?.rows)) return data.rows;
  if (Array.isArray(data)) return data;

  return [];
}

function getKnownActiveShipmentCount(box) {
  const countFields = [
    box?.active_shipments_count,
    box?.active_shipment_count,
    box?.shipment_count,
  ];
  const knownCount = countFields.find(
    (value) => value !== null && value !== undefined && value !== "" && Number.isFinite(Number(value)),
  );

  if (knownCount !== undefined) return Number(knownCount);

  const shipmentRows = box?.boxShipments || box?.box_shipments || box?.shipments;
  if (!Array.isArray(shipmentRows)) return null;

  return shipmentRows.filter((item) => !item?.removed_at).length;
}

function resolveTrip(response) {
  const data = resolveData(response);
  return data?.trip || data?.driverTrip || data;
}

function getTripBox(trip) {
  return trip?.box || trip?.Box || trip?.currentBox || null;
}

function getLocationName(location) {
  if (!location) return "-";
  return location.name || location.code || "-";
}

function getBoxOriginLocation(box) {
  return box?.location || box?.fromLocation || box?.from_location || null;
}

function normalizeScannedCode(value) {
  return String(value || "")
    .trim()
    .replace(/^https?:\/\/[^/]+\//i, "")
    .split(/[?#]/)[0]
    .split("/")
    .pop()
    .trim()
    .toUpperCase();
}

function findTripByScannedCode(trips, scannedCode) {
  const normalizedCode = normalizeScannedCode(scannedCode);
  if (!normalizedCode) return null;

  return trips.find((trip) => {
    const box = getTripBox(trip);
    const candidates = [box?.code, trip?.code, trip?.box_code, trip?.qr_code]
      .filter(Boolean)
      .map((item) => normalizeScannedCode(item));

    return candidates.includes(normalizedCode);
  });
}

function wrapBoxAsPickupTarget(box) {
  const originLocation = getBoxOriginLocation(box);

  return {
    id: `box-${box.id}`,
    code: box.code,
    status: box.status || PICKUP_READY_STATUSES[0],
    box_id: box.id,
    box_code: box.code,
    from_location_id: box.location_id || originLocation?.id,
    to_location_id: null,
    box,
    fromLocation: originLocation,
    toLocation: null,
    departed_at: null,
    __isBoxPool: true,
  };
}

function sanitizeLocationCode(code = "") {
  return String(code)
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9-]/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

function formatDateStampFromInputValue(dateValue) {
  return String(dateValue || "").replace(/-/g, "").slice(2);
}

function getTodayDateInputValue() {
  return new Date().toLocaleDateString("en-CA"); // YYYY-MM-DD
}

function buildManualBoxCode({ sourceLocation, dateValue, suffix }) {
  if (!sourceLocation || !dateValue || !/^\d{3,}$/.test(suffix)) return "";

  const locationCode = sanitizeLocationCode(sourceLocation.code);
  const dateStamp = formatDateStampFromInputValue(dateValue);

  return `${BOX_PREFIX}-${dateStamp}-${locationCode}-${suffix}`;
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

function ActionCard({ icon: Icon, title, description, rules = [], buttonLabel, disabled, onClick }) {
  return (
    <SoftCard style={{ height: "100%" }}>
      <div className="d-flex flex-column h-100">
        <div
          className="d-flex align-items-center justify-content-center mb-3"
          style={{
            width: 48,
            height: 48,
            borderRadius: 10,
            backgroundColor: "var(--airmail-pale)",
            color: "var(--airmail-ink)",
          }}
        >
          <Icon size={22} />
        </div>

        <h2 className="header-font fw-bold mb-2" style={{ color: "var(--airmail-ink)", fontSize: "1.12rem" }}>
          {title}
        </h2>

        <p
          className="body-font mb-3"
          style={{
            color: "var(--airmail-ink)",
            opacity: 0.62,
            fontSize: "0.84rem",
            lineHeight: 1.55,
          }}
        >
          {description}
        </p>

        <div className="d-flex flex-column gap-2 mb-4">
          {rules.map((rule) => (
            <div key={rule} className="d-flex align-items-start gap-2">
              <CheckCircle2 size={15} color="var(--airmail-mid)" className="flex-shrink-0 mt-1" />
              <span className="body-font" style={{ color: "var(--airmail-ink)", opacity: 0.64, fontSize: "0.78rem" }}>
                {rule}
              </span>
            </div>
          ))}
        </div>

        <button
          type="button"
          disabled={disabled}
          onClick={onClick}
          className="btn d-flex align-items-center justify-content-center gap-2 fw-semibold w-100 mt-auto"
          style={{
            backgroundColor: "var(--airmail-mid)",
            color: "var(--airmail-white)",
            borderRadius: 6,
            border: "none",
            minHeight: 46,
            fontSize: "0.86rem",
            opacity: disabled ? 0.55 : 1,
          }}
        >
          <ScanLine size={16} />
          {buttonLabel}
        </button>
      </div>
    </SoftCard>
  );
}

function TripMiniCard({ trip, actionLabel, icon: Icon, onClick }) {
  const statusMeta = getStatusMeta(trip.status);
  const box = getTripBox(trip);

  return (
    <button
      type="button"
      onClick={onClick}
      className="tracking-row w-100 text-start border"
      style={{ backgroundColor: "#fff", borderRadius: 8, padding: "0.95rem" }}
    >
      <div className="d-flex align-items-start justify-content-between gap-3 mb-2">
        <div style={{ minWidth: 0 }}>
          <div className="body-font fw-semibold" style={{ color: "var(--airmail-ink)", fontSize: "0.88rem" }}>
            {safeText(box?.code || trip.box_code, "Box belum tersedia")}
          </div>
        </div>

        <span className={`status-stamp status-stamp--${statusMeta.variant}`}>{statusMeta.label}</span>
      </div>

      <div
        className="d-flex align-items-center gap-2 body-font mb-2"
        style={{ color: "var(--airmail-ink)", opacity: 0.62, fontSize: "0.78rem", minWidth: 0 }}
      >
        <MapPin size={14} className="flex-shrink-0" />
        <span className="text-truncate">{getLocationName(trip.fromLocation)}</span>
        <ArrowRight size={14} className="flex-shrink-0" />
        <span className="text-truncate">{getLocationName(trip.toLocation)}</span>
      </div>

      <div
        className="d-flex align-items-center justify-content-between gap-3 pt-2"
        style={{ borderTop: "1px solid var(--airmail-pale)" }}
      >
        <span className="body-font" style={{ color: "var(--airmail-ink)", opacity: 0.58, fontSize: "0.76rem" }}>
          {trip.departed_at ? `Pickup: ${formatDateTime(trip.departed_at)}` : "Menunggu pickup"}
        </span>

        <span
          className="d-inline-flex align-items-center gap-1 body-font fw-semibold"
          style={{ color: "var(--airmail-mid)", fontSize: "0.78rem" }}
        >
          <Icon size={14} />
          {actionLabel}
        </span>
      </div>
    </button>
  );
}

function ModalShell({ children, maxWidth = 520 }) {
  return (
    <div
      className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center"
      style={{ backgroundColor: "rgba(26,43,76,0.28)", zIndex: 1050, padding: "1rem" }}
    >
      <div
        className="bg-white w-100 d-flex flex-column"
        style={{
          maxWidth,
          maxHeight: "90vh",
          borderRadius: 10,
          border: "1px solid var(--airmail-pale)",
          overflow: "hidden",
        }}
      >
        <div className="airmail-stripe" style={{ height: 6, flexShrink: 0 }} />

        <div style={{ overflowY: "auto", flexGrow: 1 }}>{children}</div>
      </div>
    </div>
  );
}

function ResultModal({ type, title, message, onRetry, onClose, primaryLabel = "Scan Lainnya" }) {
  const isSuccess = type === "success";
  const Icon = isSuccess ? CheckCircle2 : XCircle;

  return (
    <ModalShell maxWidth={430}>
      <div className="p-3 p-md-4 text-center">
        <div
          className="d-inline-flex align-items-center justify-content-center mb-3"
          style={{
            width: 54,
            height: 54,
            borderRadius: 14,
            backgroundColor: isSuccess ? "var(--airmail-pale)" : "rgba(200, 72, 42, 0.1)",
            color: isSuccess ? "var(--airmail-ink)" : "#c8482a",
          }}
        >
          <Icon size={26} />
        </div>

        <h2 className="header-font fw-bold mb-2" style={{ color: "var(--airmail-ink)", fontSize: "1.08rem" }}>
          {title}
        </h2>

        <p
          className="body-font mb-4"
          style={{
            color: "var(--airmail-ink)",
            opacity: 0.64,
            fontSize: "0.84rem",
            lineHeight: 1.55,
          }}
        >
          {message}
        </p>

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
            onClick={onRetry}
            className="btn fw-semibold w-100"
            style={{
              backgroundColor: "var(--airmail-mid)",
              color: "var(--airmail-white)",
              borderRadius: 6,
              border: "none",
              minHeight: 44,
              fontSize: "0.84rem",
            }}
          >
            {primaryLabel}
          </button>
        </div>
      </div>
    </ModalShell>
  );
}

// ----------------------------------------------------
// NativeScanner menggunakan html5-qrcode
// ----------------------------------------------------
function NativeScanner({ onDetected, disabled, helperText }) {
  const [cameraState, setCameraState] = useState("loading");
  const [cameraMessage, setCameraMessage] = useState("");
  const scannerRef = useRef(null);

  useEffect(() => {
    let isMounted = true;
    let html5QrCode = null;

    async function startScanner() {
      if (disabled) return;

      try {
        if (!isMounted) return;

        html5QrCode = new Html5Qrcode("qr-scanner-container");
        scannerRef.current = html5QrCode;

        await html5QrCode.start(
          { facingMode: "environment" },
          {
            fps: 10,
            qrbox: { width: 220, height: 220 },
            aspectRatio: 1.0,
          },
          (decodedText) => {
            if (isMounted) {
              onDetected(decodedText);
            }
          },
          // eslint-disable-next-line no-unused-vars
          (errorMessage) => {
            // Abaikan error pada frame (normal jika frame tidak menemukan QR)
          },
        );

        if (isMounted) {
          setCameraState("ready");
        }
        // eslint-disable-next-line no-unused-vars
      } catch (err) {
        if (isMounted) {
          setCameraState("error");
          setCameraMessage("Kamera tidak bisa dibuka. Cek izin browser atau gunakan input manual.");
        }
      }
    }

    startScanner();

    return () => {
      isMounted = false;
      if (scannerRef.current) {
        try {
          if (scannerRef.current.isScanning) {
            scannerRef.current
              .stop()
              .then(() => {
                scannerRef.current.clear();
              })
              .catch(() => {});
          }
          // eslint-disable-next-line no-unused-vars
        } catch (e) {
          // Abaikan error saat unmount
        }
      }
    };
  }, [disabled, onDetected]);

  return (
    <div
      style={{
        border: "1px dashed var(--airmail-mid)",
        borderRadius: 10,
        backgroundColor: "rgba(234, 241, 251, 0.35)",
        overflow: "hidden",
      }}
    >
      <div
        className="position-relative d-flex align-items-center justify-content-center"
        style={{ minHeight: 260, backgroundColor: "var(--airmail-ink)" }}
      >
        {disabled ? (
          <div className="text-center p-4">
            <Camera size={60} color="var(--airmail-white)" style={{ opacity: 0.68 }} />
            <p
              className="body-font mb-0 mt-3"
              style={{ color: "var(--airmail-white)", opacity: 0.78, fontSize: "0.84rem" }}
            >
              {helperText || "Lengkapi data terlebih dahulu."}
            </p>
          </div>
        ) : (
          <>
            <div id="qr-scanner-container" style={{ width: "100%", border: "none" }}></div>

            {cameraState === "loading" && (
              <div
                className="position-absolute top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center"
                style={{ backgroundColor: "rgba(26,43,76,0.38)", zIndex: 10 }}
              >
                <LoadingSpinner width={22} height={22} color="#FFFFFF" />
              </div>
            )}

            {cameraState === "error" && (
              <div
                className="position-absolute top-0 start-0 w-100 h-100 d-flex flex-column align-items-center justify-content-center text-center p-4"
                style={{ backgroundColor: "var(--airmail-ink)", zIndex: 10 }}
              >
                <Camera size={60} color="var(--airmail-white)" style={{ opacity: 0.68 }} />
                <p
                  className="body-font mb-0 mt-3"
                  style={{ color: "var(--airmail-white)", opacity: 0.78, fontSize: "0.84rem" }}
                >
                  {cameraMessage}
                </p>
              </div>
            )}
          </>
        )}
      </div>

      <div className="p-2 text-center">
        <span className="tracking-code">
          {cameraState === "ready" && !disabled ? "ARAHKAN QR BOX KE AREA SCAN" : "INPUT MANUAL TERSEDIA"}
        </span>
      </div>
    </div>
  );
}

function DestinationPicker({ locations, selectedLocationId, onChange, isLoading, warning, isMissing }) {
  return (
    <div className="mb-3">
      <div className="tracking-code mb-2 d-flex justify-content-between align-items-center">
        <span>PILIH TUJUAN PICKUP</span>
        {isMissing && (
          <span style={{ color: "#c8482a", fontSize: "0.75rem", fontWeight: "bold" }}>*Wajib dipilih dulu</span>
        )}
      </div>
      <div
        className="d-flex align-items-center gap-2 transition-all"
        style={{
          border: isMissing ? "1px solid #c8482a" : "1px solid var(--airmail-pale)",
          backgroundColor: isMissing ? "#fffafa" : "#fff",
          borderRadius: 6,
          minHeight: 46,
          padding: "0 0.75rem",
        }}
      >
        <MapPin
          size={16}
          color={isMissing ? "#c8482a" : "var(--airmail-ink)"}
          style={{ opacity: isMissing ? 0.8 : 0.5 }}
        />
        <select
          value={selectedLocationId}
          onChange={(event) => onChange(event.target.value)}
          disabled={isLoading}
          className="border-0 body-font flex-grow-1 bg-transparent"
          style={{
            outline: "none",
            boxShadow: "none",
            color: "var(--airmail-ink)",
            fontSize: "0.86rem",
            minWidth: 0,
            cursor: isLoading ? "wait" : "pointer",
          }}
        >
          <option value="">Pilih lokasi tujuan...</option>
          {locations.map((location) => (
            <option key={location.id} value={location.id}>
              {location.name} {location.code ? `(${location.code})` : ""}
            </option>
          ))}
        </select>
      </div>

      {isLoading && (
        <p className="body-font mb-0 mt-2" style={{ color: "var(--airmail-ink)", opacity: 0.58, fontSize: "0.78rem" }}>
          Memuat daftar lokasi...
        </p>
      )}

      {warning && (
        <p className="body-font mb-0 mt-2" style={{ color: "#c8482a", fontSize: "0.78rem" }}>
          {warning}
        </p>
      )}
    </div>
  );
}

function ManualBoxCodeEntry({
  locations,
  sourceLocationId,
  setSourceLocationId,
  dateValue,
  setDateValue,
  suffix,
  setSuffix,
  isLoading,
  onSubmit,
}) {
  const sourceLocation = locations.find((location) => location.id === sourceLocationId) || null;
  const previewCode = buildManualBoxCode({ sourceLocation, dateValue, suffix });
  const canSubmit = Boolean(previewCode) && !isLoading;

  function handleSuffixChange(event) {
    const sequenceNumber = event.target.value.replace(/\D/g, "");
    setSuffix(sequenceNumber);
  }

  function handleSubmit(event) {
    event.preventDefault();
    if (!canSubmit) return;
    onSubmit(previewCode);
  }

  const disabledPrefixLabel =
    sourceLocationId && dateValue
      ? `${BOX_PREFIX}-${formatDateStampFromInputValue(dateValue)}-${sanitizeLocationCode(sourceLocation?.code || "")}-`
      : "Pilih lokasi & tanggal dulu";

  return (
    <form onSubmit={handleSubmit} className="mb-3">
      <div className="tracking-code mb-2">KETIK KODE BOX</div>

      <div className="row g-2 mb-2">
        <div className="col-12 col-md-6">
          <div
            className="d-flex align-items-center gap-2"
            style={{
              border: "1px solid var(--airmail-pale)",
              borderRadius: 6,
              minHeight: 46,
              padding: "0 0.75rem",
            }}
          >
            <MapPin size={16} color="var(--airmail-ink)" style={{ opacity: 0.5 }} />
            <select
              value={sourceLocationId}
              onChange={(event) => setSourceLocationId(event.target.value)}
              disabled={isLoading}
              className="border-0 body-font flex-grow-1 bg-white"
              style={{
                outline: "none",
                boxShadow: "none",
                color: "var(--airmail-ink)",
                fontSize: "0.86rem",
                minWidth: 0,
              }}
            >
              <option value="">Ambil box di lokasi mana?</option>
              {locations.map((location) => (
                <option key={location.id} value={location.id}>
                  {location.name} {location.code ? `(${location.code})` : ""}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="col-12 col-md-6">
          <div
            className="d-flex align-items-center gap-2"
            style={{
              border: "1px solid var(--airmail-pale)",
              borderRadius: 6,
              minHeight: 46,
              padding: "0 0.75rem",
            }}
          >
            <Clock3 size={16} color="var(--airmail-ink)" style={{ opacity: 0.5 }} />
            <input
              type="date"
              value={dateValue}
              onChange={(event) => setDateValue(event.target.value)}
              disabled={isLoading}
              className="border-0 body-font flex-grow-1 bg-white"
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
      </div>

      <p className="body-font mb-2" style={{ color: "var(--airmail-ink)", opacity: 0.58, fontSize: "0.76rem" }}>
        Default hari ini. Ganti tanggal kalau box belum diangkut dari hari sebelumnya.
      </p>

      <div className="row g-2">
        <div className="col-12 col-md">
          <div
            className="d-flex align-items-center gap-2"
            style={{
              border: "1px solid var(--airmail-pale)",
              borderRadius: 6,
              minHeight: 46,
              padding: "0 0.75rem",
              backgroundColor: !sourceLocationId || !dateValue ? "rgba(234, 241, 251, 0.45)" : "#fff",
            }}
          >
            <span
              className="body-font fw-semibold text-truncate"
              style={{
                color: "var(--airmail-ink)",
                opacity: 0.55,
                fontSize: "0.86rem",
                whiteSpace: "nowrap",
              }}
            >
              {disabledPrefixLabel}
            </span>

            <input
              type="text"
              value={suffix}
              onChange={handleSuffixChange}
              disabled={isLoading || !sourceLocationId || !dateValue}
              placeholder="001"
              inputMode="numeric"
              aria-label="Nomor urut box"
              className="border-0 body-font fw-bold"
              style={{
                outline: "none",
                boxShadow: "none",
                color: "var(--airmail-ink)",
                fontSize: "0.9rem",
                width: 72,
                textAlign: "center",
                letterSpacing: "0.08em",
              }}
            />
          </div>
        </div>

        <div className="col-12 col-md-auto">
          <button
            type="submit"
            disabled={!canSubmit}
            className="btn d-flex align-items-center justify-content-center gap-2 fw-semibold w-100"
            style={{
              backgroundColor: "var(--airmail-mid)",
              color: "var(--airmail-white)",
              borderRadius: 6,
              border: "none",
              minHeight: 46,
              minWidth: 130,
              fontSize: "0.86rem",
              opacity: canSubmit ? 1 : 0.55,
            }}
          >
            {isLoading ? <LoadingSpinner width={16} height={16} color="#FFFFFF" /> : <ArrowRight size={16} />}
            Proses
          </button>
        </div>
      </div>

      {previewCode && (
        <p className="body-font mb-0 mt-2" style={{ color: "var(--airmail-ink)", opacity: 0.6, fontSize: "0.78rem" }}>
          Kode lengkap: <strong>{previewCode}</strong>
        </p>
      )}
    </form>
  );
}

function ScannerModal({
  mode,
  trips,
  locations,
  selectedDestinationId,
  setSelectedDestinationId,
  isLocationLoading,
  locationWarning,
  isLoading,
  onClose,
  onScan,
}) {
  const [manualCode, setManualCode] = useState("");
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [isCameraOpen, setIsCameraOpen] = useState(false);

  const [entryMethod, setEntryMethod] = useState("scan");
  const [manualSourceLocationId, setManualSourceLocationId] = useState("");
  const [manualDateValue, setManualDateValue] = useState(getTodayDateInputValue());
  const [manualSuffix, setManualSuffix] = useState("");

  const isPickup = mode === "pickup";
  const title = isPickup ? "Scan Pickup Box" : "Scan Delivery Box";
  const description = isPickup
    ? "Pilih lokasi tujuan dulu, lalu scan QR box atau ketik kode box yang sudah dikunci PIC."
    : "Scan QR box yang sedang kamu bawa. Setelah cocok, upload foto bukti sampai lalu sistem menandai trip arrived.";

  const isPickupDestinationMissing = isPickup && !selectedDestinationId;
  const isScannerDisabled =
    isLoading || hasSubmitted || isPickupDestinationMissing || (isPickup && entryMethod !== "scan");

  const handleDetected = useCallback(
    (value) => {
      if (hasSubmitted || isLoading || isPickupDestinationMissing || (isPickup && entryMethod !== "scan")) return;
      setIsCameraOpen(false);
      setHasSubmitted(true);
      onScan(value, { toLocationId: selectedDestinationId });
    },
    [hasSubmitted, isLoading, isPickupDestinationMissing, onScan, selectedDestinationId, isPickup, entryMethod],
  );

  function handleManualBoxCodeSubmit(fullCode) {
    if (hasSubmitted || isLoading) return;
    setHasSubmitted(true);
    onScan(fullCode, { toLocationId: selectedDestinationId });
  }

  function handleSubmit(event) {
    event.preventDefault();
    if (!manualCode.trim() || isLoading || isPickupDestinationMissing) return;
    setHasSubmitted(true);
    onScan(manualCode, { toLocationId: selectedDestinationId });
  }

  const showScannerAndFullCodeInput = !isPickup || entryMethod === "scan";
  const showManualBoxCodeEntry = isPickup && entryMethod === "type";

  return (
    <ModalShell maxWidth={760}>
      <div className="p-3 p-md-4">
        <div className="d-flex align-items-start justify-content-between gap-3 mb-3">
          <SectionTitle icon={QrCode} title={title} description={description} />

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

        {isPickup && (
          <>
            <DestinationPicker
              locations={locations}
              selectedLocationId={selectedDestinationId}
              onChange={(value) => {
                setSelectedDestinationId(value);
                setHasSubmitted(false);
              }}
              isLoading={isLocationLoading}
              warning={locationWarning}
              isMissing={isPickupDestinationMissing}
            />

            {isPickupDestinationMissing && (
              <div
                className="mb-4 p-2 rounded d-flex align-items-center gap-2"
                style={{
                  backgroundColor: "#fdf3f1",
                  border: "1px solid #f6dcd7",
                  color: "#c8482a",
                  fontSize: "0.82rem",
                }}
              >
                <strong>Perhatian:</strong> Silakan pilih tujuan pickup di atas untuk mengaktifkan fitur scan dan input.
              </div>
            )}
          </>
        )}

        <div
          style={{
            opacity: isPickupDestinationMissing ? 0.4 : 1,
            pointerEvents: isPickupDestinationMissing ? "none" : "auto",
            transition: "opacity 0.2s ease-in-out",
          }}
        >
          {isPickup && (
            <div className="d-flex gap-2 mb-3">
              <button
                type="button"
                onClick={() => setEntryMethod("scan")}
                className="btn fw-semibold flex-grow-1"
                disabled={isPickupDestinationMissing}
                style={{
                  backgroundColor: entryMethod === "scan" ? "var(--airmail-mid)" : "#fff",
                  color: entryMethod === "scan" ? "var(--airmail-white)" : "var(--airmail-ink)",
                  border: "1px solid var(--airmail-pale)",
                  borderRadius: 6,
                  minHeight: 42,
                  fontSize: "0.84rem",
                  cursor: isPickupDestinationMissing ? "not-allowed" : "pointer",
                }}
              >
                Scan QR
              </button>
              <button
                type="button"
                onClick={() => {
                  setEntryMethod("type");
                  setIsCameraOpen(false);
                }}
                className="btn fw-semibold flex-grow-1"
                disabled={isPickupDestinationMissing}
                style={{
                  backgroundColor: entryMethod === "type" ? "var(--airmail-mid)" : "#fff",
                  color: entryMethod === "type" ? "var(--airmail-white)" : "var(--airmail-ink)",
                  border: "1px solid var(--airmail-pale)",
                  borderRadius: 6,
                  minHeight: 42,
                  fontSize: "0.84rem",
                  cursor: isPickupDestinationMissing ? "not-allowed" : "pointer",
                }}
              >
                Ketik Kode Box
              </button>
            </div>
          )}

          {showScannerAndFullCodeInput && (
            <div className="mb-3">
              <button
                type="button"
                onClick={() => setIsCameraOpen((currentValue) => !currentValue)}
                disabled={isScannerDisabled}
                className="btn d-flex align-items-center justify-content-center gap-2 fw-semibold w-100"
                style={{
                  minHeight: 44,
                  border: "1px solid var(--airmail-pale)",
                  borderRadius: 6,
                  backgroundColor: isCameraOpen ? "var(--airmail-ink)" : "#fff",
                  color: isCameraOpen ? "var(--airmail-white)" : "var(--airmail-ink)",
                  opacity: isScannerDisabled ? 0.55 : 1,
                }}
              >
                <Camera size={17} />
                {isCameraOpen ? "Tutup Kamera" : "Buka Kamera untuk Scan QR"}
              </button>

              {!isCameraOpen && (
                <p
                  className="body-font mb-0 mt-2 text-center"
                  style={{ color: "var(--airmail-ink)", opacity: 0.62, fontSize: "0.78rem" }}
                >
                  Kamera hanya akan aktif setelah tombol di atas ditekan.
                </p>
              )}
            </div>
          )}

          {showScannerAndFullCodeInput && isCameraOpen && (
            <NativeScanner
              onDetected={handleDetected}
              disabled={isScannerDisabled}
              helperText="Sedang memproses scan..."
            />
          )}

          {showManualBoxCodeEntry && (
            <ManualBoxCodeEntry
              locations={locations}
              sourceLocationId={manualSourceLocationId}
              setSourceLocationId={setManualSourceLocationId}
              dateValue={manualDateValue}
              setDateValue={setManualDateValue}
              suffix={manualSuffix}
              setSuffix={setManualSuffix}
              isLoading={isLoading || isPickupDestinationMissing}
              onSubmit={handleManualBoxCodeSubmit}
            />
          )}

          {showScannerAndFullCodeInput && (
            <form onSubmit={handleSubmit} className={isCameraOpen ? "mt-3" : ""}>
              <div className="tracking-code mb-2">INPUT MANUAL (KODE LENGKAP)</div>
              <div className="row g-2">
                <div className="col-12 col-md">
                  <div
                    className="d-flex align-items-center gap-2"
                    style={{
                      border: "1px solid var(--airmail-pale)",
                      borderRadius: 6,
                      minHeight: 46,
                      padding: "0 0.75rem",
                      backgroundColor: isPickupDestinationMissing ? "#f8f9fa" : "#fff",
                    }}
                  >
                    <Search size={16} color="var(--airmail-ink)" style={{ opacity: 0.5 }} />
                    <input
                      type="text"
                      value={manualCode}
                      onChange={(event) => {
                        setManualCode(event.target.value);
                        setHasSubmitted(false);
                      }}
                      disabled={isPickupDestinationMissing}
                      placeholder="Contoh: BOX-260707-GWJ-001"
                      className="border-0 body-font flex-grow-1 bg-transparent"
                      style={{
                        outline: "none",
                        boxShadow: "none",
                        color: "var(--airmail-ink)",
                        fontSize: "0.86rem",
                        minWidth: 0,
                        cursor: isPickupDestinationMissing ? "not-allowed" : "text",
                      }}
                    />
                  </div>
                </div>
                <div className="col-12 col-md-auto">
                  <button
                    type="submit"
                    disabled={!manualCode.trim() || isLoading || isPickupDestinationMissing}
                    className="btn d-flex align-items-center justify-content-center gap-2 fw-semibold w-100"
                    style={{
                      backgroundColor: "var(--airmail-mid)",
                      color: "var(--airmail-white)",
                      borderRadius: 6,
                      border: "none",
                      minHeight: 46,
                      minWidth: 130,
                      fontSize: "0.86rem",
                      opacity: !manualCode.trim() || isLoading || isPickupDestinationMissing ? 0.55 : 1,
                      cursor: !manualCode.trim() || isLoading || isPickupDestinationMissing ? "not-allowed" : "pointer",
                    }}
                  >
                    {isLoading ? <LoadingSpinner width={16} height={16} color="#FFFFFF" /> : <ArrowRight size={16} />}
                    Proses
                  </button>
                </div>
              </div>
            </form>
          )}

          <div className="mt-3">
            <div className="tracking-code mb-2">TARGET YANG TERSEDIA</div>
            <div className="d-flex gap-2 overflow-auto pb-1">
              {trips.length === 0 && (
                <div
                  className="body-font w-100 text-center py-3"
                  style={{
                    border: "1px solid var(--airmail-pale)",
                    borderRadius: 8,
                    color: "var(--airmail-ink)",
                    opacity: 0.58,
                    fontSize: "0.82rem",
                  }}
                >
                  Belum ada target scan untuk mode ini.
                </div>
              )}

              {trips.map((trip) => {
                const box = getTripBox(trip);
                return (
                  <button
                    key={trip.id}
                    type="button"
                    disabled={isLoading || isPickupDestinationMissing}
                    onClick={() => handleDetected(box?.code || trip.code)}
                    className="btn flex-shrink-0 text-start"
                    style={{
                      minWidth: 245,
                      border: "1px solid var(--airmail-pale)",
                      borderRadius: 8,
                      color: "var(--airmail-ink)",
                      backgroundColor: "#fff",
                      opacity: isLoading || isPickupDestinationMissing ? 0.55 : 1,
                      cursor: isLoading || isPickupDestinationMissing ? "not-allowed" : "pointer",
                    }}
                  >
                    <div className="tracking-code mb-1">{safeText(trip.code)}</div>
                    <div className="body-font fw-semibold text-truncate mb-1" style={{ fontSize: "0.82rem" }}>
                      {safeText(box?.code || trip.box_code)}
                    </div>
                    <div className="body-font text-truncate" style={{ fontSize: "0.76rem", opacity: 0.62 }}>
                      {getLocationName(trip.fromLocation)} → {getLocationName(trip.toLocation)}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </ModalShell>
  );
}

function PickupShipmentModal({
  box,
  shipments,
  selectedShipmentIds,
  setSelectedShipmentIds,
  destinationName,
  sourceName,
  sourceFlowType,
  isLoading,
  errorMessage,
  onClose,
  onContinue,
}) {
  // eslint-disable-next-line no-unused-vars
  const isPicLess = sourceFlowType === "pic_less";
  // const isSelectable = isPicLess;
  const isSelectable = true;

  const allSelected = shipments.length > 0 && selectedShipmentIds.length === shipments.length;
  const selectedCount = selectedShipmentIds.length;

  const toggleShipment = (shipmentId) => {
    if (!isSelectable) return;
    setSelectedShipmentIds((current) =>
      current.includes(shipmentId) ? current.filter((id) => id !== shipmentId) : [...current, shipmentId],
    );
  };

  const toggleAll = () => {
    if (!isSelectable) return;
    setSelectedShipmentIds(allSelected ? [] : shipments.map((item) => item.shipment.id));
  };

  return (
    <ModalShell maxWidth={860}>
      <div className="p-3 p-md-4">
        <div className="d-flex align-items-start justify-content-between gap-3 mb-3">
          <SectionTitle
            icon={PackageCheck}
            title="Konfirmasi Shipment Pickup"
            description="Pilih shipment yang benar-benar dibawa driver sebelum trip dibuat. Semua shipment aktif terpilih otomatis, lalu bisa di-uncheck kalau perlu."
          />

          <button
            type="button"
            onClick={onClose}
            disabled={isLoading}
            className="btn d-flex align-items-center justify-content-center flex-shrink-0"
            style={{
              width: 34,
              height: 34,
              borderRadius: 6,
              border: "1px solid var(--airmail-pale)",
              color: "var(--airmail-ink)",
              opacity: isLoading ? 0.55 : 1,
            }}
          >
            <X size={16} />
          </button>
        </div>

        <div className="row g-2 mb-3">
          <div className="col-12 col-md-4">
            <SoftCard style={{ height: "100%", backgroundColor: "rgba(234, 241, 251, 0.45)" }}>
              <div className="tracking-code mb-1">BOX</div>
              <div className="header-font fw-bold" style={{ color: "var(--airmail-ink)", fontSize: "1rem" }}>
                {safeText(box?.code)}
              </div>
              <div
                className="body-font mt-2"
                style={{ color: "var(--airmail-ink)", opacity: 0.62, fontSize: "0.8rem" }}
              >
                {safeText(sourceName)} → {safeText(destinationName)}
              </div>
            </SoftCard>
          </div>

          <div className="col-12 col-md-4">
            <SoftCard style={{ height: "100%" }}>
              <div className="tracking-code mb-1">TOTAL SHIPMENT</div>
              <div className="header-font fw-bold" style={{ color: "var(--airmail-ink)", fontSize: "1rem" }}>
                {shipments.length}
              </div>
              <div
                className="body-font mt-2"
                style={{ color: "var(--airmail-ink)", opacity: 0.62, fontSize: "0.8rem" }}
              >
                Semua shipment aktif akan ikut trip jika dicentang.
              </div>
            </SoftCard>
          </div>

          <div className="col-12 col-md-4">
            <SoftCard style={{ height: "100%" }}>
              <div className="tracking-code mb-1">TERPILIH</div>
              <div className="header-font fw-bold" style={{ color: "var(--airmail-ink)", fontSize: "1rem" }}>
                {selectedCount}
              </div>
              <div
                className="body-font mt-2"
                style={{ color: "var(--airmail-ink)", opacity: 0.62, fontSize: "0.8rem" }}
              >
                Minimal 1 shipment harus tetap dipilih.
              </div>
            </SoftCard>
          </div>
        </div>

        {/* {!isPicLess && (
          <div
            className="mb-3 p-3"
            style={{
              border: "1px solid #e3b341",
              backgroundColor: "rgba(227, 179, 65, 0.12)",
              borderRadius: 10,
              color: "var(--airmail-ink)",
              fontSize: "0.82rem",
              lineHeight: 1.55,
            }}
          >
            Lokasi asal box ini, <strong>{safeText(sourceName)}</strong>, memiliki PIC yang bertanggung jawab
            memverifikasi shipment. Karena itu, driver tidak dapat meng-uncheck shipment satu per satu — semua shipment
            akan otomatis ikut dibawa. Jika ada shipment yang kurang atau tidak tersedia secara fisik, silakan hubungi
            PIC lokasi tersebut sebelum melanjutkan pickup
          </div>
        )} */}

        <div className="d-flex align-items-center justify-content-between gap-2 mb-2">
          <label
            className="d-inline-flex align-items-center gap-2 body-font mb-0"
            style={{
              color: "var(--airmail-ink)",
              fontSize: "0.84rem",
              opacity: isSelectable ? 1 : 0.5,
              cursor: isSelectable ? "pointer" : "not-allowed",
            }}
          >
            <input
              type="checkbox"
              checked={allSelected}
              onChange={toggleAll}
              disabled={isLoading || shipments.length === 0 || !isSelectable}
            />
            Pilih semua shipment
          </label>

          <span className="tracking-code">
            {selectedCount} / {shipments.length}
          </span>
        </div>

        <div className="d-flex flex-column gap-2" style={{ maxHeight: "50vh", overflowY: "auto", paddingRight: 2 }}>
          {shipments.length === 0 ? (
            <div
              className="text-center py-4"
              style={{
                border: "1px dashed var(--airmail-pale)",
                borderRadius: 10,
                color: "var(--airmail-ink)",
                opacity: 0.62,
                fontSize: "0.84rem",
              }}
            >
              Tidak ada shipment aktif di box ini.
            </div>
          ) : (
            shipments.map((boxShipment) => {
              const shipment = boxShipment.shipment || boxShipment;
              const shipmentId = shipment.id;
              const destination = getLocationName(shipment.destinationLocation);
              const isChecked = selectedShipmentIds.includes(shipmentId);

              return (
                <label
                  key={shipmentId}
                  className="d-flex align-items-start gap-3 p-3"
                  style={{
                    border: `1px solid ${isChecked ? "var(--airmail-mid)" : "var(--airmail-pale)"}`,
                    borderRadius: 10,
                    backgroundColor: isChecked ? "rgba(234, 241, 251, 0.45)" : "#fff",
                    cursor: isLoading || !isSelectable ? "not-allowed" : "pointer",
                    opacity: isSelectable ? 1 : 0.6,
                  }}
                >
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={() => toggleShipment(shipmentId)}
                    disabled={isLoading || !isSelectable}
                    className="mt-1 flex-shrink-0"
                  />

                  <div className="flex-grow-1 min-w-0">
                    <div className="d-flex align-items-start justify-content-between gap-2 mb-1">
                      <div className="min-w-0">
                        <div className="tracking-code mb-1">{safeText(shipment.code)}</div>
                        <div
                          className="body-font fw-semibold text-truncate"
                          style={{ color: "var(--airmail-ink)", fontSize: "0.86rem" }}
                        >
                          {safeText(shipment.sender_name)} → {safeText(shipment.recipient_name)}
                        </div>
                      </div>

                      <span className="status-stamp status-stamp--pending" style={{ whiteSpace: "nowrap" }}>
                        {String(shipment.status || "").replaceAll("_", " ")}
                      </span>
                    </div>

                    <div
                      className="body-font d-flex flex-wrap gap-2"
                      style={{ color: "var(--airmail-ink)", opacity: 0.62, fontSize: "0.78rem" }}
                    >
                      <span>Tujuan: {safeText(destination)}</span>
                      <span>•</span>
                      <span>Box: {safeText(box?.code)}</span>
                    </div>
                  </div>
                </label>
              );
            })
          )}
        </div>

        {errorMessage && (
          <p className="body-font mb-0 mt-3" style={{ color: "#c8482a", fontSize: "0.8rem" }}>
            {errorMessage}
          </p>
        )}

        <div className="d-flex flex-column flex-md-row gap-2 mt-3">
          <button
            type="button"
            onClick={onClose}
            disabled={isLoading}
            className="btn fw-semibold w-100"
            style={{
              border: "1px solid var(--airmail-pale)",
              color: "var(--airmail-ink)",
              borderRadius: 6,
              minHeight: 44,
              fontSize: "0.84rem",
              opacity: isLoading ? 0.55 : 1,
            }}
          >
            Batal
          </button>

          <button
            type="button"
            onClick={onContinue}
            disabled={isLoading || selectedCount === 0 || shipments.length === 0}
            className="btn d-flex align-items-center justify-content-center gap-2 fw-semibold w-100"
            style={{
              backgroundColor: "var(--airmail-mid)",
              color: "var(--airmail-white)",
              borderRadius: 6,
              border: "none",
              minHeight: 44,
              fontSize: "0.84rem",
              opacity: isLoading || selectedCount === 0 || shipments.length === 0 ? 0.55 : 1,
            }}
          >
            {isLoading ? <LoadingSpinner width={16} height={16} color="#FFFFFF" /> : <PackageCheck size={16} />}
            Lanjut
          </button>
        </div>
      </div>
    </ModalShell>
  );
}

function DeliveryProofModal({ trip, isLoading, onClose, onSubmit }) {
  const [proofFile, setProofFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");

  const box = getTripBox(trip);

  useEffect(() => {
    if (!proofFile) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setPreviewUrl("");
      return undefined;
    }

    const url = URL.createObjectURL(proofFile);
    setPreviewUrl(url);

    return () => URL.revokeObjectURL(url);
  }, [proofFile]);

  function handleSubmit(event) {
    event.preventDefault();
    if (!proofFile || isLoading) return;
    onSubmit(proofFile);
  }

  return (
    <ModalShell maxWidth={620}>
      <form onSubmit={handleSubmit} className="p-3 p-md-4">
        <div className="d-flex align-items-start justify-content-between gap-3 mb-3">
          <SectionTitle
            icon={UploadCloud}
            title="Upload Bukti Sampai"
            description="Foto diupload dulu, lalu sistem menandai trip arrived. Unload shipment tetap dilakukan manual nanti."
          />

          <button
            type="button"
            onClick={onClose}
            disabled={isLoading}
            className="btn d-flex align-items-center justify-content-center flex-shrink-0"
            style={{
              width: 34,
              height: 34,
              borderRadius: 6,
              border: "1px solid var(--airmail-pale)",
              color: "var(--airmail-ink)",
              opacity: isLoading ? 0.55 : 1,
            }}
          >
            <X size={16} />
          </button>
        </div>

        <div className="row g-3 mb-3">
          <div className="col-12 col-md-6">
            <InfoRow label="BOX" value={box?.code || trip.box_code} />
          </div>
          <div className="col-12 col-md-6">
            <InfoRow label="TRIP" value={trip.code} />
          </div>
          <div className="col-12 col-md-6">
            <InfoRow label="ASAL" value={getLocationName(trip.fromLocation)} />
          </div>
          <div className="col-12 col-md-6">
            <InfoRow label="TUJUAN" value={getLocationName(trip.toLocation)} />
          </div>
        </div>

        <label
          className="d-flex flex-column align-items-center justify-content-center text-center p-4 mb-3"
          style={{
            border: "1px dashed var(--airmail-mid)",
            borderRadius: 10,
            backgroundColor: "rgba(234, 241, 251, 0.45)",
            cursor: isLoading ? "not-allowed" : "pointer",
          }}
        >
          {previewUrl ? (
            <img
              src={previewUrl}
              alt="Preview bukti sampai"
              style={{
                width: "100%",
                maxHeight: 280,
                objectFit: "cover",
                borderRadius: 8,
                border: "1px solid var(--airmail-pale)",
              }}
            />
          ) : (
            <>
              <ImagePlus size={42} color="var(--airmail-ink)" style={{ opacity: 0.62 }} />
              <p
                className="body-font fw-semibold mb-1 mt-3"
                style={{ color: "var(--airmail-ink)", fontSize: "0.9rem" }}
              >
                Pilih / ambil foto bukti sampai
              </p>
              <p className="body-font mb-0" style={{ color: "var(--airmail-ink)", opacity: 0.6, fontSize: "0.78rem" }}>
                Format JPG, PNG, atau WEBP. Maksimal mengikuti limit backend upload.
              </p>
            </>
          )}

          <input
            type="file"
            accept="image/jpeg,image/jpg,image/png,image/webp"
            capture="environment"
            disabled={isLoading}
            className="d-none"
            onChange={(event) => setProofFile(event.target.files?.[0] || null)}
          />
        </label>

        {proofFile && (
          <p className="body-font mb-3" style={{ color: "var(--airmail-ink)", opacity: 0.64, fontSize: "0.78rem" }}>
            File dipilih: {proofFile.name}
          </p>
        )}

        <div className="d-flex flex-column flex-md-row gap-2">
          <button
            type="button"
            onClick={onClose}
            disabled={isLoading}
            className="btn fw-semibold w-100"
            style={{
              border: "1px solid var(--airmail-pale)",
              color: "var(--airmail-ink)",
              borderRadius: 6,
              minHeight: 44,
              fontSize: "0.84rem",
              opacity: isLoading ? 0.55 : 1,
            }}
          >
            Batal
          </button>

          <button
            type="submit"
            disabled={!proofFile || isLoading}
            className="btn d-flex align-items-center justify-content-center gap-2 fw-semibold w-100"
            style={{
              backgroundColor: "var(--airmail-mid)",
              color: "var(--airmail-white)",
              borderRadius: 6,
              border: "none",
              minHeight: 44,
              fontSize: "0.84rem",
              opacity: !proofFile || isLoading ? 0.55 : 1,
            }}
          >
            {isLoading ? <LoadingSpinner width={16} height={16} color="#FFFFFF" /> : <CheckCircle2 size={16} />}
            Simpan & Tandai Sampai
          </button>
        </div>
      </form>
    </ModalShell>
  );
}

function LoadingState() {
  return (
    <SoftCard>
      <div className="d-flex align-items-center justify-content-center gap-2 py-5">
        <LoadingSpinner width={18} height={18} color="var(--airmail-ink)" />
        <span className="body-font" style={{ color: "var(--airmail-ink)", opacity: 0.68, fontSize: "0.86rem" }}>
          Memuat data scan driver...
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
        <h2 className="header-font fw-bold mb-1" style={{ color: "var(--airmail-ink)", fontSize: "1rem" }}>
          Gagal memuat data scan
        </h2>
        <p className="body-font mb-3" style={{ color: "var(--airmail-ink)", opacity: 0.62, fontSize: "0.84rem" }}>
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

export default function DriverScanPage() {
  const user = useAuthStore((state) => state.user);
  const driverId = user?.id;
  const pickupFlowTypeCacheRef = useRef(new Map());

  const [pickupPool, setPickupPool] = useState([]);
  const [myDeliveryTrips, setMyDeliveryTrips] = useState([]);
  const [locations, setLocations] = useState([]);
  const [selectedDestinationId, setSelectedDestinationId] = useState("");

  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isLocationLoading, setIsLocationLoading] = useState(false);
  const [isProcessingScan, setIsProcessingScan] = useState(false);
  const [isSubmittingPickupTrip, setIsSubmittingPickupTrip] = useState(false);
  const [isSubmittingArrival, setIsSubmittingArrival] = useState(false);

  const [errorMessage, setErrorMessage] = useState("");
  const [locationWarning, setLocationWarning] = useState("");
  const [scannerMode, setScannerMode] = useState(null);
  const [pendingDeliveryTrip, setPendingDeliveryTrip] = useState(null);
  const [pickupSelection, setPickupSelection] = useState(null);
  const [pickupSelectionError, setPickupSelectionError] = useState("");
  const [resultModal, setResultModal] = useState(null);

  const pickupTrips = pickupPool;
  const deliveryTrips = myDeliveryTrips;

  const stats = useMemo(() => {
    return {
      pickup: pickupTrips.length,
      delivery: deliveryTrips.length,
      all: pickupTrips.length + deliveryTrips.length,
    };
  }, [pickupTrips.length, deliveryTrips.length]);

  const fetchLocations = useCallback(async () => {
    try {
      setIsLocationLoading(true);
      setLocationWarning("");

      const response = await axiosInstance.get("/locations/search", {
        params: { q: "" },
      });

      setLocations(resolveRows(response));
    } catch (error) {
      setLocations([]);
      setLocationWarning(
        error?.response?.status === 403
          ? "Driver belum diizinkan mengakses GET /locations/search. Tambahkan ROLE.DRIVER di route backend lokasi."
          : getErrorMessage(error, "Daftar lokasi tujuan gagal dimuat."),
      );
    } finally {
      setIsLocationLoading(false);
    }
  }, []);

  const fetchLocationFlowType = useCallback(async (locationId) => {
    if (!locationId) return "";

    const cacheKey = String(locationId);
    const cachedFlowType = pickupFlowTypeCacheRef.current.get(cacheKey);

    if (cachedFlowType) return cachedFlowType;

    const response = await axiosInstance.get(`/locations/check-flow/${locationId}`);
    const flowType = String(resolveData(response) || "").toLowerCase();

    pickupFlowTypeCacheRef.current.set(cacheKey, flowType);

    return flowType;
  }, []);

  const fetchTrips = useCallback(
    async ({ silent = false } = {}) => {
      if (!driverId) {
        setPickupPool([]);
        setMyDeliveryTrips([]);
        setIsLoading(false);
        setErrorMessage("Data driver tidak ditemukan pada session login.");
        return;
      }

      try {
        if (silent) setIsRefreshing(true);
        else setIsLoading(true);
        setErrorMessage("");

        const [boxesResponse, departedResponse] = await Promise.all([
          axiosInstance.get("/boxes", {
            params: { page: 1, limit: PAGE_LIMIT },
          }),
          axiosInstance.get("/driver-trips", {
            params: {
              page: 1,
              limit: PAGE_LIMIT,
              driver_id: driverId,
              status: DELIVERY_TRIP_STATUS,
            },
          }),
        ]);

        const allBoxes = resolveRows(boxesResponse);

        if (isDev) {
          console.debug(
            "[DriverScanPage] boxes dari GET /boxes:",
            allBoxes.map((box) => ({
              id: box.id,
              code: box.code,
              status: box.status,
              location_id: box.location_id,
            })),
          );
        }

        const availableBoxes = await Promise.all(
          allBoxes.map(async (box) => {
            const normalizedStatus = String(box.status || "").toLowerCase();
            const flowType = String(
              box.location?.location_flow_type || (await fetchLocationFlowType(box.location_id)),
            ).toLowerCase();
            const alreadyAssigned = Boolean(
              box.driverTrip || box.driver_trip || box.driver_trip_id || box.driverTripId,
            );

            const isReadyForPickup =
              flowType === "pic_less" ? ["open", "locked"].includes(normalizedStatus) : normalizedStatus === "locked";

            if (!isReadyForPickup || alreadyAssigned) return null;

            let activeShipmentCount = getKnownActiveShipmentCount(box);

            if (activeShipmentCount === null) {
              try {
                const shipmentResponse = await axiosInstance.get(`/boxes/${box.id}/shipments`, {
                  params: { active_only: true },
                });
                activeShipmentCount = resolveBoxShipments(shipmentResponse).length;
              } catch {
                return null;
              }
            }

            if (activeShipmentCount === 0) return null;

            return wrapBoxAsPickupTarget({
              ...box,
              active_shipments_count: activeShipmentCount,
              location: box.location
                ? {
                    ...box.location,
                    location_flow_type: flowType,
                  }
                : box.location,
            });
          }),
        );

        setPickupPool(availableBoxes.filter(Boolean));
        setMyDeliveryTrips(resolveRows(departedResponse));
      } catch (error) {
        setErrorMessage(getErrorMessage(error, "Gagal memuat daftar scan driver."));
      } finally {
        setIsLoading(false);
        setIsRefreshing(false);
      }
    },
    [driverId, fetchLocationFlowType],
  );

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchTrips();
    fetchLocations();
  }, [fetchTrips, fetchLocations]);

  const clearPickupSelection = useCallback(() => {
    setPickupSelection(null);
    setPickupSelectionError("");
  }, []);

  const reopenPickupScanner = useCallback(() => {
    clearPickupSelection();
    setScannerMode("pickup");
  }, [clearPickupSelection]);

  async function handlePickupScan(scannedCode, options = {}) {
    const toLocationId = options.toLocationId || selectedDestinationId;
    const matchedTarget = findTripByScannedCode(pickupTrips, scannedCode);
    const matchedBox = getTripBox(matchedTarget);
    const fromLocationId = matchedTarget?.from_location_id || matchedBox?.location_id || matchedBox?.location?.id;
    const destination = locations.find((location) => location.id === toLocationId) || null;

    if (!matchedTarget || !matchedBox) {
      if (isDev) {
        console.debug("[DriverScanPage] scan pickup tidak match", {
          scannedRaw: scannedCode,
          scannedNormalized: normalizeScannedCode(scannedCode),
          availableBoxCodes: pickupTrips.map((trip) => getTripBox(trip)?.code),
        });
      }

      setScannerMode(null);
      setResultModal({
        type: "error",
        title: "Scan Pickup Gagal",
        message:
          "Kode box tidak cocok dengan box yang siap pickup. Box mungkin belum terdata aktif, sudah dipickup driver lain, atau kode yang dimasukkan salah.",
        mode: "pickup",
      });
      return;
    }

    if (!toLocationId) {
      setResultModal({
        type: "error",
        title: "Tujuan Belum Dipilih",
        message: "Pilih lokasi tujuan dulu sebelum scan pickup, karena tujuan ini yang dicatat ke driver trip.",
        mode: "pickup",
      });
      return;
    }

    if (!fromLocationId) {
      setScannerMode(null);
      setResultModal({
        type: "error",
        title: "Lokasi Asal Tidak Valid",
        message: "Box ini tidak punya location_id, jadi driver trip tidak bisa dibuat. Cek data box di backend.",
        mode: "pickup",
      });
      return;
    }

    if (fromLocationId === toLocationId) {
      setResultModal({
        type: "error",
        title: "Tujuan Sama Dengan Asal",
        message: "Lokasi tujuan pickup tidak boleh sama dengan lokasi asal box.",
        mode: "pickup",
      });
      return;
    }

    try {
      setIsProcessingScan(true);
      setScannerMode(null);

      const flowType = await fetchLocationFlowType(fromLocationId);
      const normalizedBoxStatus = String(matchedBox.status || "").toLowerCase();
      const isPickupAllowed =
        flowType === "pic_less" ? ["open", "locked"].includes(normalizedBoxStatus) : normalizedBoxStatus === "locked";

      if (!isPickupAllowed) {
        setResultModal({
          type: "error",
          title: "Pickup Gagal",
          message:
            flowType === "pic_less"
              ? "Box di lokasi PIC-less belum siap pickup. Pastikan box valid dan masih aktif."
              : "Lokasi standar mensyaratkan box dalam status locked sebelum pickup.",
          mode: "pickup",
        });
        return;
      }

      const shipmentResponse = await axiosInstance.get(`/boxes/${matchedBox.id}/shipments`, {
        params: { active_only: true },
      });

      const shipmentRows = resolveBoxShipments(shipmentResponse);

      if (!shipmentRows.length) {
        throw new Error("Box ini belum punya shipment aktif untuk dibawa.");
      }

      const sourceFlowType = await fetchLocationFlowType(fromLocationId);

      setPickupSelection({
        matchedBox,
        fromLocationId,
        toLocationId,
        sourceName: getLocationName(matchedTarget?.fromLocation || matchedBox.location),
        destinationName: destination?.name || toLocationId,
        sourceFlowType,
        shipmentRows,
        selectedShipmentIds: shipmentRows.map((item) => item.shipment.id),
        notes: `Pickup box ${matchedBox.code} menuju ${destination?.name || toLocationId} melalui scan driver`,
      });
      setPickupSelectionError("");
    } catch (error) {
      setScannerMode(null);
      clearPickupSelection();

      const isConflict = [400, 409].includes(error?.response?.status);

      setResultModal({
        type: "error",
        title: "Pickup Gagal",
        message: isConflict
          ? getErrorMessage(
              error,
              "Box ini tidak bisa dipickup. Bisa jadi sudah diambil driver lain, belum ada shipment aktif, atau status box belum siap.",
            )
          : getErrorMessage(error, "Box gagal dipickup. Coba scan ulang."),
        mode: "pickup",
      });
    } finally {
      setIsProcessingScan(false);
    }
  }

  // eslint-disable-next-line react-hooks/preserve-manual-memoization
  const handleContinuePickup = useCallback(async () => {
    if (!pickupSelection || isSubmittingPickupTrip) return;

    const { matchedBox, fromLocationId, toLocationId, destinationName, shipmentRows, notes } = pickupSelection;
    const selectedShipmentIds = pickupSelection.selectedShipmentIds || [];
    const selectedShipments = shipmentRows.filter((item) => selectedShipmentIds.includes(item.shipment.id));

    if (selectedShipments.length === 0) {
      setPickupSelectionError("Pilih minimal satu shipment untuk melanjutkan.");
      return;
    }

    try {
      setIsSubmittingPickupTrip(true);
      setPickupSelectionError("");

      const createResponse = await axiosInstance.post("/driver-trips", {
        driver_id: driverId,
        box_id: matchedBox.id,
        from_location_id: fromLocationId,
        to_location_id: toLocationId,
        notes,
        shipments: selectedShipments.map((item) => ({
          shipment_id: item.shipment.id,
        })),
      });

      console.log("test", createResponse);

      const createdTrip = resolveTrip(createResponse);
      const createdTripId = createdTrip?.id;

      if (!createdTripId) {
        throw new Error("Trip berhasil dibuat, tetapi ID trip tidak ditemukan dari response backend.");
      }

      const departResponse = await axiosInstance.post(`/driver-trips/${createdTripId}/depart`, {
        notes: `Driver ${user?.name || ""} pickup dan berangkat membawa box ${matchedBox.code}`.trim(),
      });

      const departedTrip = resolveTrip(departResponse) || createdTrip;

      await fetchTrips({ silent: true });
      clearPickupSelection();
      setSelectedDestinationId("");
      setScannerMode(null);
      setResultModal({
        type: "success",
        title: "Pickup Berhasil",
        message: `Box ${matchedBox.code} berhasil dipickup. Trip ${departedTrip?.code || createdTrip?.code || "baru"} sudah diberangkatkan menuju ${destinationName || "lokasi tujuan"}.`,
        mode: "pickup",
      });
    } catch (error) {
      setPickupSelectionError(getErrorMessage(error, "Pickup gagal dibuat. Silakan cek lagi shipment yang dipilih."));
    } finally {
      setIsSubmittingPickupTrip(false);
    }
  }, [clearPickupSelection, driverId, fetchTrips, isSubmittingPickupTrip, pickupSelection, user?.name]);

  async function handleDeliveryScan(scannedCode) {
    const matchedTrip = findTripByScannedCode(deliveryTrips, scannedCode);

    if (!matchedTrip) {
      if (isDev) {
        console.debug("[DriverScanPage] scan delivery tidak match", {
          scannedRaw: scannedCode,
          scannedNormalized: normalizeScannedCode(scannedCode),
          availableTripCodes: deliveryTrips.map((trip) => getTripBox(trip)?.code || trip.code),
        });
      }

      setScannerMode(null);
      setResultModal({
        type: "error",
        title: "Scan Delivery Gagal",
        message:
          "Kode box tidak cocok dengan box yang sedang kamu bawa. Pastikan scan QR box pada trip yang statusnya dalam perjalanan.",
        mode: "delivery",
      });
      return;
    }

    setScannerMode(null);
    setPendingDeliveryTrip(matchedTrip);
  }

  async function handleSubmitArrivalProof(file) {
    if (!pendingDeliveryTrip || !file) return;

    const uploadFieldName = `driver_arrival_proof_${pendingDeliveryTrip.id}_${Date.now()}`;

    try {
      setIsSubmittingArrival(true);

      const formData = new FormData();
      formData.append(uploadFieldName, file);

      const uploadResponse = await axiosInstance.post("/uploads", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      const uploadedData = resolveData(uploadResponse) || {};
      const proofUrl = Object.values(uploadedData)[0];

      const arriveResponse = await axiosInstance.post(`/driver-trips/${pendingDeliveryTrip.id}/arrive`, {
        notes: proofUrl,
      });

      const arriveData = resolveData(arriveResponse);
      const affectedShipments = arriveData?.affected_shipments ?? arriveData?.affectedShipments ?? "semua";

      await fetchTrips({ silent: true });
      setPendingDeliveryTrip(null);
      setResultModal({
        type: "success",
        title: "Delivery Berhasil Ditandai Sampai",
        message: `Trip ${pendingDeliveryTrip.code} sudah arrived. Sistem menandai ${affectedShipments} shipment dalam box sebagai sampai di lokasi tujuan/transit. Unload tetap manual nanti.`,
        mode: "delivery",
      });
    } catch (error) {
      setResultModal({
        type: "error",
        title: "Delivery Gagal",
        message: getErrorMessage(error, "Upload bukti atau proses arrive gagal. Coba ulangi."),
        mode: "delivery",
      });
    } finally {
      setIsSubmittingArrival(false);
    }
  }

  function handleScan(scannedCode, options = {}) {
    const normalizedCode = normalizeScannedCode(scannedCode);
    if (!normalizedCode) return;

    if (scannerMode === "pickup") {
      handlePickupScan(normalizedCode, options);
      return;
    }

    if (scannerMode === "delivery") {
      handleDeliveryScan(normalizedCode);
    }
  }

  function handleResultRetry() {
    const mode = resultModal?.mode || "pickup";
    setResultModal(null);
    setScannerMode(mode);
  }

  function handleResultClose() {
    setResultModal(null);
  }

  return (
    <MainLayout navItems={NAV_ITEMS_DRIVER} greeting={<Greeting />}>
      <div className="min-vh-100 min-vh-md-auto pb-5 pb-md-0">
        <div className="airmail-stripe airmail-stripe--top d-md-none" style={{ height: "10px" }} />

        <div className="pt-4 pb-2 d-none">
          <Greeting />
        </div>

        <div className="px-md-0">
          <div className="d-flex align-items-start justify-content-between gap-3 mt-3 mt-md-0 mb-4">
            <div>
              <p className="body-font mb-1" style={{ color: "var(--airmail-ink)", opacity: 0.65, fontSize: "0.8rem" }}>
                Pickup dan delivery box {isRefreshing ? "· memperbarui..." : ""}
              </p>

              <h1 className="header-font fw-bold mb-0" style={{ color: "var(--airmail-ink)", fontSize: "1.35rem" }}>
                Scan Driver
              </h1>
            </div>

            <button
              type="button"
              onClick={() => {
                fetchTrips({ silent: true });
                fetchLocations();
              }}
              disabled={isRefreshing || isLoading}
              className="btn d-none d-md-flex align-items-center justify-content-center gap-2 fw-semibold"
              style={{
                border: "1px solid var(--airmail-pale)",
                color: "var(--airmail-ink)",
                borderRadius: 6,
                minHeight: 40,
                padding: "0 0.9rem",
                fontSize: "0.82rem",
                opacity: isRefreshing || isLoading ? 0.55 : 1,
              }}
            >
              {isRefreshing ? <LoadingSpinner width={15} height={15} color="#FFFFFF" /> : <RefreshCcw size={15} />}
              Refresh
            </button>
          </div>

          {isLoading && <LoadingState />}

          {!isLoading && errorMessage && <ErrorState message={errorMessage} onRetry={() => fetchTrips()} />}

          {!isLoading && !errorMessage && (
            <>
              <div className="row g-3 mb-4">
                <div className="col-12 col-md-4">
                  <SoftCard>
                    <div className="tracking-code mb-1">POOL PICKUP</div>
                    <div className="header-font fw-bold" style={{ color: "var(--airmail-ink)", fontSize: "1.4rem" }}>
                      {stats.pickup}
                    </div>
                    <p
                      className="body-font mb-0"
                      style={{ color: "var(--airmail-ink)", opacity: 0.58, fontSize: "0.78rem" }}
                    >
                      Box status locked, siap dipickup driver mana pun.
                    </p>
                  </SoftCard>
                </div>

                <div className="col-12 col-md-4">
                  <SoftCard>
                    <div className="tracking-code mb-1">SEDANG DIBAWA</div>
                    <div className="header-font fw-bold" style={{ color: "var(--airmail-ink)", fontSize: "1.4rem" }}>
                      {stats.delivery}
                    </div>
                    <p
                      className="body-font mb-0"
                      style={{ color: "var(--airmail-ink)", opacity: 0.58, fontSize: "0.78rem" }}
                    >
                      Trip departed milik driver login.
                    </p>
                  </SoftCard>
                </div>

                <div className="col-12 col-md-4">
                  <SoftCard>
                    <div className="tracking-code mb-1">TOTAL AKTIF</div>
                    <div className="header-font fw-bold" style={{ color: "var(--airmail-ink)", fontSize: "1.4rem" }}>
                      {stats.all}
                    </div>
                    <p
                      className="body-font mb-0"
                      style={{ color: "var(--airmail-ink)", opacity: 0.58, fontSize: "0.78rem" }}
                    >
                      Semua target scan yang relevan untukmu.
                    </p>
                  </SoftCard>
                </div>
              </div>

              <div className="row g-4">
                <div className="col-12 col-lg-8">
                  <div className="row g-4">
                    <div className="col-12 col-md-6">
                      <ActionCard
                        icon={PackageCheck}
                        title="Scan Pickup"
                        description="Pilih tujuan, scan box locked, lalu sistem membuat driver trip dan langsung men-depart trip tersebut."
                        rules={[
                          "Box belum punya driver trip",
                          "Tujuan dicatat sebagai to_location_id",
                          "Setelah berhasil, status trip menjadi departed",
                        ]}
                        buttonLabel="Scan Pickup"
                        disabled={isProcessingScan}
                        onClick={() => {
                          setSelectedDestinationId("");
                          setScannerMode("pickup");
                        }}
                      />
                    </div>

                    <div className="col-12 col-md-6">
                      <ActionCard
                        icon={Truck}
                        title="Scan Delivery"
                        description="Scan box yang sedang dibawa, upload foto bukti sampai, lalu sistem menandai trip arrived."
                        rules={[
                          "Hanya untuk trip departed milikmu",
                          "Foto wajib diupload sebelum arrive",
                          "Unload shipment tetap manual nanti",
                        ]}
                        buttonLabel="Scan Delivery"
                        disabled={deliveryTrips.length === 0 || isProcessingScan}
                        onClick={() => setScannerMode("delivery")}
                      />
                    </div>
                  </div>

                  <SoftCard className="mt-4 d-none" style={{ backgroundColor: "rgba(234, 241, 251, 0.45)" }}>
                    <div className="d-flex align-items-center gap-2 mb-2">
                      <Clock3 size={16} color="var(--airmail-ink)" />
                      <div className="tracking-code">ALUR YANG DIPAKAI</div>
                    </div>

                    <p
                      className="body-font mb-0"
                      style={{
                        color: "var(--airmail-ink)",
                        opacity: 0.68,
                        fontSize: "0.8rem",
                        lineHeight: 1.65,
                      }}
                    >
                      Pickup: pilih tujuan → scan box atau ketik kode box → POST <strong>/driver-trips</strong> → POST{" "}
                      <strong>/driver-trips/:id/depart</strong>. Delivery: scan box yang dibawa → upload foto ke{" "}
                      <strong>/uploads</strong> → POST <strong>/driver-trips/:id/arrive</strong>. Delivery proof khusus
                      trip belum dipakai dulu karena endpoint-nya belum ada.
                    </p>
                  </SoftCard>
                </div>

                <div className="col-12 col-lg-4">
                  <div className="position-sticky" style={{ top: 24 }}>
                    <SoftCard>
                      <div className="airmail-stripe mb-3" style={{ height: 6, borderRadius: 999 }} />

                      <SectionTitle
                        icon={Route}
                        title="Target Scan"
                        description="Daftar ringkas box/trip yang bisa diproses driver."
                      />

                      <div className="d-flex flex-column gap-2">
                        {pickupTrips.length === 0 && deliveryTrips.length === 0 && (
                          <div className="text-center py-4">
                            <Package size={30} color="var(--airmail-ink)" style={{ opacity: 0.45 }} />
                            <p
                              className="body-font mb-0 mt-2"
                              style={{
                                color: "var(--airmail-ink)",
                                opacity: 0.6,
                                fontSize: "0.84rem",
                              }}
                            >
                              Belum ada target scan aktif.
                            </p>
                          </div>
                        )}

                        {pickupTrips.slice(0, 3).map((trip) => (
                          <TripMiniCard
                            key={trip.id}
                            trip={trip}
                            icon={QrCode}
                            actionLabel="Pickup"
                            onClick={() => {
                              setSelectedDestinationId("");
                              setScannerMode("pickup");
                            }}
                          />
                        ))}

                        {deliveryTrips.slice(0, 3).map((trip) => (
                          <TripMiniCard
                            key={trip.id}
                            trip={trip}
                            icon={ArrowRight}
                            actionLabel="Delivery"
                            onClick={() => setScannerMode("delivery")}
                          />
                        ))}
                      </div>
                    </SoftCard>

                    <SoftCard className="mt-3 d-none" style={{ backgroundColor: "rgba(234, 241, 251, 0.45)" }}>
                      <div className="d-flex align-items-center gap-2 mb-2">
                        <AlertTriangle size={16} color="var(--airmail-ink)" />
                        <div className="tracking-code">CATATAN BACKEND</div>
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
                        Kalau dropdown tujuan kosong atau kena 403, route <strong>/locations/search</strong> perlu
                        mengizinkan role driver. Di file backend yang kamu lampirkan, route lokasi search belum
                        memasukkan DRIVER.
                      </p>
                    </SoftCard>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>

        {scannerMode && (
          <ScannerModal
            mode={scannerMode}
            trips={scannerMode === "pickup" ? pickupTrips : deliveryTrips}
            locations={locations}
            selectedDestinationId={selectedDestinationId}
            setSelectedDestinationId={setSelectedDestinationId}
            isLocationLoading={isLocationLoading}
            locationWarning={locationWarning}
            isLoading={isProcessingScan}
            onClose={() => setScannerMode(null)}
            onScan={handleScan}
          />
        )}

        {pickupSelection && (
          <PickupShipmentModal
            box={pickupSelection.matchedBox}
            shipments={pickupSelection.shipmentRows}
            sourceFlowType={pickupSelection.sourceFlowType}
            selectedShipmentIds={pickupSelection.selectedShipmentIds}
            setSelectedShipmentIds={(updater) => {
              setPickupSelection((current) => {
                if (!current) return current;

                const nextSelectedIds =
                  typeof updater === "function" ? updater(current.selectedShipmentIds || []) : updater;

                return {
                  ...current,
                  selectedShipmentIds: nextSelectedIds,
                };
              });
            }}
            destinationName={pickupSelection.destinationName}
            sourceName={pickupSelection.sourceName}
            isLoading={isSubmittingPickupTrip}
            errorMessage={pickupSelectionError}
            onClose={reopenPickupScanner}
            onContinue={handleContinuePickup}
          />
        )}

        {pendingDeliveryTrip && (
          <DeliveryProofModal
            trip={pendingDeliveryTrip}
            isLoading={isSubmittingArrival}
            onClose={() => {
              if (!isSubmittingArrival) setPendingDeliveryTrip(null);
            }}
            onSubmit={handleSubmitArrivalProof}
          />
        )}

        {resultModal && (
          <ResultModal
            type={resultModal.type}
            title={resultModal.title}
            message={resultModal.message}
            primaryLabel={resultModal.type === "success" ? "Scan Lainnya" : "Ulangi"}
            onRetry={handleResultRetry}
            onClose={handleResultClose}
          />
        )}
      </div>
    </MainLayout>
  );
}
