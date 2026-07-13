
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Box,
  CalendarDays,
  CheckCircle2,
  Clock3,
  FileText,
  Inbox,
  Loader2,
  MapPin,
  Package,
  PackageCheck,
  QrCode,
  ScanLine,
  Truck,
  UserRound,
  XCircle,
  ListChecks,
  X,
} from "lucide-react";

import MainLayout from "@/layouts/MainLayout";
import Greeting from "@/features/dashboard/components/Greeting";
import { NAV_ITEMS_PIC } from "@/lib/constants/navPic";
import axiosInstance from "@/lib/api/axiosInstance";

function safeText(value, fallback = "-") {
  if (value === null || value === undefined || value === "") return fallback;
  return value;
}

function normalizeCode(value) {
  return String(value || "")
    .trim()
    .toUpperCase();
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
      label: "Dalam Perjalanan",
      variant: "transit",
      icon: Truck,
      description: "Driver sedang membawa box menuju lokasi tujuan.",
    },
    arrived: {
      label: "Sampai Lokasi",
      variant: "transit",
      icon: MapPin,
      description: "Trip sudah sampai lokasi dan siap proses scan box.",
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
    open: { label: "Open", variant: "pending", icon: Box, description: "Box masih open." },
    locked: { label: "Terkunci", variant: "pending", icon: Box, description: "Box sudah dikunci." },
    picked_up: {
      label: "Dibawa",
      variant: "transit",
      icon: Truck,
      description: "Box sedang dibawa.",
    },
    boxed: {
      label: "Dalam Box",
      variant: "transit",
      icon: Package,
      description: "Shipment ada di box.",
    },
    at_location: {
      label: "Di Lokasi",
      variant: "pending",
      icon: MapPin,
      description: "Shipment berada di lokasi.",
    },
    in_transit: {
      label: "Transit",
      variant: "transit",
      icon: Truck,
      description: "Shipment dalam perjalanan.",
    },
  };

  return (
    map[normalizedStatus] || {
      label: normalizedStatus.replaceAll("_", " ") || "Tidak Diketahui",
      variant: "pending",
      icon: Clock3,
      description: "Status belum dikenali oleh tampilan.",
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

function resolveDetailResponse(payload) {
  return payload?.data || payload || null;
}

function resolveShipmentsResponse(payload, trip) {
  const data = payload?.data ?? payload;

  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.shipments)) return data.shipments;
  if (Array.isArray(data?.currentShipments)) return data.currentShipments;
  if (Array.isArray(data?.rows)) return data.rows;

  if (Array.isArray(data?.box_shipments)) {
    return data.box_shipments.map((item) => ({
      ...item.shipment,
      boxShipment: item,
      added_at: item.added_at,
      removed_at: item.removed_at,
      addedBy: item.addedBy,
    }));
  }

  if (Array.isArray(trip?.currentShipments)) return trip.currentShipments;

  if (Array.isArray(trip?.box?.boxShipments)) {
    return trip.box.boxShipments.map((item) => ({
      ...item.shipment,
      boxShipment: item,
      added_at: item.added_at,
      removed_at: item.removed_at,
      addedBy: item.addedBy,
    }));
  }

  return [];
}

// Tries every response shape the /boxes/:boxId/shipments endpoint might
// return: { data: { box_shipments: [...] } }, { data: { rows: [...] } },
// { data: [...] }, or a bare array. Previously this only accepted the
// first shape, so any other shape silently resolved to an empty list and
// the "Daftar Shipment" modal looked empty even when the box had shipments.
function getBoxShipmentsFromResponse(payload) {
  const data = payload?.data ?? payload;

  if (Array.isArray(data?.box_shipments)) return data.box_shipments;
  if (Array.isArray(data?.rows)) return data.rows;
  if (Array.isArray(data?.data)) return data.data;
  if (Array.isArray(data)) return data;

  return [];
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

function InfoRow({ icon: Icon, label, value }) {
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

function ModalShell({ children, maxWidth = 500, onClose }) {
  return (
    <div
      className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center"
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
          border: "1px solid #c3c6d6",
          overflow: "hidden",
        }}
      >
        <div className="airmail-stripe" style={{ height: 6 }} />
        {children}
      </div>
    </div>
  );
}

function Toast({ toast, onClose }) {
  if (!toast) return null;

  return (
    <div
      className="position-fixed start-50 translate-middle-x"
      style={{ bottom: 86, zIndex: 1100, width: "min(92vw, 420px)" }}
    >
      <div
        className="d-flex align-items-start gap-2 bg-white"
        style={{
          border: "1px solid #c3c6d6",
          borderLeft: `4px solid ${toast.variant === "danger" ? "#c8482a" : "var(--airmail-mid)"}`,
          borderRadius: 8,
          padding: "0.9rem",
          boxShadow: "0 12px 24px rgba(26,43,76,0.12)",
        }}
      >
        {toast.variant === "danger" ? (
          <AlertCircle size={18} color="#c8482a" />
        ) : (
          <CheckCircle2 size={18} color="var(--airmail-mid)" />
        )}
        <div className="flex-grow-1" style={{ minWidth: 0 }}>
          <div className="body-font fw-semibold mb-1" style={{ color: "var(--airmail-ink)", fontSize: "0.86rem" }}>
            {toast.title}
          </div>
          <div className="body-font" style={{ color: "var(--airmail-ink)", opacity: 0.64, fontSize: "0.78rem" }}>
            {toast.message}
          </div>
        </div>
        <button type="button" onClick={onClose} className="btn p-0" style={{ color: "var(--airmail-ink)" }}>
          <XCircle size={16} />
        </button>
      </div>
    </div>
  );
}

