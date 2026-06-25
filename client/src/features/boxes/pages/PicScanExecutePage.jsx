import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import {
  AlertCircle,
  ArrowLeft,
  Camera,
  CheckCircle2,
  Clock3,
  Keyboard,
  Loader2,
  MapPin,
  Package,
  PackageCheck,
  PackagePlus,
  QrCode,
  RefreshCcw,
  ScanLine,
  Truck,
  XCircle,
} from "lucide-react";

import MainLayout from "@/layouts/MainLayout";
import Greeting from "@/features/dashboard/components/Greeting";
import { NAV_ITEMS_PIC } from "@/lib/constants/navPic";
import axiosInstance from "@/lib/api/axiosInstance";

function safeText(value, fallback = "-") {
  if (value === null || value === undefined || value === "") return fallback;
  return value;
}

function getErrorMessage(error, fallback = "Terjadi kesalahan. Silakan coba lagi.") {
  return error?.response?.data?.message || error?.message || fallback;
}

function resolveDetail(payload) {
  if (payload?.data?.id) return payload.data;
  if (payload?.id) return payload;
  return payload?.data || null;
}

function resolveShipments(payload, fallback = []) {
  if (Array.isArray(payload?.data?.shipments)) return payload.data.shipments;
  if (Array.isArray(payload?.data?.rows)) return payload.data.rows;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.rows)) return payload.rows;
  if (Array.isArray(payload)) return payload;
  return fallback;
}

function normalizeBoxShipment(entry) {
  if (entry?.shipment) return { ...entry.shipment, boxShipment: entry };
  return entry;
}

function getBoxShipmentCount(box, shipments = []) {
  if (shipments.length) return shipments.length;
  if (Array.isArray(box?.shipments)) return box.shipments.length;
  return Number(box?.shipment_count || box?.shipments_count || box?.current_count || 0);
}

// eslint-disable-next-line no-unused-vars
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

function getModeMeta(mode) {
  if (mode === "arrival") {
    return {
      label: "Scan Barang Sampai",
      badge: "INCOMING",
      icon: Truck,
      description: "Scan box incoming untuk konfirmasi sampai dan unload shipment di lokasi ini.",
    };
  }

  return {
    label: "Scan Masuk ke Box",
    badge: "OUTGOING",
    icon: PackagePlus,
    description: "Scan shipment untuk memasukkannya ke box yang sudah dipilih.",
  };
}

