import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Box,
  Camera,
  CalendarDays,
  CheckCircle2,
  Clock3,
  FileImage,
  ImageUp,
  Loader2,
  MapPin,
  Package,
  PackageCheck,
  QrCode,
  ScanLine,
  Send,
  Truck,
  Upload,
  UserRound,
  X,
  XCircle,
} from "lucide-react";

import MainLayout from "@/layouts/MainLayout";
import { NAV_ITEMS_DRIVER } from "@/lib/constants/navDriver";
import axiosInstance from "@/lib/api/axiosInstance";
import useAuthStore from "@/stores/authStore";

const PAGE_LIMIT = 100;

function Greeting() {
  return (
    <div>
      <p
        className="body-font mb-0"
        style={{ color: "var(--airmail-ink)", opacity: 0.7, fontSize: "0.85rem" }}
      >
        Detail
      </p>
      <h1
        className="header-font fw-bold mb-0"
        style={{ color: "var(--airmail-ink)", fontSize: "1.1rem" }}
      >
        Box Driver
      </h1>
    </div>
  );
}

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
    preparing: { label: "Menunggu Pickup", variant: "pending", icon: Clock3 },
    pending: { label: "Pending", variant: "pending", icon: Clock3 },
    departed: { label: "Sedang Dibawa", variant: "transit", icon: Truck },
    picked_up: { label: "Dipickup", variant: "transit", icon: Truck },
    in_transit: { label: "Dalam Perjalanan", variant: "transit", icon: Truck },
    arrived: { label: "Sampai Lokasi", variant: "transit", icon: MapPin },
    completed: { label: "Selesai", variant: "done", icon: CheckCircle2 },
    cancelled: { label: "Dibatalkan", variant: "urgent", icon: XCircle },

    open: { label: "Open", variant: "pending", icon: Box },
    locked: { label: "Terkunci", variant: "pending", icon: Box },
    boxed: { label: "Dalam Box", variant: "transit", icon: Package },
    ready_for_pickup: { label: "Siap Pickup", variant: "transit", icon: PackageCheck },
    at_location: { label: "Di Lokasi", variant: "pending", icon: MapPin },
    completed_shipment: { label: "Selesai", variant: "done", icon: CheckCircle2 },
  };

  return (
    map[normalizedStatus] || {
      label: normalizedStatus.replaceAll("_", " ") || "Tidak Diketahui",
      variant: "pending",
      icon: Clock3,
    }
  );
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

function resolveData(payload) {
  if (!payload) return null;
  if (payload?.data?.id) return payload.data;
  if (payload?.id) return payload;
  if (payload?.data?.data?.id) return payload.data.data;
  return payload?.data || null;
}

function resolveRows(payload) {
  if (!payload) return [];

  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.rows)) return payload.rows;
  if (Array.isArray(payload?.shipments)) return payload.shipments;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.data?.rows)) return payload.data.rows;
  if (Array.isArray(payload?.data?.shipments)) return payload.data.shipments;
  if (Array.isArray(payload?.data?.data)) return payload.data.data;

  return [];
}

function getBoxFromTrip(trip) {
  return trip?.box || trip?.Box || trip?.currentBox || null;
}

function getLocationName(location, fallback = "-") {
  if (!location) return fallback;
  return location.name || location.code || fallback;
}

function getShipmentCount(box, trip, shipments = []) {
  return Number(
    shipments?.length ||
      trip?.shipment_count ||
      trip?.shipments_count ||
      box?.shipment_count ||
      box?.shipments_count ||
      box?.shipments?.length ||
      0,
  );
}