function ConfirmArriveModal({ trip, isSubmitting, onClose, onConfirm }) {
  return (
    <ModalShell maxWidth={460}>
      <div className="p-3 p-md-4">
        <SectionTitle
          icon={MapPin}
          title="Konfirmasi Sampai Lokasi"
          description="Trip akan ditandai sudah sampai di lokasi tujuan PIC."
        />

        <div className="tracking-row mb-3">
          <div className="tracking-code mb-1">TRIP</div>
          <div className="body-font fw-semibold" style={{ color: "var(--airmail-ink)", fontSize: "0.86rem" }}>
            {safeText(trip?.code)} · {safeText(trip?.box?.code)}
          </div>
        </div>

        <div className="d-flex gap-2">
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="btn flex-fill fw-semibold"
            style={{
              border: "1px solid #c3c6d6",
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
            onClick={onConfirm}
            disabled={isSubmitting}
            className="btn flex-fill d-flex align-items-center justify-content-center gap-2 fw-semibold"
            style={{
              backgroundColor: "var(--airmail-mid)",
              color: "var(--airmail-white)",
              borderRadius: 6,
              border: "none",
              minHeight: 44,
              fontSize: "0.84rem",
              opacity: isSubmitting ? 0.7 : 1,
            }}
          >
            {isSubmitting ? <Loader2 size={16} className="spin" /> : <CheckCircle2 size={16} />}
            Ya, Sampai
          </button>
        </div>
      </div>
    </ModalShell>
  );
}

function ScanBoxModal({ trip, isSubmitting, onClose, onSubmit }) {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const detectorRef = useRef(null);
  const intervalRef = useRef(null);

  const [boxCode, setBoxCode] = useState(() => trip?.box?.code || "");
  const [cameraState, setCameraState] = useState("idle");
  const [scanError, setScanError] = useState("");

  const expectedCode = trip?.box?.code || "";

  const stopCamera = useCallback(() => {
    if (intervalRef.current) {
      window.clearInterval(intervalRef.current);
      intervalRef.current = null;
    }

    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }

    setCameraState("idle");
  }, []);

  useEffect(() => {
    return () => stopCamera();
  }, [stopCamera]);

  async function startCamera() {
    setScanError("");

    if (!navigator.mediaDevices?.getUserMedia) {
      setScanError("Browser belum mendukung akses kamera. Masukkan kode box manual.");
      return;
    }

    if (!window.BarcodeDetector) {
      setScanError("BarcodeDetector belum tersedia di browser ini. Masukkan kode box manual.");
      return;
    }

    try {
      setCameraState("starting");
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
      });
      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }

      detectorRef.current = new window.BarcodeDetector({
        formats: ["qr_code", "code_128", "code_39"],
      });
      setCameraState("running");

      intervalRef.current = window.setInterval(async () => {
        if (!videoRef.current || !detectorRef.current) return;

        try {
          const codes = await detectorRef.current.detect(videoRef.current);
          const firstValue = codes?.[0]?.rawValue;

          if (firstValue) {
            setBoxCode(firstValue);
            stopCamera();
          }
        } catch {
          // Kamera tetap berjalan. Error detection sesaat tidak perlu ditampilkan.
        }
      }, 700);
    } catch (error) {
      setScanError(error?.message || "Gagal membuka kamera. Masukkan kode box manual.");
      setCameraState("idle");
    }
  }

  function handleCheck() {
    const inputCode = normalizeCode(boxCode);
    const targetCode = normalizeCode(expectedCode);

    if (!inputCode) {
      setScanError("Kode box wajib diisi atau discan dulu.");
      return;
    }

    if (targetCode && inputCode !== targetCode) {
      setScanError(`Kode box tidak cocok. Yang dibawa trip ini adalah ${expectedCode}.`);
      return;
    }

    setScanError("");
    onSubmit(boxCode);
  }

  return (
    <ModalShell maxWidth={520}>
      <div className="p-3 p-md-4">
        <div className="d-flex align-items-start justify-content-between gap-3 mb-3">
          <SectionTitle
            icon={ScanLine}
            title="Scan Box"
            description="Scan QR box yang dibawa driver untuk mengeluarkan seluruh shipment dari box."
          />

          <button
            type="button"
            onClick={() => {
              stopCamera();
              onClose();
            }}
            disabled={isSubmitting}
            className="btn d-flex align-items-center justify-content-center"
            style={{
              width: 34,
              height: 34,
              borderRadius: 6,
              border: "1px solid #c3c6d6",
              color: "var(--airmail-ink)",
            }}
          >
            <XCircle size={16} />
          </button>
        </div>

        <div
          className="d-flex align-items-center justify-content-center mb-3"
          style={{
            border: "1px dashed var(--airmail-mid)",
            borderRadius: 10,
            minHeight: 220,
            backgroundColor: "rgba(234, 241, 251, 0.35)",
            overflow: "hidden",
          }}
        >
          {cameraState === "running" || cameraState === "starting" ? (
            <video ref={videoRef} playsInline muted style={{ width: "100%", maxHeight: 260, objectFit: "cover" }} />
          ) : (
            <div className="text-center px-3">
              <QrCode size={76} color="var(--airmail-ink)" strokeWidth={1.55} />
              <div className="tracking-code mt-2">{safeText(expectedCode, "BOX QR")}</div>
            </div>
          )}
        </div>

        <div className="row g-2 mb-3">
          <div className="col-12 col-md">
            <input
              type="text"
              value={boxCode}
              onChange={(event) => setBoxCode(event.target.value)}
              placeholder="Masukkan / hasil scan kode box"
              className="form-control body-font"
              style={{
                border: "1px solid #c3c6d6",
                borderRadius: 6,
                minHeight: 44,
                color: "var(--airmail-ink)",
                fontSize: "0.86rem",
              }}
            />
          </div>

          <div className="col-12 col-md-auto">
            <button
              type="button"
              onClick={cameraState === "running" ? stopCamera : startCamera}
              disabled={isSubmitting || cameraState === "starting"}
              className="btn w-100 d-flex align-items-center justify-content-center gap-2 fw-semibold"
              style={{
                border: "1px solid #c3c6d6",
                color: "var(--airmail-ink)",
                borderRadius: 6,
                minHeight: 44,
                fontSize: "0.84rem",
              }}
            >
              {cameraState === "starting" ? <Loader2 size={15} className="spin" /> : <ScanLine size={15} />}
              {cameraState === "running" ? "Stop" : "Kamera"}
            </button>
          </div>
        </div>

        {scanError && (
          <div
            className="body-font mb-3"
            style={{
              color: "#c8482a",
              backgroundColor: "rgba(200,72,42,0.06)",
              borderRadius: 8,
              padding: "0.75rem",
              fontSize: "0.8rem",
            }}
          >
            {scanError}
          </div>
        )}

        <div className="d-flex gap-2">
          <button
            type="button"
            onClick={() => {
              stopCamera();
              onClose();
            }}
            disabled={isSubmitting}
            className="btn flex-fill fw-semibold"
            style={{
              border: "1px solid #c3c6d6",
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
            onClick={handleCheck}
            disabled={isSubmitting}
            className="btn flex-fill d-flex align-items-center justify-content-center gap-2 fw-semibold"
            style={{
              backgroundColor: "var(--airmail-mid)",
              color: "var(--airmail-white)",
              borderRadius: 6,
              border: "none",
              minHeight: 44,
              fontSize: "0.84rem",
              opacity: isSubmitting ? 0.7 : 1,
            }}
          >
            {isSubmitting ? <Loader2 size={16} className="spin" /> : <PackageCheck size={16} />}
            Scan Box
          </button>
        </div>
      </div>
    </ModalShell>
  );
}

function ScanSuccessModal({ boxCode, onClose, onScanAgain }) {
  return (
    <ModalShell maxWidth={430}>
      <div className="p-3 p-md-4 text-center">
        <div
          className="d-inline-flex align-items-center justify-content-center mb-3"
          style={{
            width: 58,
            height: 58,
            borderRadius: 14,
            backgroundColor: "var(--airmail-pale)",
            color: "var(--airmail-ink)",
          }}
        >
          <CheckCircle2 size={28} />
        </div>

        <h2 className="header-font fw-bold mb-2" style={{ color: "var(--airmail-ink)", fontSize: "1.08rem" }}>
          Box Berhasil Discan
        </h2>

        <p className="body-font mb-3" style={{ color: "var(--airmail-ink)", opacity: 0.62, fontSize: "0.84rem" }}>
          Shipment di dalam box <strong>{safeText(boxCode)}</strong> sudah diproses untuk dikeluarkan di lokasi tujuan.
        </p>

        <div className="d-flex gap-2">
          <button
            type="button"
            onClick={onClose}
            className="btn flex-fill fw-semibold"
            style={{
              border: "1px solid #c3c6d6",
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
            onClick={onScanAgain}
            className="btn flex-fill d-flex align-items-center justify-content-center gap-2 fw-semibold"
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
            Scan Lagi
          </button>
        </div>
      </div>
    </ModalShell>
  );
}

function BoxCard({
  box,
  shipments,
  onScan,
  onShowShipments,
  isCompleted,
}) {
  const boxStatusMeta = getStatusMeta(box?.status);
  const BoxIcon = boxStatusMeta.icon;
  const qrUrl = resolveAssetUrl(box?.img_qrcode_url);

  return (
    <SoftCard>
      <div className="d-flex flex-column flex-md-row align-items-md-start justify-content-between gap-3 mb-3">
        <div className="d-flex align-items-start gap-3">
          <div
            className="d-flex align-items-center justify-content-center flex-shrink-0"
            style={{
              width: 46,
              height: 46,
              borderRadius: 8,
              backgroundColor: "var(--airmail-pale)",
              color: "var(--airmail-ink)",
            }}
          >
            <BoxIcon size={22} />
          </div>

          <div style={{ minWidth: 0 }}>
            <div className="tracking-code mb-1">BOX DIBAWA</div>
            <h2 className="header-font fw-bold mb-1" style={{ color: "var(--airmail-ink)", fontSize: "1.05rem" }}>
              {safeText(box?.code, "Box belum tersedia")}
            </h2>
            <p className="body-font mb-0" style={{ color: "var(--airmail-ink)", opacity: 0.62, fontSize: "0.8rem" }}>
              {safeText(box?.location?.name)} · {formatDate(box?.box_date)}
            </p>
          </div>
        </div>

        <span className={`status-stamp status-stamp--${boxStatusMeta.variant}`}>{boxStatusMeta.label}</span>
      </div>

      <div className="row g-3 align-items-stretch">
        <div className="col-12 col-md-4">
          <div
            className="d-flex align-items-center justify-content-center h-100"
            style={{
              minHeight: 170,
              border: "1px dashed var(--airmail-mid)",
              borderRadius: 10,
              backgroundColor: "rgba(234,241,251,0.35)",
            }}
          >
            {qrUrl ? (
              <img
                src={qrUrl}
                alt={`QR ${box?.code || "box"}`}
                style={{ width: 140, height: 140, objectFit: "contain" }}
              />
            ) : (
              <div className="text-center">
                <QrCode size={70} color="var(--airmail-ink)" strokeWidth={1.55} />
                <div className="tracking-code mt-2">{safeText(box?.code)}</div>
              </div>
            )}
          </div>
        </div>

        <div className="col-12 col-md-8">
          <div className="row g-2 h-100">
            <div className="col-6">
              <InfoRow icon={Package} label="SHIPMENT" value={`${shipments.length} kiriman`} />
            </div>
            <div className="col-6">
              <InfoRow icon={CalendarDays} label="LOCKED" value={formatDate(box?.locked_at)} />
            </div>
            <div className="col-12">
              <InfoRow icon={FileText} label="CATATAN BOX" value={box?.notes || "Tidak ada catatan."} />
            </div>
          </div>
        </div>
      </div>

      <div className="d-flex flex-column flex-md-row gap-2 mt-3">
        <button
          type="button"
          onClick={onShowShipments}
          disabled={!box?.id}
          className="btn d-flex align-items-center justify-content-center gap-2 fw-semibold"
          style={{
            border: "1px solid #c3c6d6",
            color: "var(--airmail-ink)",
            borderRadius: 6,
            minHeight: 46,
            fontSize: "0.86rem",
            opacity: box?.id ? 1 : 0.55,
            flex: 1,
          }}
        >
          <ListChecks size={16} />
          {isCompleted
            ? "Riwayat Shipment"
            : "Daftar Shipment"}
        </button>

        <button
          type="button"
          onClick={onScan}
          className="btn d-flex align-items-center justify-content-center gap-2 fw-semibold"
          style={{
            backgroundColor: "var(--airmail-mid)",
            color: "var(--airmail-white)",
            borderRadius: 6,
            border: "none",
            minHeight: 46,
            fontSize: "0.86rem",
            flex: 1,
          }}
        >
          <ScanLine size={16} />
          Scan Box
        </button>
      </div>
    </SoftCard>
  );
}

function ShipmentRow({ shipment, onClick }) {
  const statusMeta = getStatusMeta(shipment?.status);

  return (
    <button
      type="button"
      onClick={onClick}
      className="tracking-row w-100 text-start border-0"
      style={{ backgroundColor: "#fff", borderRadius: 8, padding: "0.95rem" }}
    >
      <div className="d-flex align-items-start justify-content-between gap-3">
        <div style={{ minWidth: 0 }}>
          <div className="tracking-code mb-1">{safeText(shipment?.code)}</div>
          <div className="body-font fw-semibold mb-1" style={{ color: "var(--airmail-ink)", fontSize: "0.86rem" }}>
            {safeText(shipment?.sender_name)} → {safeText(shipment?.recipient_name)}
          </div>
          <div
            className="body-font d-flex align-items-center gap-1"
            style={{ color: "var(--airmail-ink)", opacity: 0.62, fontSize: "0.78rem" }}
          >
            <MapPin size={14} />
            Tujuan: {safeText(shipment?.destinationLocation?.name || shipment?.destination_location)}
          </div>
        </div>

        <span className={`status-stamp status-stamp--${statusMeta.variant}`}>{statusMeta.label}</span>
      </div>
    </button>
  );
}

function ShipmentListModal({
  trip,
  box,
  shipments,
  isLoading,
  errorMessage,
  onClose,
  onRetry,
}) {
  const statusMeta = getStatusMeta(trip?.status);

  const isCompleted =
    String(trip?.status || "").toLowerCase() === "completed";

  return (
    <ModalShell maxWidth={820} onClose={onClose}>
      <div
        className="p-3 p-md-4"
        style={{
          overflowY: "auto",
          maxHeight: "calc(92vh - 6px)",
        }}
      >
        <ModalHeader
          icon={isCompleted ? CheckCircle2 : ListChecks}
          title={
            isCompleted
              ? "Riwayat Shipment Box"
              : "Daftar Shipment Incoming"
          }
          description={
            isCompleted
              ? `Trip telah selesai. Berikut shipment yang sebelumnya dibawa dan sudah dikeluarkan dari box ${safeText(
                box?.code,
              )}.`
              : `Shipment yang sedang dibawa dalam box ${safeText(
                box?.code,
              )}.`
          }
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
            <InfoRow
              label="STATUS TRIP"
              value={statusMeta.label}
            />
          </div>
        </div>

        {isCompleted && !isLoading && !errorMessage && (
          <div
            className="d-flex align-items-start gap-2 mb-3"
            style={{
              padding: "0.85rem",
              borderRadius: 8,
              border: "1px solid rgba(46, 125, 90, 0.22)",
              backgroundColor: "rgba(46, 125, 90, 0.06)",
            }}
          >
            <CheckCircle2
              size={18}
              color="#2e7d5a"
              className="flex-shrink-0 mt-1"
            />

            <div>
              <div
                className="body-font fw-semibold mb-1"
                style={{
                  color: "#2e7d5a",
                  fontSize: "0.84rem",
                }}
              >
                Box telah selesai diproses
              </div>

              <p
                className="body-font mb-0"
                style={{
                  color: "var(--airmail-ink)",
                  opacity: 0.65,
                  fontSize: "0.78rem",
                }}
              >
                Daftar berikut merupakan riwayat shipment yang
                telah dikeluarkan dari box di lokasi tujuan.
              </p>
            </div>
          </div>
        )}

        {isLoading && (
          <div className="d-flex align-items-center justify-content-center gap-2 py-4">
            <Loader2 size={18} className="spin" />

            <span
              className="body-font"
              style={{
                color: "var(--airmail-ink)",
                fontSize: "0.84rem",
              }}
            >
              Memuat shipment...
            </span>
          </div>
        )}

        {!isLoading && errorMessage && (
          <div className="tracking-row">
            <div className="d-flex align-items-start gap-2">
              <AlertCircle
                size={18}
                color="#c8482a"
                className="mt-1"
              />

              <div>
                <div
                  className="body-font fw-semibold mb-1"
                  style={{
                    color: "#c8482a",
                    fontSize: "0.86rem",
                  }}
                >
                  Gagal memuat shipment
                </div>

                <p
                  className="body-font mb-3"
                  style={{
                    color: "var(--airmail-ink)",
                    opacity: 0.65,
                    fontSize: "0.82rem",
                  }}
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

        {!isLoading &&
          !errorMessage &&
          shipments.length === 0 && (
            <div className="text-center py-4">
              {isCompleted ? (
                <CheckCircle2
                  size={36}
                  color="var(--airmail-ink)"
                  style={{ opacity: 0.45 }}
                />
              ) : (
                <Package
                  size={36}
                  color="var(--airmail-ink)"
                  style={{ opacity: 0.45 }}
                />
              )}

              <h2
                className="header-font fw-bold mt-3 mb-1"
                style={{
                  color: "var(--airmail-ink)",
                  fontSize: "1rem",
                }}
              >
                {isCompleted
                  ? "Riwayat shipment tidak ditemukan"
                  : "Belum ada shipment dalam box"}
              </h2>

              <p
                className="body-font mb-0"
                style={{
                  color: "var(--airmail-ink)",
                  opacity: 0.62,
                  fontSize: "0.84rem",
                }}
              >
                {isCompleted
                  ? "Trip sudah selesai, tetapi data shipment yang sebelumnya dibawa belum tersedia."
                  : "Box ini belum memiliki shipment aktif."}
              </p>
            </div>
          )}

        {!isLoading &&
          !errorMessage &&
          shipments.length > 0 && (
            <div className="d-flex flex-column gap-2">
              {shipments.map((entry, index) => {
                const shipment =
                  normalizeBoxShipment(entry);

                const shipmentStatusMeta =
                  getShipmentStatusMeta(shipment.status);

                const removedAt =
                  entry?.removed_at ||
                  entry?.boxShipment?.removed_at ||
                  shipment?.removed_at ||
                  null;

                const isRemoved = Boolean(removedAt);

                return (
                  <div
                    key={entry.id || shipment.id || index}
                    className="tracking-row"
                  >
                    <div className="d-flex align-items-start justify-content-between gap-3">
                      <div style={{ minWidth: 0 }}>
                        <div className="tracking-code mb-1">
                          {safeText(
                            shipment.code,
                            `SHIPMENT-${index + 1}`,
                          )}
                        </div>

                        <div
                          className="body-font fw-semibold text-truncate"
                          style={{
                            color: "var(--airmail-ink)",
                            fontSize: "0.86rem",
                          }}
                        >
                          {safeText(shipment.sender_name)}
                          {" → "}
                          {safeText(
                            shipment.recipient_name,
                          )}
                        </div>

                        <div
                          className="body-font mt-1"
                          style={{
                            color: "var(--airmail-ink)",
                            opacity: 0.58,
                            fontSize: "0.76rem",
                          }}
                        >
                          {isRemoved ? (
                            <>
                              Dikeluarkan dari box:{" "}
                              {formatDate(removedAt)}
                            </>
                          ) : (
                            <>
                              Dimasukkan ke box:{" "}
                              {formatDate(
                                entry?.added_at ||
                                shipment?.added_at,
                              )}
                              {" · "}
                              {entry?.addedBy?.name ||
                                shipment?.addedBy?.name ||
                                "-"}
                            </>
                          )}
                        </div>
                      </div>

                      <span
                        className={`status-stamp status-stamp--${isRemoved
                          ? "done"
                          : shipmentStatusMeta.variant
                          }`}
                      >
                        {isRemoved
                          ? "Sudah Dikeluarkan"
                          : shipmentStatusMeta.label}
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
          Memuat detail trip...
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
          Gagal memuat detail incoming box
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

export default function PicIncomingBoxDetailPage() {
  const navigate = useNavigate();
  const { id } = useParams();

  const [trip, setTrip] = useState(null);
  const [shipments, setShipments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isFetching, setIsFetching] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [confirmArriveOpen, setConfirmArriveOpen] = useState(false);
  const [scanOpen, setScanOpen] = useState(false);
  const [scanSuccess, setScanSuccess] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [toast, setToast] = useState(null);

  // State khusus modal "Daftar Shipment" yang mengambil data langsung
  // dari endpoint box (GET /boxes/:boxId/shipments), pakai box.id asli -
  // BUKAN id trip driver yang ada di URL.
  const [shipmentModalOpen, setShipmentModalOpen] = useState(false);
  const [boxShipments, setBoxShipments] = useState([]);
  const [isShipmentListLoading, setIsShipmentListLoading] = useState(false);
  const [shipmentListError, setShipmentListError] = useState("");

  const showToast = useCallback((nextToast) => {
    setToast(nextToast);
    window.setTimeout(() => setToast(null), 3600);
  }, []);

  const fetchDetail = useCallback(async () => {
    setErrorMessage("");
    setIsFetching(true);

    try {
      const [tripResponse, shipmentResponse] = await Promise.allSettled([
        axiosInstance.get(`/driver-trips/${id}`),
        axiosInstance.get(`/driver-trips/${id}/shipments`),
      ]);

      if (tripResponse.status === "rejected") {
        throw tripResponse.reason;
      }

      const nextTrip = resolveDetailResponse(tripResponse.value.data);
      const nextShipments =
        shipmentResponse.status === "fulfilled"
          ? resolveShipmentsResponse(shipmentResponse.value.data, nextTrip)
          : resolveShipmentsResponse(null, nextTrip);

      setTrip(nextTrip);
      setShipments(nextShipments.filter(Boolean));
    } catch (error) {
      setErrorMessage(error?.response?.data?.message || error?.message || "Gagal memuat data.");
      setTrip(null);
      setShipments([]);
    } finally {
      setIsLoading(false);
      setIsFetching(false);
    }
  }, [id]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchDetail();
  }, [fetchDetail]);

  async function handleArrive() {
    setIsSubmitting(true);

    try {
      await axiosInstance.post(`/driver-trips/${id}/arrive`, {
        notes: "Trip ditandai sampai lokasi oleh PIC tujuan.",
      });

      setConfirmArriveOpen(false);
      await fetchDetail();
      showToast({
        variant: "success",
        title: "Trip ditandai sampai",
        message: "Status trip berhasil diperbarui menjadi sampai lokasi.",
      });
    } catch (error) {
      showToast({
        variant: "danger",
        title: "Gagal konfirmasi sampai",
        message: error?.response?.data?.message || error?.message || "Silakan coba lagi.",
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleScanBox(boxCode) {
    setIsSubmitting(true);

    try {
      await axiosInstance.post(`/driver-trips/${id}/unload`, {
        unload_all: true,
        notes: `Box ${boxCode} discan PIC di lokasi tujuan. Semua shipment dikeluarkan dari box.`,
      });

      const completeTrips = await axiosInstance.post(`/driver-trips/${id}/complete`);
      console.log(completeTrips);

      setScanOpen(false);
      setScanSuccess(boxCode);
      await fetchDetail();
    } catch (error) {
      showToast({
        variant: "danger",
        title: "Gagal scan box",
        message: error?.response?.data?.message || error?.message || "Silakan coba lagi.",
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  const loadBoxShipments = useCallback(async () => {
    const boxId = trip?.box?.id;

    if (!boxId) {
      setShipmentListError("Box belum tersedia pada trip ini.");
      setBoxShipments([]);
      return;
    }

    setShipmentListError("");
    setIsShipmentListLoading(true);

    try {
      const isCompleted =
        String(trip?.status || "").toLowerCase() === "completed";

      const response = await axiosInstance.get(`/boxes/${boxId}/shipments`, {
        params: {
          active_only: !isCompleted,
        },
      });

      const rows = getBoxShipmentsFromResponse(response.data);

      setBoxShipments(rows);
    } catch (error) {
      setShipmentListError(error?.response?.data?.message || error?.message || "Gagal mengambil daftar shipment.");
      setBoxShipments([]);
    } finally {
      setIsShipmentListLoading(false);
    }
  }, [trip]);

  function openShipmentList() {
    setShipmentModalOpen(true);
    loadBoxShipments();
  }

  function closeShipmentList() {
    setShipmentModalOpen(false);
  }

  const statusMeta = getStatusMeta(trip?.status);
  const StatusIcon = statusMeta.icon;
  const box = trip?.box;
  const activeShipmentCount = useMemo(
    () => shipments.filter((shipment) => !shipment?.boxShipment?.removed_at && !shipment?.removed_at).length,
    [shipments],
  );

  // const canArrive = trip && !["arrived", "completed", "cancelled"].includes(trip.status);
  const canScanBox = trip && !["completed", "cancelled"].includes(trip.status) && box;

  return (
    <MainLayout navItems={NAV_ITEMS_PIC} greeting={<Greeting />}>
      <div className="min-vh-100 min-vh-md-auto pb-5 pb-md-0">
        <div className="airmail-stripe airmail-stripe--top d-md-none" style={{ height: "10px" }} />

        <div className="pt-4 pb-2 d-md-none">
          <Greeting />
        </div>

        <div className="px-md-0">
          <div className="d-flex align-items-start justify-content-between gap-3 mt-3 mt-md-0 mb-4">
            <div>
              <button
                type="button"
                onClick={() => navigate(-1)}
                className="btn d-inline-flex align-items-center gap-2 fw-semibold mb-2"
                style={{
                  border: "1px solid #c3c6d6",
                  color: "var(--airmail-ink)",
                  borderRadius: 6,
                  minHeight: 38,
                  fontSize: "0.8rem",
                }}
              >
                <ArrowLeft size={15} />
                Kembali
              </button>

              <p className="body-font mb-1" style={{ color: "var(--airmail-ink)", opacity: 0.65, fontSize: "0.8rem" }}>
                Detail incoming trip / {id} {isFetching && !isLoading ? "· memperbarui..." : ""}
              </p>

              <div className="d-flex align-items-center gap-2 flex-wrap">
                <h1 className="header-font fw-bold mb-0" style={{ color: "var(--airmail-ink)", fontSize: "1.35rem" }}>
                  {safeText(trip?.code, "Incoming Box Detail")}
                </h1>
                {trip && <span className={`status-stamp status-stamp--${statusMeta.variant}`}>{statusMeta.label}</span>}
              </div>
            </div>
          </div>

          {isLoading && <LoadingState />}

          {!isLoading && errorMessage && <ErrorState message={errorMessage} onRetry={fetchDetail} />}

          {!isLoading && !errorMessage && trip && (
            <>
              <SoftCard className="mb-4">
                <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3">
                  <div className="d-flex align-items-start gap-3">
                    <div
                      className="d-flex align-items-center justify-content-center flex-shrink-0"
                      style={{
                        width: 44,
                        height: 44,
                        borderRadius: 8,
                        backgroundColor: "var(--airmail-pale)",
                        color: "var(--airmail-ink)",
                      }}
                    >
                      <StatusIcon size={21} />
                    </div>

                    <div>
                      <div className="tracking-code mb-1">STATUS TRIP</div>
                      <h2
                        className="header-font fw-bold mb-1"
                        style={{ color: "var(--airmail-ink)", fontSize: "1.05rem" }}
                      >
                        {statusMeta.label}
                      </h2>
                      <p
                        className="body-font mb-0"
                        style={{ color: "var(--airmail-ink)", opacity: 0.62, fontSize: "0.8rem" }}
                      >
                        {statusMeta.description}
                      </p>
                    </div>
                  </div>

                  <div className="d-flex gap-2 flex-wrap align-self-start align-self-md-center">
                    {/* <button
                      type="button"
                      onClick={() => setConfirmArriveOpen(true)}
                      disabled={!canArrive || isSubmitting}
                      className="btn d-flex align-items-center justify-content-center gap-2 fw-semibold"
                      style={{
                        backgroundColor: "var(--airmail-mid)",
                        color: "var(--airmail-white)",
                        borderRadius: 6,
                        border: "none",
                        minHeight: 42,
                        padding: "0 1rem",
                        fontSize: "0.84rem",
                        opacity: !canArrive || isSubmitting ? 0.55 : 1,
                      }}
                    >
                      <MapPin size={15} />
                      Sampai Lokasi
                    </button> */}

                    <button
                      type="button"
                      onClick={() => setScanOpen(true)}
                      disabled={!canScanBox || isSubmitting}
                      className="btn d-flex align-items-center justify-content-center gap-2 fw-semibold"
                      style={{
                        border: "1px solid #c3c6d6",
                        color: !canScanBox ? "var(--airmail-mid)" : "var(--airmail-pale)",
                        borderRadius: 6,
                        minHeight: 42,
                        padding: "0 1rem",
                        fontSize: "0.84rem",
                        opacity: isSubmitting ? 0.55 : 1,
                        backgroundColor: !canScanBox ? "var(--airmail-pale)" : "var(--airmail-mid)",
                      }}
                    >
                      <ScanLine size={15} />
                      Scan Box
                    </button>

                    <button
                      type="button"
                      onClick={openShipmentList}
                      disabled={!box?.id}
                      className="btn d-flex align-items-center justify-content-center gap-2 fw-semibold"
                      style={{
                        border: "1px solid #c3c6d6",
                        color: "var(--airmail-ink)",
                        borderRadius: 6,
                        minHeight: 42,
                        padding: "0 1rem",
                        fontSize: "0.84rem",
                        opacity: !box?.id ? 0.55 : 1,
                      }}
                    >
                      <ListChecks size={15} />
                      {trip?.status === "completed"
                        ? "Riwayat Shipment"
                        : "Daftar Shipment"}
                    </button>
                  </div>
                </div>
              </SoftCard>

              <div className="row g-4">
                <div className="col-12 col-lg-8">
                  <div className="d-flex flex-column gap-3">
                    <SoftCard>
                      <SectionTitle
                        icon={Truck}
                        title="Rute Trip"
                        description="Asal, tujuan, driver, dan box yang dibawa."
                      />

                      <div className="row g-3 align-items-stretch">
                        <div className="col-12 col-md-5">
                          <InfoRow
                            icon={MapPin}
                            label="DARI LOKASI"
                            value={`${safeText(trip?.fromLocation?.name)} · ${safeText(trip?.fromLocation?.code)}`}
                          />
                        </div>
                        <div className="col-12 col-md-2 d-flex align-items-center justify-content-center">
                          <ArrowRight size={22} color="var(--airmail-ink)" style={{ opacity: 0.45 }} />
                        </div>
                        <div className="col-12 col-md-5">
                          <InfoRow
                            icon={MapPin}
                            label="TUJUAN LOKASI"
                            value={`${safeText(trip?.toLocation?.name)} · ${safeText(trip?.toLocation?.code)}`}
                          />
                        </div>
                      </div>
                    </SoftCard>

                    <BoxCard
                      box={box}
                      shipments={shipments}
                      isCompleted={trip?.status === "completed"}
                      onScan={() => setScanOpen(true)}
                      onShowShipments={openShipmentList}
                    />

                    <SoftCard className="d-none">
                      <SectionTitle
                        icon={Package}
                        title="Daftar Shipment dalam Box"
                        description={`${shipments.length} shipment tercatat pada box yang dibawa trip ini.`}
                      />

                      {shipments.length === 0 && (
                        <p
                          className="body-font mb-0 text-center py-4"
                          style={{
                            color: "var(--airmail-ink)",
                            opacity: 0.58,
                            fontSize: "0.84rem",
                          }}
                        >
                          Belum ada shipment yang terbaca dari box ini.
                        </p>
                      )}

                      {shipments.length > 0 && (
                        <div className="d-flex flex-column gap-2">
                          {shipments.map((shipment, index) => (
                            <ShipmentRow
                              key={shipment.id || index}
                              shipment={shipment}
                              onClick={() => shipment.id && navigate(`/pic/shipments/${shipment.id}`)}
                            />
                          ))}
                        </div>
                      )}
                    </SoftCard>
                  </div>
                </div>

                <div className="col-12 col-lg-4">
                  <div className="position-sticky" style={{ top: 24 }}>
                    <SoftCard>
                      <div className="airmail-stripe mb-3" style={{ height: 6, borderRadius: 999 }} />

                      <SectionTitle
                        icon={Inbox}
                        title="Ringkasan Incoming"
                        description="Data singkat trip dan box masuk."
                      />

                      <div className="d-flex flex-column gap-2">
                        <InfoRow icon={Truck} label="KODE TRIP" value={trip?.code} />
                        <InfoRow icon={Box} label="KODE BOX" value={box?.code || "Box belum tersedia"} />
                        <InfoRow
                          icon={UserRound}
                          label="DRIVER"
                          value={trip?.driver?.name || "Driver belum tersedia"}
                        />
                        <InfoRow icon={PackageCheck} label="SHIPMENT AKTIF" value={`${activeShipmentCount} shipment`} />
                        <InfoRow icon={CalendarDays} label="BERANGKAT" value={formatDate(trip?.departed_at)} />
                        <InfoRow icon={CalendarDays} label="SAMPAI" value={formatDate(trip?.arrived_at)} />
                        <InfoRow icon={CalendarDays} label="SELESAI" value={formatDate(trip?.completed_at)} />
                      </div>
                    </SoftCard>

                    <SoftCard className="mt-3 d-none" style={{ backgroundColor: "rgba(234, 241, 251, 0.45)" }}>
                      <div className="d-flex align-items-center gap-2 mb-2">
                        <ScanLine size={16} color="var(--airmail-ink)" />
                        <div className="tracking-code">ALUR PIC TUJUAN</div>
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
                        Pertama tandai trip sampai lokasi. Setelah itu scan box untuk mengeluarkan shipment dari box dan
                        mencatat tracking di lokasi tujuan.
                      </p>
                    </SoftCard>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>

        <Toast toast={toast} onClose={() => setToast(null)} />

        {confirmArriveOpen && (
          <ConfirmArriveModal
            trip={trip}
            isSubmitting={isSubmitting}
            onClose={() => setConfirmArriveOpen(false)}
            onConfirm={handleArrive}
          />
        )}

        {scanOpen && (
          <ScanBoxModal
            trip={trip}
            isSubmitting={isSubmitting}
            onClose={() => setScanOpen(false)}
            onSubmit={handleScanBox}
          />
        )}

        {scanSuccess && (
          <ScanSuccessModal
            boxCode={scanSuccess}
            onClose={() => setScanSuccess(null)}
            onScanAgain={() => {
              setScanSuccess(null);
              setScanOpen(true);
            }}
          />
        )}

        {shipmentModalOpen && (
          <ShipmentListModal
            trip={trip}
            box={box}
            shipments={boxShipments}
            isLoading={isShipmentListLoading}
            errorMessage={shipmentListError}
            onClose={closeShipmentList}
            onRetry={loadBoxShipments}
          />
        )}
      </div>
    </MainLayout>
  );
}