function getStatusMeta(status) {
  const map = {
    open: { label: "Open", variant: "pending" },
    locked: { label: "Terkunci", variant: "transit" },
    picked_up: { label: "Dibawa", variant: "transit" },
    assigned: { label: "Assigned", variant: "pending" },
    departed: { label: "Berangkat", variant: "transit" },
    in_transit: { label: "Dalam Perjalanan", variant: "transit" },
    arrived: { label: "Tiba", variant: "done" },
    completed: { label: "Selesai", variant: "done" },
    cancelled: { label: "Batal", variant: "urgent" },
    boxed: { label: "Dalam Box", variant: "transit" },
    ready_for_pickup: { label: "Siap Pickup", variant: "transit" },
    at_location: { label: "Di Lokasi", variant: "pending" },
    pending: { label: "Pending", variant: "pending" },
  };

  return map[status] || { label: status || "-", variant: "pending" };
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

function PrimaryButton({ children, disabled, onClick, type = "button", style }) {
  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className="btn d-inline-flex align-items-center justify-content-center gap-2 fw-semibold"
      style={{
        backgroundColor: "var(--airmail-mid)",
        color: "var(--airmail-white)",
        border: "none",
        borderRadius: 6,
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

function GhostButton({ children, disabled, onClick, type = "button", style }) {
  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className="btn d-inline-flex align-items-center justify-content-center gap-2 fw-semibold"
      style={{
        color: "var(--airmail-ink)",
        border: "1px solid var(--airmail-pale)",
        backgroundColor: "#fff",
        borderRadius: 6,
        minHeight: 44,
        padding: "0 1rem",
        fontSize: "0.84rem",
        opacity: disabled ? 0.55 : 1,
        ...style,
      }}
    >
      {children}
    </button>
  );
}

function ModalShell({ children, onClose, maxWidth = 520 }) {
  return (
    <div
      className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-end align-items-md-center justify-content-center"
      style={{ backgroundColor: "rgba(26,43,76,0.28)", zIndex: 1050, padding: "1rem" }}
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

function InfoRow({ label, value, icon: Icon }) {
  return (
    <div className="tracking-row d-flex align-items-start gap-3">
      {Icon && (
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
      )}
      <div style={{ minWidth: 0 }}>
        <div className="tracking-code mb-1">{label}</div>
        <div
          className="body-font"
          style={{ color: "var(--airmail-ink)", fontSize: "0.84rem", wordBreak: "break-word" }}
        >
          {safeText(value)}
        </div>
      </div>
    </div>
  );
}

function TargetSummary({ mode, box, trip, shipments, onChange }) {
  const modeMeta = getModeMeta(mode);
  const ModeIcon = modeMeta.icon;
  const boxStatus = getStatusMeta(box?.status);
  const tripStatus = getStatusMeta(trip?.status);

  return (
    <SoftCard>
      <div className="d-flex flex-column flex-lg-row align-items-lg-center justify-content-between gap-3">
        <div className="d-flex align-items-start gap-3" style={{ minWidth: 0 }}>
          <div
            className="d-flex align-items-center justify-content-center flex-shrink-0"
            style={{
              width: 48,
              height: 48,
              borderRadius: 10,
              backgroundColor: "var(--airmail-pale)",
              color: "var(--airmail-ink)",
            }}
          >
            <ModeIcon size={22} />
          </div>

          <div style={{ minWidth: 0 }}>
            <div className="tracking-code mb-1">{modeMeta.badge}</div>
            <h2
              className="header-font fw-bold mb-1"
              style={{ color: "var(--airmail-ink)", fontSize: "1.08rem" }}
            >
              {modeMeta.label}
            </h2>
            <p
              className="body-font mb-0"
              style={{ color: "var(--airmail-ink)", opacity: 0.62, fontSize: "0.8rem" }}
            >
              {modeMeta.description}
            </p>
          </div>
        </div>

        <GhostButton onClick={onChange} style={{ alignSelf: "start" }}>
          <RefreshCcw size={16} />
          Ganti Target
        </GhostButton>
      </div>

      <div className="row g-2 mt-3">
        <div className="col-12 col-md-6">
          <InfoRow icon={Package} label="BOX" value={box?.code || "Belum tersedia"} />
        </div>
        <div className="col-12 col-md-6">
          <InfoRow
            icon={PackageCheck}
            label="ISI BOX"
            value={`${getBoxShipmentCount(box, shipments)} shipment`}
          />
        </div>
        <div className="col-12 col-md-6">
          <InfoRow
            icon={MapPin}
            label="LOKASI BOX"
            value={box?.location?.name || box?.location_name || trip?.toLocation?.name}
          />
        </div>
        <div className="col-12 col-md-6">
          <InfoRow
            icon={Clock3}
            label={mode === "arrival" ? "STATUS TRIP" : "STATUS BOX"}
            value={mode === "arrival" ? tripStatus.label : boxStatus.label}
          />
        </div>
        {mode === "arrival" && (
          <>
            <div className="col-12 col-md-6">
              <InfoRow icon={Truck} label="TRIP" value={trip?.code || "-"} />
            </div>
            <div className="col-12 col-md-6">
              <InfoRow
                icon={MapPin}
                label="RUTE"
                value={`${safeText(trip?.fromLocation?.name)} → ${safeText(trip?.toLocation?.name)}`}
              />
            </div>
          </>
        )}
      </div>
    </SoftCard>
  );
}

function CameraScanner({ onDetected, disabled }) {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const detectorRef = useRef(null);
  const intervalRef = useRef(null);
  const [cameraStatus, setCameraStatus] = useState("starting");
  const [cameraMessage, setCameraMessage] = useState("Menyiapkan kamera...");

  useEffect(() => {
    let isMounted = true;

    async function startCamera() {
      if (!navigator.mediaDevices?.getUserMedia) {
        setCameraStatus("unsupported");
        setCameraMessage("Browser belum mendukung kamera langsung. Gunakan input manual di bawah.");
        return;
      }

      if (!("BarcodeDetector" in window)) {
        setCameraStatus("manual-only");
        setCameraMessage(
          "Kamera bisa dibuka, tapi browser belum mendukung pembaca QR native. Gunakan input manual di bawah.",
        );
      }

      try {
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

        if ("BarcodeDetector" in window) {
          detectorRef.current = new window.BarcodeDetector({
            formats: ["qr_code", "code_128", "code_39", "ean_13"],
          });
          setCameraStatus("ready");
          setCameraMessage("Arahkan kamera ke QR / barcode.");

          intervalRef.current = window.setInterval(async () => {
            if (disabled || !detectorRef.current || !videoRef.current) return;
            if (videoRef.current.readyState < 2) return;

            try {
              const results = await detectorRef.current.detect(videoRef.current);
              const rawValue = results?.[0]?.rawValue;
              if (rawValue) onDetected(rawValue);
            } catch {
              // detector kadang gagal saat frame belum stabil, aman diabaikan.
            }
          }, 850);
        }
      } catch (error) {
        setCameraStatus("error");
        setCameraMessage(error?.message || "Kamera tidak bisa dibuka. Gunakan input manual.");
      }
    }

    startCamera();

    return () => {
      isMounted = false;
      if (intervalRef.current) window.clearInterval(intervalRef.current);
      if (streamRef.current) streamRef.current.getTracks().forEach((track) => track.stop());
    };
  }, [disabled, onDetected]);

  const isActive = ["ready", "manual-only"].includes(cameraStatus);

  return (
    <div>
      <div
        className="position-relative overflow-hidden"
        style={{
          border: "1px solid var(--airmail-pale)",
          borderRadius: 12,
          backgroundColor: "var(--airmail-ink)",
          minHeight: 340,
        }}
      >
        <video
          ref={videoRef}
          muted
          playsInline
          className="w-100 h-100"
          style={{ minHeight: 340, objectFit: "cover", opacity: isActive ? 1 : 0.24 }}
        />

        <div
          className="position-absolute top-50 start-50 translate-middle"
          style={{
            width: "min(58vw, 240px)",
            height: "min(58vw, 240px)",
            border: "2px solid rgba(255,255,255,0.88)",
            borderRadius: 14,
            boxShadow: "0 0 0 999px rgba(26,43,76,0.24)",
            pointerEvents: "none",
          }}
        />

        {!isActive && (
          <div
            className="position-absolute top-50 start-50 translate-middle text-center px-3"
            style={{ color: "white" }}
          >
            {cameraStatus === "starting" ? (
              <Loader2 size={28} className="spin mb-2" />
            ) : (
              <Camera size={30} className="mb-2" />
            )}
            <div className="body-font fw-semibold" style={{ fontSize: "0.9rem" }}>
              {cameraMessage}
            </div>
          </div>
        )}

        {isActive && (
          <div className="position-absolute start-50 translate-middle-x" style={{ bottom: 18 }}>
            <div
              className="body-font fw-semibold"
              style={{
                backgroundColor: "rgba(255,255,255,0.92)",
                color: "var(--airmail-ink)",
                borderRadius: 999,
                padding: "0.45rem 0.8rem",
                fontSize: "0.78rem",
              }}
            >
              {cameraMessage}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function ManualInput({ value, onChange, onSubmit, disabled, mode }) {
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit();
      }}
      className="mt-3"
    >
      <div className="d-flex flex-column flex-md-row gap-2">
        <div
          className="d-flex align-items-center gap-2 flex-grow-1"
          style={{
            border: "1px solid var(--airmail-pale)",
            borderRadius: 6,
            minHeight: 46,
            padding: "0 0.75rem",
            backgroundColor: "#fff",
          }}
        >
          <Keyboard size={16} color="var(--airmail-ink)" style={{ opacity: 0.55 }} />
          <input
            type="text"
            value={value}
            disabled={disabled}
            onChange={(event) => onChange(event.target.value.toUpperCase())}
            placeholder={mode === "arrival" ? "Ketik kode box / trip..." : "Ketik kode shipment..."}
            className="border-0 body-font flex-grow-1"
            style={{
              color: "var(--airmail-ink)",
              fontSize: "0.86rem",
              minWidth: 0,
              outline: "none",
              boxShadow: "none",
            }}
          />
        </div>
        <PrimaryButton
          type="submit"
          disabled={disabled || value.trim().length < 2}
          style={{ minWidth: 160 }}
        >
          <ScanLine size={16} />
          Proses Scan
        </PrimaryButton>
      </div>
    </form>
  );
}

function ResultModal({ type, title, message, detail, isSubmitting, onScanAgain, onExit }) {
  const isSuccess = type === "success";
  const Icon = isSuccess ? CheckCircle2 : XCircle;

  return (
    <ModalShell onClose={onExit} maxWidth={520}>
      <div className="p-3 p-md-4">
        <div className="text-center py-2">
          <div
            className="d-inline-flex align-items-center justify-content-center mb-3"
            style={{
              width: 62,
              height: 62,
              borderRadius: 16,
              backgroundColor: isSuccess ? "var(--airmail-pale)" : "rgba(200, 72, 42, 0.1)",
              color: isSuccess ? "var(--airmail-mid)" : "#c8482a",
            }}
          >
            <Icon size={30} />
          </div>

          <h2
            className="header-font fw-bold mb-2"
            style={{ color: "var(--airmail-ink)", fontSize: "1.12rem" }}
          >
            {title}
          </h2>
          <p
            className="body-font mb-3"
            style={{ color: "var(--airmail-ink)", opacity: 0.64, fontSize: "0.84rem" }}
          >
            {message}
          </p>

          {detail && (
            <div className="tracking-row text-start mb-3" style={{ borderRadius: 8 }}>
              <div className="tracking-code mb-1">DETAIL</div>
              <div
                className="body-font"
                style={{ color: "var(--airmail-ink)", fontSize: "0.84rem" }}
              >
                {detail}
              </div>
            </div>
          )}

          <div className="d-flex flex-column flex-md-row gap-2">
            <GhostButton onClick={onExit} disabled={isSubmitting} style={{ flex: 1 }}>
              Keluar
            </GhostButton>
            <PrimaryButton onClick={onScanAgain} disabled={isSubmitting} style={{ flex: 1 }}>
              {isSuccess ? <ScanLine size={16} /> : <RefreshCcw size={16} />}
              {isSuccess ? "Scan Lainnya" : "Ulangi"}
            </PrimaryButton>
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
          Memuat target scan...
        </span>
      </div>
    </SoftCard>
  );
}

function ErrorState({ message, onRetry, onBack }) {
  return (
    <SoftCard>
      <div className="text-center py-5">
        <AlertCircle size={30} color="#c8482a" className="mb-2" />
        <h2
          className="header-font fw-bold mb-1"
          style={{ color: "var(--airmail-ink)", fontSize: "1rem" }}
        >
          Target scan tidak bisa dimuat
        </h2>
        <p
          className="body-font mb-3"
          style={{ color: "var(--airmail-ink)", opacity: 0.62, fontSize: "0.84rem" }}
        >
          {message || "Pilih ulang target scan."}
        </p>
        <div className="d-flex flex-column flex-md-row gap-2 justify-content-center">
          <GhostButton onClick={onBack}>
            <ArrowLeft size={16} />
            Pilih Ulang
          </GhostButton>
          <PrimaryButton onClick={onRetry}>
            <RefreshCcw size={16} />
            Muat Ulang
          </PrimaryButton>
        </div>
      </div>
    </SoftCard>
  );
}

function ShipmentMiniList({ shipments }) {
  return (
    <SoftCard>
      <SectionTitle
        icon={PackageCheck}
        title="Shipment Dalam Target"
        description={`${shipments.length} shipment yang tercatat pada target scan.`}
      />
      {shipments.length === 0 ? (
        <div className="text-center py-3">
          <Package size={30} color="var(--airmail-ink)" style={{ opacity: 0.45 }} />
          <p
            className="body-font mb-0 mt-2"
            style={{ color: "var(--airmail-ink)", opacity: 0.62, fontSize: "0.84rem" }}
          >
            Belum ada shipment yang bisa ditampilkan.
          </p>
        </div>
      ) : (
        <div className="d-flex flex-column gap-2">
          {shipments.slice(0, 6).map((entry, index) => {
            const shipment = normalizeBoxShipment(entry);
            const statusMeta = getStatusMeta(shipment?.status);

            return (
              <div
                key={shipment?.id || index}
                className="tracking-row d-flex align-items-start justify-content-between gap-3"
                style={{ borderRadius: 8 }}
              >
                <div style={{ minWidth: 0 }}>
                  <div className="tracking-code mb-1">{safeText(shipment?.code)}</div>
                  <div
                    className="body-font fw-semibold text-truncate"
                    style={{ color: "var(--airmail-ink)", fontSize: "0.84rem" }}
                  >
                    {safeText(shipment?.sender_name)} → {safeText(shipment?.recipient_name)}
                  </div>
                </div>
                <span className={`status-stamp status-stamp--${statusMeta.variant}`}>
                  {statusMeta.label}
                </span>
              </div>
            );
          })}

          {shipments.length > 6 && (
            <div
              className="body-font text-center"
              style={{ color: "var(--airmail-mid)", fontSize: "0.8rem" }}
            >
              +{shipments.length - 6} shipment lainnya
            </div>
          )}
        </div>
      )}
    </SoftCard>
  );
}

export default function PicScanExecutePage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  const mode = searchParams.get("mode") || location.state?.mode || "box";
  const boxId = searchParams.get("boxId") || location.state?.box?.id || "";
  const tripId = searchParams.get("tripId") || location.state?.trip?.id || "";
  const modeMeta = getModeMeta(mode);
  const ModeIcon = modeMeta.icon;

  const initialBoxRef = useRef(location.state?.box || null);
  const initialTripRef = useRef(location.state?.trip || null);

  // eslint-disable-next-line react-hooks/refs
  const [box, setBox] = useState(initialBoxRef.current);
  // eslint-disable-next-line react-hooks/refs
  const [trip, setTrip] = useState(initialTripRef.current);
  const [shipments, setShipments] = useState([]);
  const [manualCode, setManualCode] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isFetching, setIsFetching] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successModal, setSuccessModal] = useState(null);
  const [failedModal, setFailedModal] = useState(null);

  const scanLockRef = useRef(false);

  const fetchTarget = useCallback(async () => {
    setIsFetching(true);
    setErrorMessage("");

    try {
      if (mode === "arrival") {
        if (!tripId) throw new Error("Trip belum dipilih.");

        const [tripResponse, shipmentResponse] = await Promise.allSettled([
          axiosInstance.get(`/driver-trips/${tripId}`),
          axiosInstance.get(`/driver-trips/${tripId}/shipments`),
        ]);

        if (tripResponse.status === "rejected") throw tripResponse.reason;

        const nextTrip = resolveDetail(tripResponse.value.data);
        const nextBox = nextTrip?.box || initialBoxRef.current || null;
        const nextShipments =
          shipmentResponse.status === "fulfilled"
            ? resolveShipments(shipmentResponse.value.data, nextBox?.shipments || [])
            : nextBox?.shipments || [];

        setTrip(nextTrip);
        setBox(nextBox);
        setShipments(nextShipments.filter(Boolean));
      } else {
        if (!boxId) throw new Error("Box belum dipilih.");

        const [boxResponse, shipmentResponse] = await Promise.allSettled([
          axiosInstance.get(`/boxes/${boxId}`),
          axiosInstance.get(`/boxes/${boxId}/shipments`, { params: { active_only: true } }),
        ]);

        if (boxResponse.status === "rejected") throw boxResponse.reason;

        const nextBox = resolveDetail(boxResponse.value.data);
        const nextShipments =
          shipmentResponse.status === "fulfilled"
            ? resolveShipments(shipmentResponse.value.data, nextBox?.shipments || [])
            : nextBox?.shipments || [];

        setBox(nextBox);
        setShipments(nextShipments.filter(Boolean));
      }
    } catch (error) {
      setErrorMessage(getErrorMessage(error, "Gagal memuat target scan."));
    } finally {
      setIsLoading(false);
      setIsFetching(false);
    }
  }, [boxId, mode, tripId]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchTarget();
  }, [fetchTarget]);

  const expectedArrivalCodes = useMemo(() => {
    return [box?.code, trip?.code].filter(Boolean).map((item) => String(item).trim().toUpperCase());
  }, [box?.code, trip?.code]);

  async function processBoxScan(rawCode) {
    const shipmentCode = String(rawCode || "")
      .trim()
      .toUpperCase();
    if (!shipmentCode || !box?.id) return;

    const response = await axiosInstance.post(`/boxes/${box.id}/scan-shipment`, {
      shipment_code: shipmentCode,
      notes: "Shipment dimasukkan ke box dari halaman Scan Cepat PIC.",
    });

    await fetchTarget();

    const result = response.data?.data;
    setSuccessModal({
      title: "Scan Berhasil",
      message: response.data?.message || "Shipment berhasil dimasukkan ke box.",
      detail: `${shipmentCode} → ${box.code}`,
      data: result,
    });
  }

  async function processArrivalScan(rawCode) {
    const scannedCode = String(rawCode || "")
      .trim()
      .toUpperCase();
    if (!scannedCode || !trip?.id) return;

    if (expectedArrivalCodes.length > 0 && !expectedArrivalCodes.includes(scannedCode)) {
      throw new Error(`Kode ${scannedCode} tidak sesuai dengan target box/trip yang dipilih.`);
    }

    if (!["arrived", "completed"].includes(trip.status)) {
      await axiosInstance.post(`/driver-trips/${trip.id}/arrive`, {
        notes: `Trip dikonfirmasi tiba melalui scan ${scannedCode}.`,
      });
    }

    await axiosInstance.post(`/driver-trips/${trip.id}/unload`, {
      unload_all: true,
      notes: `Box ${box?.code || scannedCode} discan PIC di lokasi tujuan. Semua shipment dikeluarkan dari box.`,
    });

    await fetchTarget();

    setSuccessModal({
      title: "Scan Berhasil",
      message: "Box berhasil dikonfirmasi sampai dan shipment sudah dikeluarkan di lokasi tujuan.",
      detail: `${box?.code || scannedCode} · ${trip?.code || "Trip"}`,
    });
  }

  const handleDetected = useCallback(
    async (rawCode) => {
      if (scanLockRef.current || isSubmitting || successModal || failedModal) return;

      const code = String(rawCode || "").trim();
      if (code.length < 2) return;

      scanLockRef.current = true;
      setIsSubmitting(true);
      setManualCode(code.toUpperCase());

      try {
        if (mode === "arrival") await processArrivalScan(code);
        else await processBoxScan(code);
      } catch (error) {
        setFailedModal({
          title: "Scan Gagal",
          message: getErrorMessage(error, "Kode tidak bisa diproses."),
          detail: code.toUpperCase(),
        });
      } finally {
        setIsSubmitting(false);
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      failedModal,
      isSubmitting,
      mode,
      successModal,
      trip?.id,
      box?.id,
      // eslint-disable-next-line react-hooks/use-memo, react-hooks/exhaustive-deps
      expectedArrivalCodes.join("|"),
    ],
  );

  function handleManualSubmit() {
    handleDetected(manualCode);
  }

  function handleScanAgain() {
    setSuccessModal(null);
    setFailedModal(null);
    setManualCode("");
    window.setTimeout(() => {
      scanLockRef.current = false;
    }, 450);
  }

  function handleExit() {
    navigate(mode === "arrival" ? "/pic/incoming-box" : "/pic/boxes");
  }

  function handleChangeTarget() {
    navigate("/pic/scan");
  }

  const isScanDisabled =
    isSubmitting ||
    Boolean(successModal) ||
    Boolean(failedModal) ||
    isLoading ||
    Boolean(errorMessage);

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
              <button
                type="button"
                onClick={() => navigate(-1)}
                className="btn d-inline-flex align-items-center gap-2 fw-semibold mb-2"
                style={{
                  border: "1px solid var(--airmail-pale)",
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
                style={{ color: "var(--airmail-ink)", opacity: 0.65, fontSize: "0.8rem" }}
              >
                Pure scan page {isFetching && !isLoading ? "· memperbarui..." : ""}
              </p>

              <div className="d-flex align-items-center gap-2 flex-wrap">
                <h1
                  className="header-font fw-bold mb-0"
                  style={{ color: "var(--airmail-ink)", fontSize: "1.35rem" }}
                >
                  {modeMeta.label}
                </h1>
                <span className="status-stamp status-stamp--transit">{modeMeta.badge}</span>
              </div>
            </div>

            <div
              className="d-none d-md-flex align-items-center justify-content-center"
              style={{
                width: 44,
                height: 44,
                borderRadius: 10,
                backgroundColor: "var(--airmail-pale)",
                color: "var(--airmail-ink)",
              }}
            >
              <ModeIcon size={22} />
            </div>
          </div>

          {isLoading && <LoadingState />}

          {!isLoading && errorMessage && (
            <ErrorState message={errorMessage} onRetry={fetchTarget} onBack={handleChangeTarget} />
          )}

          {!isLoading && !errorMessage && (
            <div className="row g-4">
              <div className="col-12 col-xl-8">
                <div className="d-flex flex-column gap-3">
                  <TargetSummary
                    mode={mode}
                    box={box}
                    trip={trip}
                    shipments={shipments}
                    onChange={handleChangeTarget}
                  />

                  <SoftCard>
                    <SectionTitle
                      icon={QrCode}
                      title="Area Scan"
                      description={
                        mode === "arrival"
                          ? "Scan QR box yang datang. Jika kamera tidak support, ketik kode box/trip manual."
                          : "Scan QR shipment. Jika kamera tidak support, ketik kode shipment manual."
                      }
                    />

                    <CameraScanner onDetected={handleDetected} disabled={isScanDisabled} />
                    <ManualInput
                      value={manualCode}
                      onChange={setManualCode}
                      onSubmit={handleManualSubmit}
                      disabled={isSubmitting}
                      mode={mode}
                    />

                    {isSubmitting && (
                      <div
                        className="d-flex align-items-center gap-2 mt-3 body-font"
                        style={{ color: "var(--airmail-ink)", opacity: 0.68, fontSize: "0.84rem" }}
                      >
                        <Loader2 size={16} className="spin" />
                        Memproses hasil scan...
                      </div>
                    )}
                  </SoftCard>
                </div>
              </div>

              <div className="col-12 col-xl-4">
                <div className="position-sticky" style={{ top: 24 }}>
                  <ShipmentMiniList shipments={shipments} />

                  <SoftCard
                    className="mt-3"
                    style={{ backgroundColor: "rgba(234, 241, 251, 0.45)" }}
                  >
                    <div className="d-flex align-items-center gap-2 mb-2">
                      <ScanLine size={16} color="var(--airmail-ink)" />
                      <div className="tracking-code">CATATAN SCAN</div>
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
                      {mode === "arrival"
                        ? "Untuk incoming, kode yang valid adalah kode box atau kode trip dari target yang dipilih."
                        : "Untuk masuk ke box, kode yang diproses adalah kode shipment. Pastikan target box masih open."}
                    </p>
                  </SoftCard>
                </div>
              </div>
            </div>
          )}
        </div>

        {successModal && (
          <ResultModal
            type="success"
            title={successModal.title}
            message={successModal.message}
            detail={successModal.detail}
            isSubmitting={isSubmitting}
            onScanAgain={handleScanAgain}
            onExit={handleExit}
          />
        )}

        {failedModal && (
          <ResultModal
            type="danger"
            title={failedModal.title}
            message={failedModal.message}
            detail={failedModal.detail}
            isSubmitting={isSubmitting}
            onScanAgain={handleScanAgain}
            onExit={handleExit}
          />
        )}
      </div>
    </MainLayout>
  );
}
