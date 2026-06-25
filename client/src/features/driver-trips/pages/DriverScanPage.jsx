import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  AlertTriangle,
  ArrowRight,
  Camera,
  CheckCircle2,
  Clock3,
  Loader2,
  MapPin,
  Package,
  PackageCheck,
  QrCode,
  RefreshCcw,
  Route,
  ScanLine,
  Search,
  Truck,
  X,
  XCircle,
} from "lucide-react";

import MainLayout from "@/layouts/MainLayout";
import { NAV_ITEMS_DRIVER } from "@/lib/constants/navDriver";
import axiosInstance from "@/lib/api/axiosInstance";
import useAuthStore from "@/stores/authStore";

const PAGE_LIMIT = 100;
const PICKUP_STATUS = "preparing";
const DELIVERY_STATUS = "departed";

function Greeting() {
  return (
    <div>
      <p
        className="body-font mb-0"
        style={{ color: "var(--airmail-ink)", opacity: 0.7, fontSize: "0.85rem" }}
      >
        Mode Driver
      </p>
      <h1
        className="header-font fw-bold mb-0"
        style={{ color: "var(--airmail-ink)", fontSize: "1.1rem" }}
      >
        Scan Box
      </h1>
    </div>
  );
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

function getStatusMeta(status) {
  const normalizedStatus = String(status || "preparing").toLowerCase();

  const map = {
    preparing: { label: "Siap Pickup", variant: "pending" },
    departed: { label: "Dalam Perjalanan", variant: "transit" },
    arrived: { label: "Sampai Lokasi", variant: "transit" },
    completed: { label: "Selesai", variant: "done" },
    cancelled: { label: "Dibatalkan", variant: "urgent" },
    open: { label: "Open", variant: "pending" },
    locked: { label: "Terkunci", variant: "pending" },
    picked_up: { label: "Dibawa", variant: "transit" },
  };

  return (
    map[normalizedStatus] || { label: normalizedStatus.replaceAll("_", " "), variant: "pending" }
  );
}

function resolveRows(response) {
  const data = response?.data?.data ?? response?.data ?? response;

  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.rows)) return data.rows;
  if (Array.isArray(data?.data)) return data.data;

  return [];
}

function resolveTrip(response) {
  const data = response?.data?.data ?? response?.data ?? response;
  return data?.trip || data;
}

function getTripBox(trip) {
  return trip?.box || trip?.Box || trip?.currentBox || null;
}

