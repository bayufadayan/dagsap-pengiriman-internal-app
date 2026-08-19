import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  AlertCircle,
  ArrowRight,
  Box,
  Boxes,
  CheckCircle2,
  Clock3,
  Inbox,
  Loader2,
  MapPin,
  MessageSquareWarning,
  PackageCheck,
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
import useAuthStore from "@/stores/authStore";
import ModalShell from "@/components/shared/ModalShell";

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

function safeText(value, fallback = "-") {
  if (value === null || value === undefined || value === "") return fallback;
  return value;
}

function getErrorMessage(error) {
  return (
    error?.response?.data?.message ||
    error?.response?.data?.error ||
    error?.message ||
    "Terjadi kesalahan. Silakan coba lagi."
  );
}

function getStatusMeta(status) {
  const normalizedStatus = String(status || "open").toLowerCase();

  const map = {
    open: {
      label: "Open",
      variant: "pending",
      icon: Box,
      description: "Box masih bisa diisi shipment.",
    },
    locked: {
      label: "Locked",
      variant: "transit",
      icon: CheckCircle2,
      description: "Box sudah dikunci dan siap pickup.",
    },
    picked_up: {
      label: "Picked Up",
      variant: "transit",
      icon: Truck,
      description: "Box sudah dibawa driver.",
    },
    completed: {
      label: "Selesai",
      variant: "done",
      icon: CheckCircle2,
      description: "Box sudah selesai diproses.",
    },
    cancelled: {
      label: "Batal",
      variant: "urgent",
      icon: XCircle,
      description: "Box sudah dibatalkan.",
    },
    pending: {
      label: "Pending",
      variant: "pending",
      icon: Clock3,
      description: "Shipment menunggu diproses.",
    },
    at_origin: {
      label: "Di Asal",
      variant: "pending",
      icon: MapPin,
      description: "Shipment berada di lokasi asal.",
    },
    boxed: {
      label: "Masuk Box",
      variant: "transit",
      icon: Box,
      description: "Shipment sudah masuk box.",
    },
    ready_for_pickup: {
      label: "Siap Pickup",
      variant: "transit",
      icon: PackageCheck,
      description: "Shipment siap dijemput.",
    },
    in_transit: {
      label: "Dalam Perjalanan",
      variant: "transit",
      icon: Truck,
      description: "Shipment sedang dibawa driver.",
    },
    at_location: {
      label: "Di Lokasi",
      variant: "pending",
      icon: MapPin,
      description: "Shipment berada di lokasi tujuan atau transit.",
    },
    completed_shipment: {
      label: "Selesai",
      variant: "done",
      icon: CheckCircle2,
      description: "Shipment selesai.",
    },
  };

  return (
    map[normalizedStatus] || {
      label: normalizedStatus.replaceAll("_", " ") || "-",
      variant: "pending",
      icon: Clock3,
      description: "Status belum dikenali oleh tampilan.",
    }
  );
}

function normalizeDashboardPayload(response) {
  return response?.data?.data || response?.data || null;
}

function getActiveBoxes(dashboard) {
  if (!dashboard) return [];
  if (Array.isArray(dashboard.active_boxes)) return dashboard.active_boxes;
  if (Array.isArray(dashboard.activeBoxes)) return dashboard.activeBoxes;
  if (Array.isArray(dashboard.boxes)) return dashboard.boxes;
  return [];
}

function getBoxShipmentCount(box) {
  if (!box) return 0;
  if (typeof box.shipment_count === "number") return box.shipment_count;
  if (typeof box.shipments_count === "number") return box.shipments_count;
  if (typeof box.current_count === "number") return box.current_count;
  if (Array.isArray(box.shipments)) return box.shipments.length;
  if (Array.isArray(box.boxShipments)) return box.boxShipments.length;
  return 0;
}

function getBoxLocation(box) {
  return box?.location || box?.currentLocation || box?.originLocation || null;
}