function extractFileUrl(uploadPayload) {
  const data = uploadPayload?.data?.data || uploadPayload?.data || uploadPayload;
  if (!data) return "";
  if (typeof data === "string") return data;

  return (
    data.delivery_proof ||
    data.proof ||
    data.image ||
    data.file_url ||
    data.url ||
    Object.values(data).find((value) => typeof value === "string") ||
    ""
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
          <Icon size={17} />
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

function InfoRow({ icon: Icon, label, value }) {
  return (
    <div className="tracking-row d-flex align-items-start gap-3">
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

function FieldLabel({ children }) {
  return (
    <label
      className="tracking-code mb-2 d-block"
      style={{ color: "var(--airmail-ink)", opacity: 0.72 }}
    >
      {children}
    </label>
  );
}

function TextInput({ value, onChange, placeholder, as = "input", rows = 3 }) {
  const Component = as;

  return (
    <Component
      value={value}
      rows={rows}
      onChange={(event) => onChange(event.target.value)}
      placeholder={placeholder}
      className="form-control body-font"
      style={{
        border: "1px solid var(--airmail-pale)",
        borderRadius: 6,
        minHeight: as === "textarea" ? 92 : 44,
        color: "var(--airmail-ink)",
        fontSize: "0.86rem",
        outline: "none",
        boxShadow: "none",
      }}
    />
  );
}

function Toast({ toast, onClose }) {
  if (!toast) return null;

  const isError = toast.type === "error";

  return (
    <div
      className="position-fixed top-0 end-0 p-3"
      style={{ zIndex: 1080, marginTop: 12 }}
      aria-live="polite"
    >
      <div
        className="d-flex align-items-start gap-2 bg-white"
        style={{
          width: 320,
          maxWidth: "calc(100vw - 2rem)",
          border: "1px solid var(--airmail-pale)",
          borderLeft: `4px solid ${isError ? "#c8482a" : "var(--airmail-mid)"}`,
          borderRadius: 8,
          padding: "0.9rem",
          boxShadow: "0 14px 32px rgba(26, 43, 76, 0.12)",
        }}
      >
        {isError ? (
          <AlertCircle size={18} color="#c8482a" />
        ) : (
          <CheckCircle2 size={18} color="var(--airmail-mid)" />
        )}

        <div className="flex-grow-1" style={{ minWidth: 0 }}>
          <div
            className="body-font fw-semibold mb-1"
            style={{ color: "var(--airmail-ink)", fontSize: "0.84rem" }}
          >
            {toast.title}
          </div>
          <div
            className="body-font"
            style={{ color: "var(--airmail-ink)", opacity: 0.65, fontSize: "0.78rem" }}
          >
            {toast.message}
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="btn p-0"
          style={{ color: "var(--airmail-ink)" }}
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
      style={{ backgroundColor: "rgba(26,43,76,0.28)", zIndex: 1050, padding: "1rem" }}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && onClose) onClose();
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

function ConfirmationModal({
  title,
  description,
  confirmLabel,
  isLoading,
  onConfirm,
  onClose,
  tone = "primary",
}) {
  const isDanger = tone === "danger";

  return (
    <ModalShell onClose={onClose}>
      <div className="p-3 p-md-4">
        <div className="d-flex align-items-start justify-content-between gap-3 mb-3">
          <div>
            <h2
              className="header-font fw-bold mb-1"
              style={{ color: "var(--airmail-ink)", fontSize: "1.1rem" }}
            >
              {title}
            </h2>
            <p
              className="body-font mb-0"
              style={{ color: "var(--airmail-ink)", opacity: 0.62, fontSize: "0.84rem" }}
            >
              {description}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isLoading}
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

        <div className="d-flex flex-column flex-md-row gap-2 justify-content-end">
          <button
            type="button"
            onClick={onClose}
            disabled={isLoading}
            className="btn fw-semibold"
            style={{
              border: "1px solid var(--airmail-pale)",
              color: "var(--airmail-ink)",
              borderRadius: 6,
              minHeight: 42,
              padding: "0 1rem",
              fontSize: "0.84rem",
            }}
          >
            Batalkan
          </button>

          <button
            type="button"
            onClick={onConfirm}
            disabled={isLoading}
            className="btn d-flex align-items-center justify-content-center gap-2 fw-semibold"
            style={{
              backgroundColor: isDanger ? "#c8482a" : "var(--airmail-mid)",
              color: "var(--airmail-white)",
              borderRadius: 6,
              border: "none",
              minHeight: 42,
              padding: "0 1rem",
              fontSize: "0.84rem",
              opacity: isLoading ? 0.72 : 1,
            }}
          >
            {isLoading && <Loader2 size={15} className="spin" />}
            {confirmLabel}
          </button>
        </div>
      </div>
    </ModalShell>
  );
}

function ScanModal({
  box,
  scanValue,
  setScanValue,
  scanNotes,
  setScanNotes,
  isLoading,
  onSubmit,
  onClose,
}) {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const [cameraError, setCameraError] = useState("");
  const qrUrl = resolveAssetUrl(box?.img_qrcode_url);

  useEffect(() => {
    let mounted = true;

    async function startCamera() {
      if (!navigator.mediaDevices?.getUserMedia) {
        setCameraError("Browser belum mendukung kamera langsung. Pakai input manual di bawah.");
        return;
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: "environment" } },
          audio: false,
        });

        if (!mounted) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }

        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
        }
      } catch {
        setCameraError("Kamera tidak bisa dibuka. Pakai input manual di bawah.");
      }
    }

    startCamera();

    return () => {
      mounted = false;
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  return (
    <ModalShell maxWidth={620} onClose={onClose}>
      <div className="p-3 p-md-4">
        <div className="d-flex align-items-start justify-content-between gap-3 mb-3">
          <SectionTitle
            icon={ScanLine}
            title="Scan Box Delivery"
            description="Scan QR box untuk memastikan box yang dibawa sudah sesuai."
          />

          <button
            type="button"
            onClick={onClose}
            disabled={isLoading}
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

        <div
          className="position-relative overflow-hidden mb-3"
          style={{
            borderRadius: 10,
            border: "1px solid var(--airmail-pale)",
            backgroundColor: "#0f1d34",
            minHeight: 260,
          }}
        >
          <video
            ref={videoRef}
            muted
            playsInline
            style={{ width: "100%", height: 260, objectFit: "cover" }}
          />

          <div
            className="position-absolute top-50 start-50 translate-middle"
            style={{
              width: 180,
              height: 180,
              border: "2px solid rgba(255,255,255,0.85)",
              borderRadius: 12,
              boxShadow: "0 0 0 999px rgba(0,0,0,0.18)",
            }}
          />

          <div
            className="position-absolute bottom-0 start-0 end-0 p-2 body-font text-center"
            style={{ color: "#fff", backgroundColor: "rgba(0,0,0,0.28)", fontSize: "0.76rem" }}
          >
            {cameraError ||
              "Arahkan kamera ke QR box, lalu isi hasil scan manual jika belum otomatis."}
          </div>
        </div>

        <div className="row g-2 mb-3">
          <div className="col-12 col-md-7">
            <FieldLabel>HASIL SCAN / KODE BOX</FieldLabel>
            <TextInput
              value={scanValue}
              onChange={setScanValue}
              placeholder={box?.code || "Contoh: BOX-20260625-001"}
            />
          </div>

          <div className="col-12 col-md-5">
            <FieldLabel>QR BOX TARGET</FieldLabel>
            <div
              className="d-flex align-items-center gap-2"
              style={{
                border: "1px solid var(--airmail-pale)",
                borderRadius: 6,
                minHeight: 44,
                padding: "0 0.75rem",
              }}
            >
              <QrCode size={15} color="var(--airmail-ink)" />
              <span
                className="body-font text-truncate"
                style={{ color: "var(--airmail-ink)", fontSize: "0.84rem" }}
              >
                {qrUrl ? box?.code : safeText(box?.code)}
              </span>
            </div>
          </div>
        </div>

        <div className="mb-3">
          <FieldLabel>CATATAN SCAN</FieldLabel>
          <TextInput
            as="textarea"
            rows={3}
            value={scanNotes}
            onChange={setScanNotes}
            placeholder="Contoh: Box sudah diterima di lokasi tujuan dan siap unload."
          />
        </div>

        <div className="d-flex flex-column flex-md-row gap-2 justify-content-end">
          <button
            type="button"
            onClick={onClose}
            disabled={isLoading}
            className="btn fw-semibold"
            style={{
              border: "1px solid var(--airmail-pale)",
              color: "var(--airmail-ink)",
              borderRadius: 6,
              minHeight: 42,
              padding: "0 1rem",
              fontSize: "0.84rem",
            }}
          >
            Keluar
          </button>

          <button
            type="button"
            onClick={onSubmit}
            disabled={isLoading}
            className="btn d-flex align-items-center justify-content-center gap-2 fw-semibold"
            style={{
              backgroundColor: "var(--airmail-mid)",
              color: "var(--airmail-white)",
              borderRadius: 6,
              border: "none",
              minHeight: 42,
              padding: "0 1rem",
              fontSize: "0.84rem",
              opacity: isLoading ? 0.72 : 1,
            }}
          >
            {isLoading ? <Loader2 size={15} className="spin" /> : <Camera size={15} />}
            Proses Scan
          </button>
        </div>
      </div>
    </ModalShell>
  );
}

function UploadProofModal({
  shipments,
  selectedShipmentId,
  setSelectedShipmentId,
  proofFile,
  setProofFile,
  proofNotes,
  setProofNotes,
  isLoading,
  onSubmit,
  onClose,
}) {
  return (
    <ModalShell maxWidth={620} onClose={onClose}>
      <div className="p-3 p-md-4">
        <div className="d-flex align-items-start justify-content-between gap-3 mb-3">
          <SectionTitle
            icon={ImageUp}
            title="Upload Bukti Delivery"
            description="Upload foto bukti penerimaan. Bisa diterapkan ke satu shipment atau semua shipment dalam box."
          />

          <button
            type="button"
            onClick={onClose}
            disabled={isLoading}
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

        <div className="mb-3">
          <FieldLabel>TARGET SHIPMENT</FieldLabel>
          <select
            value={selectedShipmentId}
            onChange={(event) => setSelectedShipmentId(event.target.value)}
            className="form-select body-font"
            style={{
              border: "1px solid var(--airmail-pale)",
              borderRadius: 6,
              minHeight: 44,
              color: "var(--airmail-ink)",
              fontSize: "0.86rem",
              outline: "none",
              boxShadow: "none",
            }}
          >
            <option value="all">Semua shipment dalam box</option>
            {shipments.map((shipment) => (
              <option key={shipment.id} value={shipment.id}>
                {shipment.code} · {shipment.sender_name || "Pengirim"} →{" "}
                {shipment.recipient_name || "Penerima"}
              </option>
            ))}
          </select>
        </div>

        <div className="mb-3">
          <FieldLabel>FOTO BUKTI</FieldLabel>
          <input
            type="file"
            accept="image/jpeg,image/jpg,image/png,image/webp"
            onChange={(event) => setProofFile(event.target.files?.[0] || null)}
            className="form-control body-font"
            style={{
              border: "1px solid var(--airmail-pale)",
              borderRadius: 6,
              minHeight: 44,
              color: "var(--airmail-ink)",
              fontSize: "0.86rem",
            }}
          />

          {proofFile && (
            <div
              className="body-font mt-2 d-flex align-items-center gap-2"
              style={{ color: "var(--airmail-ink)", opacity: 0.65, fontSize: "0.78rem" }}
            >
              <FileImage size={14} />
              {proofFile.name}
            </div>
          )}
        </div>

        <div className="mb-3">
          <FieldLabel>CATATAN BUKTI</FieldLabel>
          <TextInput
            as="textarea"
            rows={3}
            value={proofNotes}
            onChange={setProofNotes}
            placeholder="Contoh: Box diterima security / PIC tujuan."
          />
        </div>

        <div className="d-flex flex-column flex-md-row gap-2 justify-content-end">
          <button
            type="button"
            onClick={onClose}
            disabled={isLoading}
            className="btn fw-semibold"
            style={{
              border: "1px solid var(--airmail-pale)",
              color: "var(--airmail-ink)",
              borderRadius: 6,
              minHeight: 42,
              padding: "0 1rem",
              fontSize: "0.84rem",
            }}
          >
            Batalkan
          </button>

          <button
            type="button"
            onClick={onSubmit}
            disabled={isLoading || !proofFile || shipments.length === 0}
            className="btn d-flex align-items-center justify-content-center gap-2 fw-semibold"
            style={{
              backgroundColor: "var(--airmail-mid)",
              color: "var(--airmail-white)",
              borderRadius: 6,
              border: "none",
              minHeight: 42,
              padding: "0 1rem",
              fontSize: "0.84rem",
              opacity: isLoading || !proofFile || shipments.length === 0 ? 0.62 : 1,
            }}
          >
            {isLoading ? <Loader2 size={15} className="spin" /> : <Upload size={15} />}
            Simpan Bukti
          </button>
        </div>
      </div>
    </ModalShell>
  );
}

function ScanResultModal({ type, title, message, onRetry, onClose }) {
  const isError = type === "error";

  return (
    <ModalShell onClose={onClose}>
      <div className="p-3 p-md-4 text-center">
        <div
          className="d-inline-flex align-items-center justify-content-center mb-3"
          style={{
            width: 58,
            height: 58,
            borderRadius: 14,
            backgroundColor: isError ? "rgba(200, 72, 42, 0.1)" : "var(--airmail-pale)",
            color: isError ? "#c8482a" : "var(--airmail-mid)",
          }}
        >
          {isError ? <XCircle size={28} /> : <CheckCircle2 size={28} />}
        </div>

        <h2
          className="header-font fw-bold mb-1"
          style={{ color: "var(--airmail-ink)", fontSize: "1.08rem" }}
        >
          {title}
        </h2>

        <p
          className="body-font mb-4"
          style={{ color: "var(--airmail-ink)", opacity: 0.62, fontSize: "0.84rem" }}
        >
          {message}
        </p>

        <div className="d-flex flex-column flex-md-row gap-2 justify-content-center">
          {isError && (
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
              Ulangi
            </button>
          )}

          {!isError && (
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
              Scan Lagi
            </button>
          )}

          <button
            type="button"
            onClick={onClose}
            className="btn fw-semibold"
            style={{
              border: "1px solid var(--airmail-pale)",
              color: "var(--airmail-ink)",
              borderRadius: 6,
              minHeight: 42,
              padding: "0 1rem",
              fontSize: "0.84rem",
            }}
          >
            Keluar
          </button>
        </div>
      </div>
    </ModalShell>
  );
}

function ShipmentRow({ shipment, onClick }) {
  const meta = getStatusMeta(shipment?.status);

  return (
    <button
      type="button"
      onClick={onClick}
      className="tracking-row w-100 text-start border-0 d-flex align-items-start justify-content-between gap-3"
      style={{ backgroundColor: "#fff", borderRadius: 8 }}
    >
      <div style={{ minWidth: 0 }}>
        <div className="tracking-code mb-1">{safeText(shipment?.code)}</div>
        <div
          className="body-font fw-semibold mb-1"
          style={{ color: "var(--airmail-ink)", fontSize: "0.86rem" }}
        >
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

      <span className={`status-stamp status-stamp--${meta.variant}`}>{meta.label}</span>
    </button>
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
          Memuat detail box...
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
          Gagal memuat detail box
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

export default function DriverBoxDetailPage() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const user = useAuthStore((state) => state.user);
  const tripIdParam = searchParams.get("tripId");

  const [box, setBox] = useState(null);
  const [trip, setTrip] = useState(null);
  const [shipments, setShipments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isFetching, setIsFetching] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [toast, setToast] = useState(null);

  const [isArriveOpen, setIsArriveOpen] = useState(false);
  const [isCompleteOpen, setIsCompleteOpen] = useState(false);
  const [isScanOpen, setIsScanOpen] = useState(false);
  const [isUploadOpen, setIsUploadOpen] = useState(false);

  const [scanValue, setScanValue] = useState("");
  const [scanNotes, setScanNotes] = useState("");
  const [scanResult, setScanResult] = useState(null);

  const [proofFile, setProofFile] = useState(null);
  const [proofNotes, setProofNotes] = useState("");
  const [selectedShipmentId, setSelectedShipmentId] = useState("all");

  const [isSubmitting, setIsSubmitting] = useState(false);

  const showToast = useCallback((nextToast) => {
    setToast(nextToast);
    window.setTimeout(() => setToast(null), 3600);
  }, []);

  const fetchTripShipments = useCallback(async (tripId) => {
    const response = await axiosInstance.get(`/driver-trips/${tripId}/shipments`);
    return resolveRows(response.data);
  }, []);

  const findTripByBox = useCallback(
    // eslint-disable-next-line react-hooks/preserve-manual-memoization
    async (boxId) => {
      const response = await axiosInstance.get("/driver-trips", {
        params: { page: 1, limit: PAGE_LIMIT },
      });
      const rows = resolveRows(response.data);

      return rows.find((item) => {
        const itemBox = getBoxFromTrip(item);
        const itemBoxId = itemBox?.id || item?.box_id || item?.boxId;
        const driverId = item?.driver_id || item?.driver?.id || item?.Driver?.id;
        const driverMatches = !user?.id || !driverId || driverId === user.id;

        return driverMatches && itemBoxId === boxId;
      });
    },
    [user?.id],
  );

  const fetchDetail = useCallback(async () => {
    setErrorMessage("");
    setIsFetching(true);

    try {
      let nextTrip = null;
      let nextBox = null;
      let nextShipments = [];

      if (tripIdParam) {
        const tripResponse = await axiosInstance.get(`/driver-trips/${tripIdParam}`);
        nextTrip = resolveData(tripResponse.data);
        nextBox = getBoxFromTrip(nextTrip);
      }

      if (!nextBox && id) {
        try {
          const boxResponse = await axiosInstance.get(`/boxes/${id}`);
          nextBox = resolveData(boxResponse.data);
        } catch {
          nextBox = null;
        }
      }

      if (!nextTrip && id) {
        nextTrip = await findTripByBox(id);
      }

      if (!nextBox && nextTrip) {
        nextBox = getBoxFromTrip(nextTrip);
      }

      if (nextTrip?.id) {
        nextShipments = await fetchTripShipments(nextTrip.id);
      } else if (id) {
        const boxShipmentsResponse = await axiosInstance.get(`/boxes/${id}/shipments`);
        nextShipments = resolveRows(boxShipmentsResponse.data);
      }

      setTrip(nextTrip || null);
      setBox(nextBox || null);
      setShipments(nextShipments);
    } catch (error) {
      setErrorMessage(
        error?.response?.data?.message || error?.message || "Gagal memuat detail box.",
      );
    } finally {
      setIsLoading(false);
      setIsFetching(false);
    }
  }, [fetchTripShipments, findTripByBox, id, tripIdParam]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchDetail();
  }, [fetchDetail]);

  const tripMeta = getStatusMeta(trip?.status);
  const boxMeta = getStatusMeta(box?.status);
  const TripIcon = tripMeta.icon;
  const shipmentCount = getShipmentCount(box, trip, shipments);
  const qrUrl = resolveAssetUrl(box?.img_qrcode_url);

  const canArrive =
    trip?.id &&
    ["departed", "in_transit", "picked_up"].includes(String(trip?.status || "").toLowerCase());
  const canComplete =
    trip?.id && !["completed", "cancelled"].includes(String(trip?.status || "").toLowerCase());
  const canScan = Boolean(trip?.id && box?.code);

  const targetShipmentList = useMemo(() => {
    if (selectedShipmentId === "all") return shipments;
    return shipments.filter((shipment) => shipment.id === selectedShipmentId);
  }, [selectedShipmentId, shipments]);

  async function handleArriveTrip() {
    if (!trip?.id) return;

    setIsSubmitting(true);
    try {
      await axiosInstance.post(`/driver-trips/${trip.id}/arrive`, {
        notes: `Driver sampai membawa box ${box?.code || ""}`.trim(),
      });

      setIsArriveOpen(false);
      showToast({
        title: "Trip ditandai sampai",
        message: "Status trip berhasil diperbarui.",
        type: "success",
      });
      await fetchDetail();
    } catch (error) {
      showToast({
        title: "Gagal menandai sampai",
        message: error?.response?.data?.message || "Silakan coba lagi.",
        type: "error",
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleCompleteTrip() {
    if (!trip?.id) return;

    setIsSubmitting(true);
    try {
      await axiosInstance.post(`/driver-trips/${trip.id}/complete`, {
        notes: `Trip selesai untuk box ${box?.code || ""}`.trim(),
      });

      setIsCompleteOpen(false);
      showToast({
        title: "Trip selesai",
        message: "Trip berhasil dikonfirmasi selesai.",
        type: "success",
      });
      await fetchDetail();
    } catch (error) {
      showToast({
        title: "Gagal menyelesaikan trip",
        message: error?.response?.data?.message || "Silakan coba lagi.",
        type: "error",
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleScanSubmit() {
    if (!trip?.id || !box?.code) return;

    const normalizedScan = scanValue.trim().toUpperCase();
    const normalizedBoxCode = String(box.code || "")
      .trim()
      .toUpperCase();

    if (!normalizedScan) {
      setScanResult({
        type: "error",
        title: "Scan gagal",
        message: "Kode hasil scan belum diisi.",
      });
      setIsScanOpen(false);
      return;
    }

    const scanMatches =
      normalizedScan === normalizedBoxCode || normalizedScan.includes(normalizedBoxCode);

    if (!scanMatches) {
      setScanResult({
        type: "error",
        title: "Box tidak sesuai",
        message: "Kode QR yang discan tidak sama dengan box yang sedang dibuka.",
      });
      setIsScanOpen(false);
      return;
    }

    setIsSubmitting(true);
    try {
      await axiosInstance.post(`/driver-trips/${trip.id}/unload`, {
        unload_all: true,
        notes: scanNotes.trim() || `Box ${box.code} discan dan shipment di-unload di lokasi tujuan`,
      });

      setScanValue("");
      setScanNotes("");
      setIsScanOpen(false);
      setScanResult({
        type: "success",
        title: "Scan berhasil",
        message: "Box berhasil discan dan shipment diproses sampai lokasi.",
      });
      await fetchDetail();
    } catch (error) {
      setIsScanOpen(false);
      setScanResult({
        type: "error",
        title: "Scan gagal",
        message: error?.response?.data?.message || "Gagal memproses unload box.",
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleUploadProof() {
    if (!proofFile || targetShipmentList.length === 0) return;

    setIsSubmitting(true);
    try {
      const formData = new FormData();
      formData.append("delivery_proof", proofFile);

      const uploadResponse = await axiosInstance.post("/uploads", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      const fileUrl = extractFileUrl(uploadResponse.data);

      if (!fileUrl) {
        throw new Error("URL file bukti tidak ditemukan dari response upload.");
      }

      await Promise.all(
        targetShipmentList.map((shipment) =>
          axiosInstance.post(`/shipments/${shipment.id}/delivery-proofs`, {
            file_url: fileUrl,
            notes: proofNotes.trim() || `Bukti delivery untuk box ${box?.code || ""}`.trim(),
          }),
        ),
      );

      setIsUploadOpen(false);
      setProofFile(null);
      setProofNotes("");
      setSelectedShipmentId("all");
      showToast({
        title: "Bukti tersimpan",
        message: "Bukti delivery berhasil diupload.",
        type: "success",
      });
      await fetchDetail();
    } catch (error) {
      showToast({
        title: "Gagal upload bukti",
        message: error?.response?.data?.message || error?.message || "Silakan coba lagi.",
        type: "error",
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleOpenScanAgain() {
    setScanResult(null);
    setIsScanOpen(true);
  }

  return (
    <MainLayout navItems={NAV_ITEMS_DRIVER} greeting={<Greeting />}>
      <Toast toast={toast} onClose={() => setToast(null)} />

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
                Detail box delivery {isFetching && !isLoading ? "· memperbarui..." : ""}
              </p>

              <div className="d-flex align-items-center gap-2 flex-wrap">
                <h1
                  className="header-font fw-bold mb-0"
                  style={{ color: "var(--airmail-ink)", fontSize: "1.35rem" }}
                >
                  {safeText(box?.code, "Detail Box")}
                </h1>

                {trip && (
                  <span className={`status-stamp status-stamp--${tripMeta.variant}`}>
                    {tripMeta.label}
                  </span>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsScanOpen(true)}
              disabled={!canScan}
              className="btn d-none d-md-flex align-items-center justify-content-center gap-2 fw-semibold"
              style={{
                backgroundColor: "var(--airmail-mid)",
                color: "var(--airmail-white)",
                borderRadius: 6,
                border: "none",
                padding: "0.7rem 1.15rem",
                fontSize: "0.86rem",
                opacity: canScan ? 1 : 0.58,
              }}
            >
              <ScanLine size={16} />
              Scan Delivery
            </button>
          </div>

          {isLoading && <LoadingState />}

          {!isLoading && errorMessage && (
            <ErrorState message={errorMessage} onRetry={fetchDetail} />
          )}

          {!isLoading && !errorMessage && (
            <div className="row g-4">
              <div className="col-12 col-lg-8">
                <SoftCard className="mb-4">
                  <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3">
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
                        <TripIcon size={22} />
                      </div>

                      <div>
                        <div className="tracking-code mb-1">STATUS TRIP</div>
                        <h2
                          className="header-font fw-bold mb-1"
                          style={{ color: "var(--airmail-ink)", fontSize: "1.05rem" }}
                        >
                          {tripMeta.label}
                        </h2>
                        <p
                          className="body-font mb-0"
                          style={{ color: "var(--airmail-ink)", opacity: 0.62, fontSize: "0.8rem" }}
                        >
                          {safeText(trip?.code, "Trip belum ditemukan")} · {shipmentCount} shipment
                        </p>
                      </div>
                    </div>

                    <span
                      className={`status-stamp status-stamp--${boxMeta.variant} align-self-start align-self-md-center`}
                    >
                      Box {boxMeta.label}
                    </span>
                  </div>
                </SoftCard>

                <SoftCard className="mb-4">
                  <SectionTitle
                    icon={MapPin}
                    title="Rute Box"
                    description="Informasi asal dan tujuan trip yang membawa box ini."
                  />

                  <div className="row g-3 align-items-stretch">
                    <div className="col-12 col-md-5">
                      <div
                        style={{
                          border: "1px solid var(--airmail-pale)",
                          borderRadius: 8,
                          padding: "0.95rem",
                          backgroundColor: "#fff",
                          height: "100%",
                        }}
                      >
                        <div className="tracking-code mb-1">ASAL</div>
                        <h3
                          className="header-font fw-bold mb-1"
                          style={{ color: "var(--airmail-ink)", fontSize: "0.96rem" }}
                        >
                          {getLocationName(
                            trip?.fromLocation || trip?.from_location || box?.location,
                          )}
                        </h3>
                        <p
                          className="body-font mb-0"
                          style={{
                            color: "var(--airmail-ink)",
                            opacity: 0.58,
                            fontSize: "0.76rem",
                          }}
                        >
                          {safeText(
                            (trip?.fromLocation || trip?.from_location || box?.location)?.code,
                          )}
                        </p>
                      </div>
                    </div>

                    <div className="col-12 col-md-2 d-flex align-items-center justify-content-center">
                      <ArrowRight size={22} color="var(--airmail-ink)" style={{ opacity: 0.45 }} />
                    </div>

                    <div className="col-12 col-md-5">
                      <div
                        style={{
                          border: "1px solid var(--airmail-pale)",
                          borderRadius: 8,
                          padding: "0.95rem",
                          backgroundColor: "rgba(234, 241, 251, 0.45)",
                          height: "100%",
                        }}
                      >
                        <div className="tracking-code mb-1">TUJUAN</div>
                        <h3
                          className="header-font fw-bold mb-1"
                          style={{ color: "var(--airmail-ink)", fontSize: "0.96rem" }}
                        >
                          {getLocationName(trip?.toLocation || trip?.to_location)}
                        </h3>
                        <p
                          className="body-font mb-0"
                          style={{
                            color: "var(--airmail-ink)",
                            opacity: 0.58,
                            fontSize: "0.76rem",
                          }}
                        >
                          {safeText((trip?.toLocation || trip?.to_location)?.code)}
                        </p>
                      </div>
                    </div>
                  </div>
                </SoftCard>

                <SoftCard className="mb-4">
                  <SectionTitle
                    icon={Truck}
                    title="Aksi Delivery"
                    description="Scan, upload bukti, dan selesaikan trip setelah box diterima lokasi tujuan."
                  />

                  <div className="row g-2">
                    <div className="col-12 col-md-6 col-xl-3">
                      <button
                        type="button"
                        disabled={!canScan}
                        onClick={() => setIsScanOpen(true)}
                        className="btn d-flex align-items-center justify-content-center gap-2 w-100 fw-semibold"
                        style={{
                          backgroundColor: "var(--airmail-mid)",
                          color: "var(--airmail-white)",
                          borderRadius: 6,
                          border: "none",
                          minHeight: 44,
                          fontSize: "0.82rem",
                          opacity: canScan ? 1 : 0.58,
                        }}
                      >
                        <ScanLine size={15} />
                        Scan
                      </button>
                    </div>

                    <div className="col-12 col-md-6 col-xl-3">
                      <button
                        type="button"
                        disabled={!canArrive}
                        onClick={() => setIsArriveOpen(true)}
                        className="btn d-flex align-items-center justify-content-center gap-2 w-100 fw-semibold"
                        style={{
                          border: "1px solid var(--airmail-pale)",
                          color: "var(--airmail-ink)",
                          borderRadius: 6,
                          minHeight: 44,
                          fontSize: "0.82rem",
                          opacity: canArrive ? 1 : 0.5,
                        }}
                      >
                        <MapPin size={15} />
                        Sampai
                      </button>
                    </div>

                    <div className="col-12 col-md-6 col-xl-3">
                      <button
                        type="button"
                        disabled={shipments.length === 0}
                        onClick={() => setIsUploadOpen(true)}
                        className="btn d-flex align-items-center justify-content-center gap-2 w-100 fw-semibold"
                        style={{
                          border: "1px solid var(--airmail-pale)",
                          color: "var(--airmail-ink)",
                          borderRadius: 6,
                          minHeight: 44,
                          fontSize: "0.82rem",
                          opacity: shipments.length > 0 ? 1 : 0.5,
                        }}
                      >
                        <ImageUp size={15} />
                        Upload Bukti
                      </button>
                    </div>

                    <div className="col-12 col-md-6 col-xl-3">
                      <button
                        type="button"
                        disabled={!canComplete}
                        onClick={() => setIsCompleteOpen(true)}
                        className="btn d-flex align-items-center justify-content-center gap-2 w-100 fw-semibold"
                        style={{
                          border: "1px solid var(--airmail-pale)",
                          color: "var(--airmail-ink)",
                          borderRadius: 6,
                          minHeight: 44,
                          fontSize: "0.82rem",
                          opacity: canComplete ? 1 : 0.5,
                        }}
                      >
                        <CheckCircle2 size={15} />
                        Selesai Trip
                      </button>
                    </div>
                  </div>
                </SoftCard>

                <SoftCard>
                  <SectionTitle
                    icon={Package}
                    title="Daftar Shipment Dalam Box"
                    description={`${shipments.length} shipment yang terkait dengan trip box ini.`}
                  />

                  {shipments.length === 0 && (
                    <div className="text-center py-4">
                      <Package
                        size={30}
                        color="var(--airmail-ink)"
                        style={{ opacity: 0.45 }}
                        className="mb-2"
                      />
                      <h3
                        className="header-font fw-bold mb-1"
                        style={{ color: "var(--airmail-ink)", fontSize: "1rem" }}
                      >
                        Belum ada shipment
                      </h3>
                      <p
                        className="body-font mb-0"
                        style={{ color: "var(--airmail-ink)", opacity: 0.62, fontSize: "0.84rem" }}
                      >
                        Isi box akan muncul setelah data trip tersedia.
                      </p>
                    </div>
                  )}

                  {shipments.length > 0 && (
                    <div className="d-flex flex-column gap-2">
                      {shipments.map((shipment) => (
                        <ShipmentRow
                          key={shipment.id}
                          shipment={shipment}
                          onClick={() => navigate(`/driver/shipments/${shipment.id}`)}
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
                      icon={Box}
                      title="Informasi Box"
                      description="Detail singkat box yang dibawa driver."
                    />

                    <div
                      className="d-flex align-items-center justify-content-center mb-3"
                      style={{
                        minHeight: 170,
                        border: "1px dashed var(--airmail-mid)",
                        borderRadius: 10,
                        backgroundColor: "rgba(234, 241, 251, 0.35)",
                      }}
                    >
                      {qrUrl ? (
                        <img
                          src={qrUrl}
                          alt={`QR ${box?.code || "box"}`}
                          style={{ width: 132, height: 132, objectFit: "contain" }}
                        />
                      ) : (
                        <div className="text-center">
                          <QrCode size={74} color="var(--airmail-ink)" strokeWidth={1.55} />
                          <div className="tracking-code mt-2">{safeText(box?.code)}</div>
                        </div>
                      )}
                    </div>

                    <div className="d-flex flex-column gap-2">
                      <InfoRow icon={QrCode} label="KODE BOX" value={box?.code} />
                      <InfoRow icon={Box} label="STATUS BOX" value={boxMeta.label} />
                      <InfoRow
                        icon={Package}
                        label="TOTAL SHIPMENT"
                        value={`${shipmentCount} shipment`}
                      />
                      <InfoRow
                        icon={CalendarDays}
                        label="TANGGAL BOX"
                        value={formatDate(box?.box_date)}
                      />
                      <InfoRow
                        icon={UserRound}
                        label="DRIVER"
                        value={trip?.driver?.name || user?.name || "Driver"}
                      />
                    </div>
                  </SoftCard>

                  <SoftCard className="mt-3">
                    <SectionTitle
                      icon={Clock3}
                      title="Timeline Trip"
                      description="Timestamp utama perjalanan box."
                    />

                    <div className="d-flex flex-column gap-2">
                      <InfoRow
                        icon={Send}
                        label="BERANGKAT"
                        value={formatDate(trip?.departed_at)}
                      />
                      <InfoRow icon={MapPin} label="SAMPAI" value={formatDate(trip?.arrived_at)} />
                      <InfoRow
                        icon={CheckCircle2}
                        label="SELESAI"
                        value={formatDate(trip?.completed_at)}
                      />
                    </div>
                  </SoftCard>

                  <SoftCard
                    className="mt-3"
                    style={{ backgroundColor: "rgba(234, 241, 251, 0.45)" }}
                  >
                    <div className="tracking-code mb-2">CATATAN</div>
                    <p
                      className="body-font mb-0"
                      style={{
                        color: "var(--airmail-ink)",
                        opacity: 0.68,
                        fontSize: "0.8rem",
                        lineHeight: 1.55,
                      }}
                    >
                      Upload bukti dibuat per shipment. Jika memilih semua shipment, foto yang sama
                      akan dicatat ke seluruh shipment dalam box ini.
                    </p>
                  </SoftCard>
                </div>
              </div>
            </div>
          )}
        </div>

        {isArriveOpen && (
          <ConfirmationModal
            title="Tandai Sampai Lokasi?"
            description="Trip akan dicatat sudah sampai di lokasi tujuan. Pastikan box sudah benar-benar tiba."
            confirmLabel="Ya, Sudah Sampai"
            isLoading={isSubmitting}
            onConfirm={handleArriveTrip}
            onClose={() => setIsArriveOpen(false)}
          />
        )}

        {isCompleteOpen && (
          <ConfirmationModal
            title="Konfirmasi Selesai Trip?"
            description="Trip akan ditandai selesai. Gunakan setelah box sudah discan dan bukti delivery sudah diupload bila diperlukan."
            confirmLabel="Ya, Selesai Trip"
            isLoading={isSubmitting}
            onConfirm={handleCompleteTrip}
            onClose={() => setIsCompleteOpen(false)}
          />
        )}

        {isScanOpen && (
          <ScanModal
            box={box}
            scanValue={scanValue}
            setScanValue={setScanValue}
            scanNotes={scanNotes}
            setScanNotes={setScanNotes}
            isLoading={isSubmitting}
            onSubmit={handleScanSubmit}
            onClose={() => setIsScanOpen(false)}
          />
        )}

        {isUploadOpen && (
          <UploadProofModal
            shipments={shipments}
            selectedShipmentId={selectedShipmentId}
            setSelectedShipmentId={setSelectedShipmentId}
            proofFile={proofFile}
            setProofFile={setProofFile}
            proofNotes={proofNotes}
            setProofNotes={setProofNotes}
            isLoading={isSubmitting}
            onSubmit={handleUploadProof}
            onClose={() => setIsUploadOpen(false)}
          />
        )}

        {scanResult && (
          <ScanResultModal
            type={scanResult.type}
            title={scanResult.title}
            message={scanResult.message}
            onRetry={handleOpenScanAgain}
            onClose={() => setScanResult(null)}
          />
        )}
      </div>
    </MainLayout>
  );
}