function getLocationName(location) {
  if (!location) return "-";
  return location.name || location.code || "-";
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

// eslint-disable-next-line no-unused-vars
function InfoRow({ label, value }) {
  return (
    <div className="tracking-row">
      <div className="tracking-code mb-1">{label}</div>
      <div
        className="body-font"
        style={{ color: "var(--airmail-ink)", fontSize: "0.84rem", wordBreak: "break-word" }}
      >
        {safeText(value)}
      </div>
    </div>
  );
}

function ActionCard({
  icon: Icon,
  title,
  description,
  rules = [],
  buttonLabel,
  disabled,
  onClick,
}) {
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

        <h2
          className="header-font fw-bold mb-2"
          style={{ color: "var(--airmail-ink)", fontSize: "1.12rem" }}
        >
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
              <span
                className="body-font"
                style={{ color: "var(--airmail-ink)", opacity: 0.64, fontSize: "0.78rem" }}
              >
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
      className="tracking-row w-100 text-start border-0"
      style={{ backgroundColor: "#fff", borderRadius: 8, padding: "0.95rem" }}
    >
      <div className="d-flex align-items-start justify-content-between gap-3 mb-2">
        <div style={{ minWidth: 0 }}>
          <div className="tracking-code mb-1">{safeText(trip.code)}</div>
          <div
            className="body-font fw-semibold text-truncate"
            style={{ color: "var(--airmail-ink)", fontSize: "0.88rem" }}
          >
            {safeText(box?.code || trip.box_code, "Box belum tersedia")}
          </div>
        </div>

        <span className={`status-stamp status-stamp--${statusMeta.variant}`}>
          {statusMeta.label}
        </span>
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
        <span
          className="body-font"
          style={{ color: "var(--airmail-ink)", opacity: 0.58, fontSize: "0.76rem" }}
        >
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

        <h2
          className="header-font fw-bold mb-2"
          style={{ color: "var(--airmail-ink)", fontSize: "1.08rem" }}
        >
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
            Keluar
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

function NativeScanner({ onDetected, disabled }) {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const intervalRef = useRef(null);

  const [cameraState, setCameraState] = useState("idle");
  const [cameraMessage, setCameraMessage] = useState("");

  useEffect(() => {
    let isMounted = true;

    async function startCamera() {
      if (disabled) return;

      if (!navigator.mediaDevices?.getUserMedia || !("BarcodeDetector" in window)) {
        if (!isMounted) return;
        setCameraState("unsupported");
        setCameraMessage("Scanner kamera belum didukung browser ini. Pakai input manual di bawah.");
        return;
      }

      try {
        setCameraState("loading");
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: "environment" } },
          audio: false,
        });

        if (!isMounted) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }

        streamRef.current = stream;

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
        }

        const detector = new window.BarcodeDetector({
          formats: ["qr_code", "code_128", "code_39"],
        });

        intervalRef.current = window.setInterval(async () => {
          if (!videoRef.current || disabled) return;

          try {
            const codes = await detector.detect(videoRef.current);
            const firstCode = codes?.[0]?.rawValue;

            if (firstCode) {
              onDetected(firstCode);
            }
          } catch {
            // Kamera tetap jalan, input manual masih tersedia.
          }
        }, 850);

        setCameraState("ready");
        setCameraMessage("");
      } catch (error) {
        if (!isMounted) return;
        setCameraState("error");
        setCameraMessage(
          error?.message || "Kamera tidak bisa dibuka. Pakai input manual di bawah.",
        );
      }
    }

    startCamera();

    return () => {
      isMounted = false;
      if (intervalRef.current) window.clearInterval(intervalRef.current);
      if (streamRef.current) streamRef.current.getTracks().forEach((track) => track.stop());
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
        {cameraState === "ready" || cameraState === "loading" ? (
          <video
            ref={videoRef}
            playsInline
            muted
            style={{ width: "100%", maxHeight: 320, objectFit: "cover" }}
          />
        ) : (
          <div className="text-center p-4">
            <Camera size={60} color="var(--airmail-white)" style={{ opacity: 0.68 }} />
            <p
              className="body-font mb-0 mt-3"
              style={{ color: "var(--airmail-white)", opacity: 0.78, fontSize: "0.84rem" }}
            >
              {cameraMessage || "Menyiapkan kamera..."}
            </p>
          </div>
        )}

        {cameraState === "loading" && (
          <div
            className="position-absolute top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center"
            style={{ backgroundColor: "rgba(26,43,76,0.38)" }}
          >
            <Loader2 size={22} className="spin" color="#fff" />
          </div>
        )}

        {cameraState === "ready" && (
          <div
            className="position-absolute top-50 start-50 translate-middle"
            style={{
              width: 180,
              height: 180,
              border: "2px solid rgba(255,255,255,0.86)",
              borderRadius: 14,
            }}
          />
        )}
      </div>

      <div className="p-2 text-center">
        <span className="tracking-code">
          {cameraState === "ready" ? "ARAHKAN QR BOX KE AREA SCAN" : "INPUT MANUAL TERSEDIA"}
        </span>
      </div>
    </div>
  );
}