function getBoxShipments(box) {
  if (Array.isArray(box?.shipments)) return box.shipments;
  if (Array.isArray(box?.boxShipments)) {
    return box.boxShipments.map((item) => item.shipment || item.Shipment || item).filter(Boolean);
  }
  return [];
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

// tone: "default" | "attention" | "urgent" — purely visual accent so the
// PIC's eye is drawn to numbers that actually need action, without adding
// any new data or logic.
function StatCard({ icon: Icon, label, value, description, tone = "default" }) {
  const toneStyles = {
    default: {
      iconBg: "var(--airmail-pale)",
      iconColor: "var(--airmail-ink)",
      borderLeft: undefined,
    },
    attention: {
      iconBg: "rgba(37, 99, 235, 0.12)",
      iconColor: "var(--airmail-mid)",
      borderLeft: "3px solid var(--airmail-mid)",
    },
    urgent: {
      iconBg: "rgba(200, 72, 42, 0.12)",
      iconColor: "#c8482a",
      borderLeft: "3px solid #c8482a",
    },
  };
  const active = toneStyles[tone] || toneStyles.default;

  return (
    <SoftCard style={active.borderLeft ? { borderLeft: active.borderLeft } : undefined}>
      <div className="d-flex align-items-start justify-content-between gap-3">
        <div style={{ minWidth: 0 }}>
          <p className="body-font mb-1" style={{ color: "var(--airmail-ink)", opacity: 0.62, fontSize: "0.78rem" }}>
            {label}
          </p>

          <h2 className="header-font fw-bold mb-1" style={{ color: "var(--airmail-ink)", fontSize: "1.45rem" }}>
            {value ?? 0}
          </h2>

          <p className="body-font mb-0" style={{ color: "var(--airmail-ink)", opacity: 0.55, fontSize: "0.76rem" }}>
            {description}
          </p>
        </div>

        <div
          className="d-flex align-items-center justify-content-center flex-shrink-0"
          style={{
            width: 42,
            height: 42,
            borderRadius: 8,
            backgroundColor: active.iconBg,
            color: active.iconColor,
          }}
        >
          <Icon size={20} />
        </div>
      </div>
    </SoftCard>
  );
}

function InfoRow({ label, value, badgeVariant }) {
  return (
    <div className="tracking-row d-flex align-items-center justify-content-between gap-3">
      <div style={{ minWidth: 0 }}>
        <div className="tracking-code mb-1">{label}</div>
        <div className="body-font text-truncate" style={{ color: "var(--airmail-ink)", fontSize: "0.84rem" }}>
          {safeText(value)}
        </div>
      </div>

      {badgeVariant && <span className={`status-stamp status-stamp--${badgeVariant}`}>{safeText(value, 0)}</span>}
    </div>
  );
}

// Small pill used for compact box metadata (shipment count, locked/picked
// timestamps). Replaces the old duplicated status/shipment grid tiles.
function MetaChip({ icon: Icon, children }) {
  return (
    <span
      className="d-inline-flex align-items-center gap-1 body-font fw-semibold"
      style={{
        backgroundColor: "rgba(234, 241, 251, 0.6)",
        border: "1px solid var(--airmail-pale)",
        borderRadius: 999,
        padding: "0.3rem 0.7rem",
        fontSize: "0.76rem",
        color: "var(--airmail-ink)",
      }}
    >
      <Icon size={13} />
      {children}
    </span>
  );
}

function BoxCard({ box, onClick }) {
  const statusMeta = getStatusMeta(box?.status);
  const location = getBoxLocation(box);
  const shipments = getBoxShipments(box);
  const shipmentCount = getBoxShipmentCount(box);
  const previewShipments = shipments.slice(0, 2);
  const remainingShipments = shipments.length - previewShipments.length;

  return (
    <button
      type="button"
      onClick={onClick}
      className="tracking-row w-100 text-start"
      style={{
        backgroundColor: "#F8F9FA",
        borderRadius: 8,
        padding: "1rem",
        border: "1px solid #c3c6d6",
      }}
    >
      {/* Header: identitas box + status (satu-satunya tempat status ditampilkan) */}
      <div className="d-flex align-items-start justify-content-between gap-3 mb-2">
        <div style={{ minWidth: 0 }}>
          <div className="tracking-code mb-1">
            {safeText(location?.code || box?.location_code || box?.location_id, "BOX")}
          </div>

          <h3
            className="body-font fw-bold text-truncate mb-1"
            style={{ color: "var(--airmail-ink)", fontSize: "0.95rem" }}
          >
            {safeText(box?.code)}
          </h3>

          <p
            className="body-font mb-0 text-truncate"
            style={{ color: "var(--airmail-ink)", opacity: 0.58, fontSize: "0.76rem" }}
          >
            {safeText(location?.name || box?.location_name, "Lokasi PIC")} · {formatDate(box?.box_date)}
          </p>
        </div>

        <span className={`status-stamp status-stamp--${statusMeta.variant}`}>{statusMeta.label}</span>
      </div>

      {/* Meta ringkas: hanya tampil kalau datanya memang ada */}
      <div className="d-flex flex-wrap align-items-center gap-2 mb-2">
        <MetaChip icon={PackageCheck}>{shipmentCount} shipment</MetaChip>

        {box?.locked_at && <MetaChip icon={CheckCircle2}>Locked {formatDateTime(box.locked_at)}</MetaChip>}

        {box?.picked_up_at && <MetaChip icon={Truck}>Picked up {formatDateTime(box.picked_up_at)}</MetaChip>}
      </div>

      {box?.notes && (
        <p className="body-font mb-2" style={{ color: "var(--airmail-ink)", opacity: 0.62, fontSize: "0.78rem" }}>
          {box.notes}
        </p>
      )}

      {previewShipments.length > 0 && (
        <div className="d-flex flex-column gap-2 mt-2 pt-2" style={{ borderTop: "1px solid var(--airmail-pale)" }}>
          <div className="tracking-code">ISI BOX</div>

          {previewShipments.map((shipment) => {
            const shipmentStatus = getStatusMeta(shipment?.status);

            return (
              <div
                key={shipment?.id || shipment?.code}
                className="d-flex align-items-center justify-content-between gap-2"
              >
                <div style={{ minWidth: 0 }}>
                  <div
                    className="body-font fw-semibold text-truncate"
                    style={{ color: "var(--airmail-ink)", fontSize: "0.82rem" }}
                  >
                    {safeText(shipment?.code)}
                  </div>
                  <div
                    className="body-font text-truncate"
                    style={{ color: "var(--airmail-ink)", opacity: 0.6, fontSize: "0.76rem" }}
                  >
                    {safeText(shipment?.sender_name)} → {safeText(shipment?.recipient_name)}
                  </div>
                </div>

                <span className={`status-stamp status-stamp--${shipmentStatus.variant}`}>{shipmentStatus.label}</span>
              </div>
            );
          })}

          {remainingShipments > 0 && (
            <p className="body-font mb-0" style={{ color: "var(--airmail-mid)", fontSize: "0.76rem" }}>
              +{remainingShipments} shipment lainnya
            </p>
          )}
        </div>
      )}

      <div
        className="d-flex align-items-center gap-2 mt-3 pt-3 body-font fw-semibold"
        style={{
          color: "var(--airmail-mid)",
          fontSize: "0.8rem",
          borderTop: "1px solid var(--airmail-pale)",
        }}
      >
        Lihat Detail Box
        <ArrowRight size={15} />
      </div>
    </button>
  );
}

function PickupCancellationCard({ request, onReview }) {
  return (
    <div
      className="tracking-row"
      style={{ backgroundColor: "#fffaf8", border: "1px solid #e8c5bb", borderRadius: 8, padding: "1rem" }}
    >
      <div className="d-flex align-items-start justify-content-between gap-3 mb-3">
        <div style={{ minWidth: 0 }}>
          <div className="tracking-code mb-1">{safeText(request.trip_code, "PICKUP")}</div>
          <h3 className="header-font fw-bold mb-1" style={{ color: "var(--airmail-ink)", fontSize: "0.95rem" }}>
            {safeText(request.box?.code, "Box")}
          </h3>
          <p className="body-font mb-0" style={{ color: "var(--airmail-ink)", opacity: 0.62, fontSize: "0.78rem" }}>
            Driver: {safeText(request.driver?.name)} · {formatDateTime(request.requested_at)}
          </p>
        </div>
        <span className="status-stamp status-stamp--urgent">Menunggu review</span>
      </div>

      <div
        className="body-font mb-3"
        style={{ color: "var(--airmail-ink)", backgroundColor: "#fff", borderRadius: 7, padding: ".75rem", fontSize: ".82rem" }}
      >
        <div className="tracking-code mb-1">ALASAN DRIVER</div>
        {safeText(request.reason)}
      </div>

      <div className="d-flex flex-column flex-sm-row gap-2">
        <button
          type="button"
          onClick={() => onReview(request, "rejected")}
          className="btn fw-semibold flex-fill d-flex align-items-center justify-content-center gap-2"
          style={{ minHeight: 40, color: "#b43b3b", border: "1px solid #d9a69c", fontSize: ".8rem" }}
        >
          <XCircle size={15} /> Tolak
        </button>
        <button
          type="button"
          onClick={() => onReview(request, "approved")}
          className="btn fw-semibold flex-fill d-flex align-items-center justify-content-center gap-2"
          style={{ minHeight: 40, color: "#fff", backgroundColor: "#4f8a67", border: 0, fontSize: ".8rem" }}
        >
          <CheckCircle2 size={15} /> Setujui
        </button>
      </div>
    </div>
  );
}

function ReviewCancellationModal({ target, decision, notes, onNotesChange, errorMessage, isLoading, onClose, onSubmit }) {
  if (!target) return null;
  const isApprove = decision === "approved";

  return (
    <ModalShell maxWidth={520} onClose={isLoading ? undefined : onClose}>
      <div className="p-3 p-md-4">
        <div className="d-flex align-items-start gap-3 mb-3">
          <div
            className="d-flex align-items-center justify-content-center flex-shrink-0"
            style={{
              width: 42,
              height: 42,
              borderRadius: 8,
              color: isApprove ? "#356b4a" : "#b43b3b",
              backgroundColor: isApprove ? "#e7f4ec" : "rgba(180, 59, 59, 0.1)",
            }}
          >
            {isApprove ? <CheckCircle2 size={20} /> : <XCircle size={20} />}
          </div>
          <div>
            <h2 className="header-font fw-bold mb-1" style={{ color: "var(--airmail-ink)", fontSize: "1.05rem" }}>
              {isApprove ? "Setujui Pembatalan Pickup?" : "Tolak Pembatalan Pickup?"}
            </h2>
            <p className="body-font mb-0" style={{ color: "var(--airmail-ink)", opacity: 0.62, fontSize: "0.82rem" }}>
              {isApprove
                ? "Assignment driver akan dilepas dan box dapat langsung ditugaskan kembali."
                : "Driver dapat kembali melanjutkan pickup setelah permintaan ditolak."}
            </p>
          </div>
        </div>

        <div className="d-flex flex-column gap-2 mb-3">
          <InfoRow label="DRIVER" value={target.driver?.name} />
          <InfoRow label="BOX" value={target.box?.code} />
          <div className="tracking-row">
            <div className="tracking-code mb-1">ALASAN</div>
            <div className="body-font" style={{ color: "var(--airmail-ink)", fontSize: ".84rem", whiteSpace: "pre-wrap" }}>
              {safeText(target.reason)}
            </div>
          </div>
        </div>

        <label className="tracking-code d-block mb-2" htmlFor="pickup-review-notes">
          CATATAN PIC (OPSIONAL)
        </label>
        <textarea
          id="pickup-review-notes"
          value={notes}
          onChange={(event) => onNotesChange(event.target.value)}
          rows={3}
          maxLength={1000}
          disabled={isLoading}
          className="form-control body-font"
          placeholder="Tambahkan penjelasan keputusan untuk driver."
          style={{ border: "1px solid #c3c6d6", borderRadius: 8, boxShadow: "none", fontSize: ".84rem" }}
        />

        {errorMessage && (
          <p className="body-font mb-0 mt-2" style={{ color: "#c8482a", fontSize: ".8rem" }}>
            {errorMessage}
          </p>
        )}

        <div className="d-flex flex-column flex-sm-row gap-2 mt-4">
          <button
            type="button"
            onClick={onClose}
            disabled={isLoading}
            className="btn fw-semibold flex-fill"
            style={{ minHeight: 44, border: "1px solid #c3c6d6" }}
          >
            Kembali
          </button>
          <button
            type="button"
            onClick={onSubmit}
            disabled={isLoading}
            className="btn fw-semibold flex-fill d-flex align-items-center justify-content-center gap-2"
            style={{ minHeight: 44, color: "#fff", backgroundColor: isApprove ? "#4f8a67" : "#b43b3b", border: 0 }}
          >
            {isLoading ? <Loader2 size={15} className="spin" /> : isApprove ? <CheckCircle2 size={15} /> : <XCircle size={15} />}
            Konfirmasi
          </button>
        </div>
      </div>
    </ModalShell>
  );
}

// variant "primary" dipakai untuk aksi utama (Scan Cepat) supaya menonjol
// dan tidak perlu ada tombol duplikat lain di halaman.
function QuickAction({ icon: Icon, label, description, onClick, variant = "default" }) {
  const isPrimary = variant === "primary";

  return (
    <button
      type="button"
      onClick={onClick}
      className="btn w-100 text-start d-flex align-items-center gap-3"
      style={{
        border: isPrimary ? "none" : "1px solid #c3c6d6",
        borderRadius: 8,
        padding: "0.85rem",
        color: isPrimary ? "var(--airmail-white)" : "var(--airmail-ink)",
        backgroundColor: isPrimary ? "var(--airmail-mid)" : "#fff",
      }}
    >
      <div
        className="d-flex align-items-center justify-content-center flex-shrink-0"
        style={{
          width: 38,
          height: 38,
          borderRadius: 8,
          backgroundColor: isPrimary ? "rgba(255,255,255,0.18)" : "var(--airmail-pale)",
          color: isPrimary ? "var(--airmail-white)" : "var(--airmail-ink)",
        }}
      >
        <Icon size={18} />
      </div>

      <div style={{ minWidth: 0 }}>
        <div className="body-font fw-semibold" style={{ fontSize: "0.84rem" }}>
          {label}
        </div>
        <div className="body-font" style={{ opacity: isPrimary ? 0.85 : 0.58, fontSize: "0.75rem" }}>
          {description}
        </div>
      </div>
    </button>
  );
}

function LoadingState() {
  return (
    <SoftCard>
      <div className="d-flex align-items-center justify-content-center gap-2 py-5">
        <Loader2 size={18} className="spin" color="var(--airmail-ink)" />
        <span className="body-font" style={{ color: "var(--airmail-ink)", opacity: 0.68, fontSize: "0.86rem" }}>
          Memuat dashboard PIC...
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
          Gagal memuat dashboard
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

function EmptyBoxState() {
  return (
    <div className="text-center py-4">
      <Box size={30} color="var(--airmail-ink)" className="mb-2" />

      <h2 className="header-font fw-bold mb-1" style={{ color: "var(--airmail-ink)", fontSize: "1rem" }}>
        Belum ada box aktif
      </h2>

      <p className="body-font mb-0" style={{ color: "var(--airmail-ink)", opacity: 0.62, fontSize: "0.84rem" }}>
        Box open, locked, atau picked up di lokasi PIC akan muncul di sini.
      </p>
    </div>
  );
}

export default function PicDashboardPage() {
  const navigate = useNavigate();
  const currentUser = useAuthStore((state) => state.user);

  const [dashboard, setDashboard] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isError, setIsError] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [reviewTarget, setReviewTarget] = useState(null);
  const [reviewDecision, setReviewDecision] = useState("");
  const [reviewNotes, setReviewNotes] = useState("");
  const [reviewError, setReviewError] = useState("");
  const [isReviewSubmitting, setIsReviewSubmitting] = useState(false);

  const fetchDashboard = useCallback(async ({ silent = false } = {}) => {
    try {
      if (silent) {
        setIsRefreshing(true);
      } else {
        setIsLoading(true);
      }

      setIsError(false);
      setErrorMessage("");

      const response = await axiosInstance.get("/dashboard/pic");
      setDashboard(normalizeDashboardPayload(response));
    } catch (error) {
      setIsError(true);
      setErrorMessage(getErrorMessage(error));
      setDashboard(null);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchDashboard();
  }, [fetchDashboard]);

  const stats = dashboard?.stats || {};
  const activeBoxes = useMemo(() => getActiveBoxes(dashboard), [dashboard]);
  const pickupCancellationRequests = dashboard?.pickup_cancellation_requests || dashboard?.pickupCancellationRequests || [];

  const locationName =
    dashboard?.location?.name ||
    dashboard?.location_name ||
    activeBoxes[0]?.location?.name ||
    currentUser?.defaultLocation?.name ||
    currentUser?.location?.name ||
    "Lokasi PIC";

  const totalShipmentInBox = useMemo(() => {
    return activeBoxes.reduce((total, box) => total + Number(getBoxShipmentCount(box) || 0), 0);
  }, [activeBoxes]);

  const openBoxCount = useMemo(() => {
    return activeBoxes.filter((box) => box.status === "open").length;
  }, [activeBoxes]);

  const lockedBoxCount = useMemo(() => {
    return activeBoxes.filter((box) => box.status === "locked").length;
  }, [activeBoxes]);

  const incomingBoxTotal = stats.incoming_boxes ?? stats.incoming_trips ?? stats.incomingBoxes ?? 0;
  const readyForBoxTotal = stats.ready_for_box ?? stats.readyForBox ?? 0;
  const shipmentAtLocationTotal = stats.shipment_at_location ?? stats.shipmentAtLocation ?? 0;
  const complaintsTotal = stats.complaints ?? stats.active_complaints ?? 0;

  function handleOpenReview(request, decision) {
    setReviewTarget(request);
    setReviewDecision(decision);
    setReviewNotes("");
    setReviewError("");
  }

  async function handleSubmitReview() {
    if (!reviewTarget?.id || !reviewDecision) return;
    setIsReviewSubmitting(true);
    setReviewError("");

    try {
      await axiosInstance.patch(`/driver-trips/cancellation-requests/${reviewTarget.id}/review`, {
        decision: reviewDecision,
        review_notes: reviewNotes.trim() || null,
      });
      setReviewTarget(null);
      setReviewDecision("");
      setReviewNotes("");
      await fetchDashboard({ silent: true });
    } catch (error) {
      setReviewError(getErrorMessage(error));
    } finally {
      setIsReviewSubmitting(false);
    }
  }

  return (
    <MainLayout navItems={NAV_ITEMS_PIC} greeting={<Greeting />}>
      <div className="min-vh-100 min-vh-md-auto pb-5 pb-md-0">
        <div className="airmail-stripe airmail-stripe--top d-md-none" style={{ height: "10px" }} />

        <div className="pt-4 pb-2 d-none">
          <Greeting />
        </div>

        <div className="px-md-0">
          <div className="d-flex align-items-start justify-content-between gap-3 mt-3 mt-md-0 mb-4">
            <div>
              <p className="body-font mb-1" style={{ color: "var(--airmail-ink)", opacity: 0.65, fontSize: "0.8rem" }}>
                Operasional PIC {isRefreshing ? "· memperbarui..." : ""}
              </p>

              <h1 className="header-font fw-bold mb-1" style={{ color: "var(--airmail-ink)", fontSize: "1.35rem" }}>
                Dashboard PIC
              </h1>

              <div className="d-flex align-items-center gap-2">
                <MapPin size={15} color="var(--airmail-ink)" style={{ opacity: 0.58 }} />
                <span className="body-font" style={{ color: "var(--airmail-ink)", opacity: 0.62, fontSize: "0.8rem" }}>
                  {locationName}
                </span>
              </div>
            </div>

            <div className="d-none d-md-flex align-items-center gap-2">
              <button
                type="button"
                onClick={() => fetchDashboard({ silent: true })}
                disabled={isRefreshing || isLoading}
                className="btn d-flex align-items-center justify-content-center gap-2 fw-semibold"
                style={{
                  border: "1px solid #c3c6d6",
                  color: "var(--airmail-ink)",
                  borderRadius: 6,
                  padding: "0.7rem 1rem",
                  fontSize: "0.84rem",
                  opacity: isRefreshing || isLoading ? 0.65 : 1,
                }}
              >
                <RefreshCcw size={15} className={isRefreshing ? "spin" : ""} />
                Refresh
              </button>

              <button
                type="button"
                onClick={() => navigate("/pic/scan")}
                className="btn d-flex align-items-center justify-content-center gap-2 fw-semibold"
                style={{
                  backgroundColor: "var(--airmail-mid)",
                  color: "var(--airmail-white)",
                  borderRadius: 6,
                  border: "none",
                  padding: "0.7rem 1.15rem",
                  fontSize: "0.86rem",
                }}
              >
                <ScanLine size={16} />
                Scan Cepat
              </button>
            </div>
          </div>

          {isLoading && <LoadingState />}

          {isError && !isLoading && <ErrorState message={errorMessage} onRetry={() => fetchDashboard()} />}

          {!isLoading && !isError && dashboard && (
            <div className="row g-4">
              <div className="col-12 col-lg-8 order-lg-0">
                <div className="mb-3">
                  <SectionTitle
                    icon={Clock3}
                    title="Ringkasan"
                    description="Kondisi operasional lokasi kamu hari ini."
                  />
                </div>

                <div className="row g-3 mb-4">
                  <div className="col-12 col-md-6">
                    <StatCard
                      icon={PackageCheck}
                      label="Belum Masuk Box"
                      value={readyForBoxTotal}
                      description="Shipment yang perlu discan dan dimasukkan ke box."
                      tone={Number(readyForBoxTotal) > 0 ? "attention" : "default"}
                    />
                  </div>

                  <div className="col-12 col-md-6">
                    <StatCard
                      icon={Inbox}
                      label="Shipment di Lokasi"
                      value={shipmentAtLocationTotal}
                      description="Total shipment yang sedang berada di lokasi PIC."
                    />
                  </div>

                  <div className="col-12 col-md-6">
                    <StatCard
                      icon={Truck}
                      label="Incoming Box"
                      value={incomingBoxTotal}
                      description="Box/trip yang menuju ke lokasi PIC."
                    />
                  </div>

                  <div className="col-12 col-md-6">
                    <StatCard
                      icon={MessageSquareWarning}
                      label="Komplain"
                      value={complaintsTotal}
                      description="Komplain aktif yang perlu dicek PIC."
                      tone={Number(complaintsTotal) > 0 ? "urgent" : "default"}
                    />
                  </div>
                </div>

                {pickupCancellationRequests.length > 0 && (
                  <SoftCard className="mb-4" style={{ borderLeft: "3px solid #c8482a" }}>
                    <SectionTitle
                      icon={MessageSquareWarning}
                      title={`Pengajuan Pembatalan Pickup (${pickupCancellationRequests.length})`}
                      description="Tinjau alasan driver sebelum box ditugaskan kembali."
                    />
                    <div className="d-flex flex-column gap-2">
                      {pickupCancellationRequests.map((request) => (
                        <PickupCancellationCard key={request.id} request={request} onReview={handleOpenReview} />
                      ))}
                    </div>
                  </SoftCard>
                )}

                <SoftCard>
                  <SectionTitle
                    icon={Boxes}
                    title={`Box Aktif di Lokasi${activeBoxes.length ? ` (${activeBoxes.length})` : ""}`}
                    description="Daftar box aktif beserta jumlah shipment di dalamnya."
                  />

                  {activeBoxes.length === 0 && <EmptyBoxState />}

                  {activeBoxes.length > 0 && (
                    <div className="d-flex flex-column gap-2">
                      {activeBoxes.map((box) => (
                        <BoxCard key={box.id || box.code} box={box} onClick={() => navigate(`/pic/boxes/${box.id}`)} />
                      ))}
                    </div>
                  )}
                </SoftCard>
              </div>

              <div className="col-12 col-lg-4">
                <div className="position-sticky d-none" style={{ top: 24 }}>
                  <SoftCard>
                    <div className="airmail-stripe mb-3" style={{ height: 6, borderRadius: 999 }} />

                    <SectionTitle icon={QrCode} title="Aksi Cepat" description="Shortcut kerja utama PIC di lokasi." />

                    <div className="d-flex flex-column gap-2">
                      <QuickAction
                        icon={ScanLine}
                        label="Scan Cepat"
                        description="Scan shipment untuk proses masuk / keluar lokasi."
                        onClick={() => navigate("/pic/scan")}
                        variant="primary"
                      />

                      <QuickAction
                        icon={Box}
                        label="Kelola Box"
                        description="Lihat, isi, dan kunci box aktif."
                        onClick={() => navigate("/pic/boxes")}
                      />
                    </div>
                  </SoftCard>

                  {/* Hide dulu */}
                  <SoftCard className="mt-3 d-none">
                    <SectionTitle
                      icon={Clock3}
                      title="Ringkasan Hari Ini"
                      description="Gambaran cepat kondisi operasional."
                    />

                    <div className="d-flex flex-column gap-2">
                      <InfoRow label="TOTAL BOX AKTIF" value={activeBoxes.length} badgeVariant="transit" />
                      <InfoRow label="BOX OPEN" value={openBoxCount} badgeVariant="pending" />
                      <InfoRow label="BOX LOCKED" value={lockedBoxCount} badgeVariant="transit" />
                      <InfoRow label="SHIPMENT DALAM BOX" value={totalShipmentInBox} badgeVariant="pending" />
                    </div>
                  </SoftCard>

                  {/* hide dulu */}
                  <SoftCard className="mt-3 d-none" style={{ backgroundColor: "rgba(234, 241, 251, 0.45)" }}>
                    <div className="d-flex align-items-center gap-2 mb-2">
                      <RefreshCcw size={16} color="var(--airmail-ink)" />
                      <div className="tracking-code">INFO OPERASIONAL</div>
                    </div>

                    <p
                      className="body-font mb-0"
                      style={{ color: "var(--airmail-ink)", opacity: 0.68, fontSize: "0.8rem" }}
                    >
                      Prioritaskan shipment yang belum masuk box, lalu kunci box jika sudah siap untuk pickup driver.
                    </p>
                  </SoftCard>
                </div>
              </div>
            </div>
          )}
        </div>

        <ReviewCancellationModal
          target={reviewTarget}
          decision={reviewDecision}
          notes={reviewNotes}
          onNotesChange={setReviewNotes}
          errorMessage={reviewError}
          isLoading={isReviewSubmitting}
          onClose={() => {
            if (!isReviewSubmitting) {
              setReviewTarget(null);
              setReviewDecision("");
              setReviewNotes("");
              setReviewError("");
            }
          }}
          onSubmit={handleSubmitReview}
        />
      </div>
    </MainLayout>
  );
}