function ScannerModal({ mode, trips, isLoading, onClose, onScan }) {
  const [manualCode, setManualCode] = useState("");
  const [hasSubmitted, setHasSubmitted] = useState(false);

  const isPickup = mode === "pickup";
  const title = isPickup ? "Scan Pickup Box" : "Scan Delivery Box";
  const description = isPickup
    ? "Scan QR box yang akan dipickup. Sistem akan mencari trip berstatus siap pickup."
    : "Scan QR box yang sedang dibawa. Setelah cocok, kamu akan diarahkan ke detail box untuk delivery.";

  const handleDetected = useCallback(
    (value) => {
      if (hasSubmitted || isLoading) return;
      setHasSubmitted(true);
      onScan(value);
    },
    [hasSubmitted, isLoading, onScan],
  );

  function handleSubmit(event) {
    event.preventDefault();
    if (!manualCode.trim() || isLoading) return;
    setHasSubmitted(true);
    onScan(manualCode);
  }

  return (
    <ModalShell maxWidth={720}>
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

        <NativeScanner onDetected={handleDetected} disabled={isLoading || hasSubmitted} />

        <form onSubmit={handleSubmit} className="mt-3">
          <div className="tracking-code mb-2">INPUT MANUAL</div>
          <div className="row g-2">
            <div className="col-12 col-md">
              <div
                className="d-flex align-items-center gap-2"
                style={{
                  border: "1px solid var(--airmail-pale)",
                  borderRadius: 6,
                  minHeight: 46,
                  padding: "0 0.75rem",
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
                  placeholder="Contoh: BOX-FAC-STL-20260617"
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
                disabled={!manualCode.trim() || isLoading}
                className="btn d-flex align-items-center justify-content-center gap-2 fw-semibold w-100"
                style={{
                  backgroundColor: "var(--airmail-mid)",
                  color: "var(--airmail-white)",
                  borderRadius: 6,
                  border: "none",
                  minHeight: 46,
                  minWidth: 130,
                  fontSize: "0.86rem",
                  opacity: !manualCode.trim() || isLoading ? 0.55 : 1,
                }}
              >
                {isLoading ? <Loader2 size={16} className="spin" /> : <ArrowRight size={16} />}
                Proses
              </button>
            </div>
          </div>
        </form>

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

            {trips.map((trip) => (
              <button
                key={trip.id}
                type="button"
                disabled={isLoading}
                onClick={() => handleDetected(getTripBox(trip)?.code || trip.code)}
                className="btn flex-shrink-0 text-start"
                style={{
                  minWidth: 230,
                  border: "1px solid var(--airmail-pale)",
                  borderRadius: 8,
                  color: "var(--airmail-ink)",
                  backgroundColor: "#fff",
                  opacity: isLoading ? 0.55 : 1,
                }}
              >
                <div className="tracking-code mb-1">{safeText(trip.code)}</div>
                <div
                  className="body-font fw-semibold text-truncate"
                  style={{ fontSize: "0.82rem" }}
                >
                  {safeText(getTripBox(trip)?.code || trip.box_code)}
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </ModalShell>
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
        <h2
          className="header-font fw-bold mb-1"
          style={{ color: "var(--airmail-ink)", fontSize: "1rem" }}
        >
          Gagal memuat data scan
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

export default function DriverScanPage() {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const driverId = user?.id;

  const [trips, setTrips] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [scannerMode, setScannerMode] = useState(null);
  const [isProcessingScan, setIsProcessingScan] = useState(false);
  const [resultModal, setResultModal] = useState(null);

  const pickupTrips = useMemo(
    () => trips.filter((trip) => String(trip.status).toLowerCase() === PICKUP_STATUS),
    [trips],
  );

  const deliveryTrips = useMemo(
    () => trips.filter((trip) => String(trip.status).toLowerCase() === DELIVERY_STATUS),
    [trips],
  );

  const stats = useMemo(() => {
    return {
      pickup: pickupTrips.length,
      delivery: deliveryTrips.length,
      all: trips.length,
    };
  }, [pickupTrips.length, deliveryTrips.length, trips.length]);

  const fetchTrips = useCallback(
    async ({ silent = false } = {}) => {
      if (!driverId) {
        setTrips([]);
        setIsLoading(false);
        setErrorMessage("Data driver tidak ditemukan pada session login.");
        return;
      }

      try {
        if (silent) setIsRefreshing(true);
        else setIsLoading(true);
        setErrorMessage("");

        const [preparingResponse, departedResponse] = await Promise.all([
          axiosInstance.get("/driver-trips", {
            params: { page: 1, limit: PAGE_LIMIT, driver_id: driverId, status: PICKUP_STATUS },
          }),
          axiosInstance.get("/driver-trips", {
            params: { page: 1, limit: PAGE_LIMIT, driver_id: driverId, status: DELIVERY_STATUS },
          }),
        ]);

        const mergedTrips = [...resolveRows(preparingResponse), ...resolveRows(departedResponse)];
        const uniqueTrips = Array.from(
          new Map(mergedTrips.map((trip) => [trip.id, trip])).values(),
        );

        setTrips(uniqueTrips);
      } catch (error) {
        setErrorMessage(
          error?.response?.data?.message || error?.message || "Gagal memuat daftar trip driver.",
        );
      } finally {
        setIsLoading(false);
        setIsRefreshing(false);
      }
    },
    [driverId],
  );

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchTrips();
  }, [fetchTrips]);

  async function handlePickupScan(scannedCode) {
    const matchedTrip = findTripByScannedCode(pickupTrips, scannedCode);

    if (!matchedTrip) {
      setScannerMode(null);
      setResultModal({
        type: "error",
        title: "Scan Pickup Gagal",
        message: "Kode box tidak cocok dengan trip pickup yang ditugaskan ke akun driver ini.",
        mode: "pickup",
      });
      return;
    }

    try {
      setIsProcessingScan(true);
      const response = await axiosInstance.post(`/driver-trips/${matchedTrip.id}/depart`, {
        notes: `Pickup box ${getTripBox(matchedTrip)?.code || scannedCode} melalui scan driver`,
      });

      const updatedTrip = resolveTrip(response) || matchedTrip;
      await fetchTrips({ silent: true });

      setScannerMode(null);
      setResultModal({
        type: "success",
        title: "Pickup Berhasil",
        message: `Box ${getTripBox(updatedTrip)?.code || getTripBox(matchedTrip)?.code || scannedCode} berhasil dipickup dan trip diberangkatkan.`,
        mode: "pickup",
      });
    } catch (error) {
      setScannerMode(null);
      setResultModal({
        type: "error",
        title: "Pickup Gagal",
        message:
          error?.response?.data?.message ||
          error?.message ||
          "Box gagal dipickup. Coba scan ulang.",
        mode: "pickup",
      });
    } finally {
      setIsProcessingScan(false);
    }
  }

  async function handleDeliveryScan(scannedCode) {
    const matchedTrip = findTripByScannedCode(deliveryTrips, scannedCode);

    if (!matchedTrip) {
      setScannerMode(null);
      setResultModal({
        type: "error",
        title: "Scan Delivery Gagal",
        message: "Kode box tidak cocok dengan box yang sedang dibawa driver.",
        mode: "delivery",
      });
      return;
    }

    setScannerMode(null);
    setResultModal({
      type: "success",
      title: "Box Delivery Ditemukan",
      message: `Box ${getTripBox(matchedTrip)?.code || scannedCode} cocok. Lanjut ke detail box untuk proses delivery.`,
      mode: "delivery",
      trip: matchedTrip,
    });
  }

  function handleScan(scannedCode) {
    const normalizedCode = normalizeScannedCode(scannedCode);
    if (!normalizedCode) return;

    if (scannerMode === "pickup") {
      handlePickupScan(normalizedCode);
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
    if (resultModal?.type === "success" && resultModal.mode === "delivery" && resultModal.trip) {
      const box = getTripBox(resultModal.trip);
      navigate(
        `/driver/box/${box?.id || resultModal.trip.box_id}?trip_id=${resultModal.trip.id}&mode=delivery`,
      );
      return;
    }

    setResultModal(null);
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
                Pickup dan delivery box {isRefreshing ? "· memperbarui..." : ""}
              </p>

              <h1
                className="header-font fw-bold mb-0"
                style={{ color: "var(--airmail-ink)", fontSize: "1.35rem" }}
              >
                Scan Driver
              </h1>
            </div>

            <button
              type="button"
              onClick={() => fetchTrips({ silent: true })}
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
              {isRefreshing ? <Loader2 size={15} className="spin" /> : <RefreshCcw size={15} />}
              Refresh
            </button>
          </div>

          {isLoading && <LoadingState />}

          {!isLoading && errorMessage && (
            <ErrorState message={errorMessage} onRetry={() => fetchTrips()} />
          )}

          {!isLoading && !errorMessage && (
            <>
              <div className="row g-3 mb-4">
                <div className="col-12 col-md-4">
                  <SoftCard>
                    <div className="tracking-code mb-1">TARGET PICKUP</div>
                    <div
                      className="header-font fw-bold"
                      style={{ color: "var(--airmail-ink)", fontSize: "1.4rem" }}
                    >
                      {stats.pickup}
                    </div>
                    <p
                      className="body-font mb-0"
                      style={{ color: "var(--airmail-ink)", opacity: 0.58, fontSize: "0.78rem" }}
                    >
                      Trip preparing yang siap discan.
                    </p>
                  </SoftCard>
                </div>

                <div className="col-12 col-md-4">
                  <SoftCard>
                    <div className="tracking-code mb-1">TARGET DELIVERY</div>
                    <div
                      className="header-font fw-bold"
                      style={{ color: "var(--airmail-ink)", fontSize: "1.4rem" }}
                    >
                      {stats.delivery}
                    </div>
                    <p
                      className="body-font mb-0"
                      style={{ color: "var(--airmail-ink)", opacity: 0.58, fontSize: "0.78rem" }}
                    >
                      Trip departed yang sedang dibawa.
                    </p>
                  </SoftCard>
                </div>

                <div className="col-12 col-md-4">
                  <SoftCard>
                    <div className="tracking-code mb-1">TOTAL AKTIF</div>
                    <div
                      className="header-font fw-bold"
                      style={{ color: "var(--airmail-ink)", fontSize: "1.4rem" }}
                    >
                      {stats.all}
                    </div>
                    <p
                      className="body-font mb-0"
                      style={{ color: "var(--airmail-ink)", opacity: 0.58, fontSize: "0.78rem" }}
                    >
                      Semua target scan driver.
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
                        description="Gunakan mode ini ketika driver mengambil box dari lokasi asal. Scan box akan mengubah trip menjadi berangkat."
                        rules={[
                          "Cocok untuk trip status siap pickup",
                          "QR yang discan adalah QR box",
                          "Setelah berhasil, box masuk status dibawa",
                        ]}
                        buttonLabel="Scan Pickup"
                        disabled={pickupTrips.length === 0 || isProcessingScan}
                        onClick={() => setScannerMode("pickup")}
                      />
                    </div>

                    <div className="col-12 col-md-6">
                      <ActionCard
                        icon={Truck}
                        title="Scan Delivery"
                        description="Gunakan mode ini ketika driver sampai di tujuan. Setelah box cocok, sistem membuka detail box untuk konfirmasi delivery."
                        rules={[
                          "Cocok untuk trip yang sedang berjalan",
                          "QR yang discan adalah QR box yang dibawa",
                          "Lanjut ke detail box untuk delivery",
                        ]}
                        buttonLabel="Scan Delivery"
                        disabled={deliveryTrips.length === 0 || isProcessingScan}
                        onClick={() => setScannerMode("delivery")}
                      />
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
                        icon={Route}
                        title="Target Scan"
                        description="Daftar ringkas box/trip yang bisa diproses driver."
                      />

                      <div className="d-flex flex-column gap-2">
                        {trips.length === 0 && (
                          <div className="text-center py-4">
                            <Package
                              size={30}
                              color="var(--airmail-ink)"
                              style={{ opacity: 0.45 }}
                            />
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
                            onClick={() => setScannerMode("pickup")}
                          />
                        ))}

                        {deliveryTrips.slice(0, 3).map((trip) => (
                          <TripMiniCard
                            key={trip.id}
                            trip={trip}
                            icon={ArrowRight}
                            actionLabel="Delivery"
                            onClick={() =>
                              navigate(
                                `/driver/box/${getTripBox(trip)?.id || trip.box_id}?trip_id=${trip.id}&mode=delivery`,
                              )
                            }
                          />
                        ))}
                      </div>
                    </SoftCard>

                    <SoftCard
                      className="mt-3"
                      style={{ backgroundColor: "rgba(234, 241, 251, 0.45)" }}
                    >
                      <div className="d-flex align-items-center gap-2 mb-2">
                        <Clock3 size={16} color="var(--airmail-ink)" />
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
                        Untuk delivery, page ini hanya validasi box yang dibawa lalu mengarahkan ke
                        detail box. Proses sampai/unload bisa dilakukan di halaman detail box.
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
            isLoading={isProcessingScan}
            onClose={() => setScannerMode(null)}
            onScan={handleScan}
          />
        )}

        {resultModal && (
          <ResultModal
            type={resultModal.type}
            title={resultModal.title}
            message={resultModal.message}
            primaryLabel={
              resultModal.mode === "delivery" && resultModal.type === "success"
                ? "Ke Detail Box"
                : resultModal.type === "success"
                  ? "Scan Lainnya"
                  : "Ulangi"
            }
            onRetry={
              resultModal.mode === "delivery" && resultModal.type === "success"
                ? handleResultClose
                : handleResultRetry
            }
            onClose={
              resultModal.mode === "delivery" && resultModal.type === "success"
                ? () => setResultModal(null)
                : handleResultClose
            }
          />
        )}
      </div>
    </MainLayout>
  );
}
