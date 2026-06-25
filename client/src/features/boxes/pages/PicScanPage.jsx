import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  AlertCircle,
  ArrowRight,
  Boxes,
  CheckCircle2,
  Clock3,
  Loader2,
  MapPin,
  Package,
  PackagePlus,
  QrCode,
  RefreshCcw,
  ScanLine,
  Truck,
  X,
  XCircle,
} from "lucide-react";

import MainLayout from "@/layouts/MainLayout";
import Greeting from "@/features/dashboard/components/Greeting";
import { NAV_ITEMS_PIC } from "@/lib/constants/navPic";
import axiosInstance from "@/lib/api/axiosInstance";
import useAuthStore from "@/stores/authStore";

function safeText(value, fallback = "-") {
  if (value === null || value === undefined || value === "") return fallback;
  return value;
}

function getErrorMessage(error, fallback = "Terjadi kesalahan. Silakan coba lagi.") {
  return error?.response?.data?.message || error?.message || fallback;
}

function resolveLocationId(user) {
  return (
    user?.default_location_id ||
    user?.location_id ||
    user?.location?.id ||
    user?.defaultLocation?.id ||
    ""
  );
}

function resolveLocationName(user) {
  return user?.defaultLocation?.name || user?.location?.name || "Lokasi PIC";
}

function resolveRows(payload) {
  if (Array.isArray(payload?.data?.rows)) return payload.data.rows;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.rows)) return payload.rows;
  if (Array.isArray(payload)) return payload;
  if (payload?.data?.id) return [payload.data];
  if (payload?.id) return [payload];
  return [];
}

function getBoxShipmentCount(box) {
  if (Array.isArray(box?.shipments)) return box.shipments.length;
  return Number(box?.shipment_count || box?.shipments_count || box?.current_count || 0);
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

function getBoxStatusMeta(status) {
  const map = {
    open: { label: "Open", variant: "pending", icon: PackagePlus },
    locked: { label: "Terkunci", variant: "transit", icon: Boxes },
    picked_up: { label: "Dibawa", variant: "transit", icon: Truck },
    completed: { label: "Selesai", variant: "done", icon: CheckCircle2 },
    cancelled: { label: "Batal", variant: "urgent", icon: XCircle },
  };

  return map[status] || { label: status || "-", variant: "pending", icon: Package };
}

function getTripStatusMeta(status) {
  const map = {
    assigned: { label: "Assigned", variant: "pending", icon: Clock3 },
    ready: { label: "Ready", variant: "pending", icon: Clock3 },
    departed: { label: "Berangkat", variant: "transit", icon: Truck },
    in_transit: { label: "Dalam Perjalanan", variant: "transit", icon: Truck },
    arrived: { label: "Tiba", variant: "done", icon: MapPin },
    completed: { label: "Selesai", variant: "done", icon: CheckCircle2 },
    cancelled: { label: "Batal", variant: "urgent", icon: XCircle },
  };

  return map[status] || { label: status || "-", variant: "pending", icon: Clock3 };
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

function ModalShell({ children, onClose, maxWidth = 560 }) {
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
          border: "1px solid var(--airmail-pale)",
          color: "var(--airmail-ink)",
        }}
      >
        <X size={16} />
      </button>
    </div>
  );
}

// eslint-disable-next-line no-unused-vars
function LoadingBlock({ text }) {
  return (
    <SoftCard>
      <div className="d-flex align-items-center justify-content-center gap-2 py-5">
        <Loader2 size={18} className="spin" color="var(--airmail-ink)" />
        <span
          className="body-font"
          style={{ color: "var(--airmail-ink)", opacity: 0.68, fontSize: "0.86rem" }}
        >
          {text}
        </span>
      </div>
    </SoftCard>
  );
}

function EmptyBox({ icon: Icon, title, description }) {
  return (
    <div className="text-center py-4">
      <Icon size={34} color="var(--airmail-ink)" style={{ opacity: 0.45 }} />
      <h3
        className="header-font fw-bold mt-3 mb-1"
        style={{ color: "var(--airmail-ink)", fontSize: "1rem" }}
      >
        {title}
      </h3>
      <p
        className="body-font mb-0"
        style={{ color: "var(--airmail-ink)", opacity: 0.62, fontSize: "0.84rem" }}
      >
        {description}
      </p>
    </div>
  );
}

function ActionCard({ icon: Icon, title, description, badge, onClick, tone = "normal" }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="btn w-100 text-start"
      style={{
        border: "1px solid var(--airmail-pale)",
        borderRadius: 10,
        padding: "1.1rem",
        color: "var(--airmail-ink)",
        backgroundColor: tone === "primary" ? "rgba(234, 241, 251, 0.55)" : "#fff",
      }}
    >
      <div className="d-flex align-items-start justify-content-between gap-3">
        <div className="d-flex align-items-start gap-3" style={{ minWidth: 0 }}>
          <div
            className="d-flex align-items-center justify-content-center flex-shrink-0"
            style={{
              width: 44,
              height: 44,
              borderRadius: 8,
              backgroundColor: tone === "primary" ? "var(--airmail-mid)" : "var(--airmail-pale)",
              color: tone === "primary" ? "var(--airmail-white)" : "var(--airmail-ink)",
            }}
          >
            <Icon size={21} />
          </div>
          <div style={{ minWidth: 0 }}>
            <div className="tracking-code mb-1">{badge}</div>
            <h2
              className="header-font fw-bold mb-1"
              style={{ color: "var(--airmail-ink)", fontSize: "1.02rem" }}
            >
              {title}
            </h2>
            <p
              className="body-font mb-0"
              style={{
                color: "var(--airmail-ink)",
                opacity: 0.62,
                fontSize: "0.8rem",
                lineHeight: 1.55,
              }}
            >
              {description}
            </p>
          </div>
        </div>
        <ArrowRight size={18} color="var(--airmail-ink)" style={{ opacity: 0.55, marginTop: 8 }} />
      </div>
    </button>
  );
}

function BoxOption({ box, isSelected, onClick }) {
  const statusMeta = getBoxStatusMeta(box.status);
  const StatusIcon = statusMeta.icon;

  return (
    <button
      type="button"
      onClick={onClick}
      className="tracking-row w-100 text-start"
      style={{
        borderRadius: 8,
        backgroundColor: isSelected ? "rgba(234, 241, 251, 0.65)" : "#fff",
        border: isSelected ? "1px solid var(--airmail-mid)" : "1px solid var(--airmail-pale)",
      }}
    >
      <div className="d-flex align-items-start justify-content-between gap-3">
        <div className="d-flex align-items-start gap-3" style={{ minWidth: 0 }}>
          <div
            className="d-flex align-items-center justify-content-center flex-shrink-0"
            style={{
              width: 38,
              height: 38,
              borderRadius: 8,
              backgroundColor: "var(--airmail-pale)",
              color: "var(--airmail-ink)",
            }}
          >
            <StatusIcon size={18} />
          </div>
          <div style={{ minWidth: 0 }}>
            <div className="tracking-code mb-1">
              {box.location?.code || box.location_code || "BOX"}
            </div>
            <div
              className="body-font fw-bold text-truncate"
              style={{ color: "var(--airmail-ink)", fontSize: "0.9rem" }}
            >
              {safeText(box.code)}
            </div>
            <div
              className="body-font text-truncate"
              style={{ color: "var(--airmail-ink)", opacity: 0.58, fontSize: "0.76rem" }}
            >
              {safeText(box.location?.name || box.location_name)} · {getBoxShipmentCount(box)}{" "}
              shipment
            </div>
          </div>
        </div>
        <span className={`status-stamp status-stamp--${statusMeta.variant}`}>
          {statusMeta.label}
        </span>
      </div>
    </button>
  );
}

function IncomingBoxOption({ box, isSelected, onClick }) {
  const trip = box.driverTrip || box.driver_trip || {};
  const statusMeta = getTripStatusMeta(trip.status);
  const StatusIcon = statusMeta.icon;

  return (
    <button
      type="button"
      onClick={onClick}
      className="tracking-row w-100 text-start"
      style={{
        borderRadius: 8,
        backgroundColor: isSelected ? "rgba(234, 241, 251, 0.65)" : "#fff",
        border: isSelected ? "1px solid var(--airmail-mid)" : "1px solid var(--airmail-pale)",
      }}
    >
      <div className="d-flex align-items-start justify-content-between gap-3 mb-2">
        <div className="d-flex align-items-start gap-3" style={{ minWidth: 0 }}>
          <div
            className="d-flex align-items-center justify-content-center flex-shrink-0"
            style={{
              width: 38,
              height: 38,
              borderRadius: 8,
              backgroundColor: "var(--airmail-pale)",
              color: "var(--airmail-ink)",
            }}
          >
            <StatusIcon size={18} />
          </div>
          <div style={{ minWidth: 0 }}>
            <div className="tracking-code mb-1">{safeText(trip.code, "TRIP")}</div>
            <div
              className="body-font fw-bold text-truncate"
              style={{ color: "var(--airmail-ink)", fontSize: "0.9rem" }}
            >
              {safeText(box.code)}
            </div>
            <div
              className="body-font text-truncate"
              style={{ color: "var(--airmail-ink)", opacity: 0.58, fontSize: "0.76rem" }}
            >
              {safeText(trip.fromLocation?.name || box.location?.name)} →{" "}
              {safeText(trip.toLocation?.name || trip.destinationLocation?.name)}
            </div>
          </div>
        </div>
        <span className={`status-stamp status-stamp--${statusMeta.variant}`}>
          {statusMeta.label}
        </span>
      </div>

      <div className="row g-2">
        <div className="col-6">
          <div className="tracking-code">SHIPMENT</div>
          <div
            className="body-font fw-semibold"
            style={{ color: "var(--airmail-ink)", fontSize: "0.82rem" }}
          >
            {getBoxShipmentCount(box)} item
          </div>
        </div>
        <div className="col-6">
          <div className="tracking-code">ETA / UPDATE</div>
          <div
            className="body-font fw-semibold text-truncate"
            style={{ color: "var(--airmail-ink)", fontSize: "0.82rem" }}
          >
            {formatDateTime(trip.arrived_at || trip.departed_at || box.updated_at)}
          </div>
        </div>
      </div>
    </button>
  );
}

function SelectBoxModal({
  boxes,
  selectedId,
  onSelect,
  onNext,
  onClose,
  isLoading,
  isFetching,
  onRefresh,
}) {
  return (
    <ModalShell onClose={onClose} maxWidth={680}>
      <div className="p-3 p-md-4">
        <ModalHeader
          icon={PackagePlus}
          title="Pilih Box Tujuan"
          description="Pilih box open yang akan menerima shipment hasil scan."
          onClose={onClose}
        />

        {isLoading ? (
          <div className="py-4 d-flex justify-content-center align-items-center gap-2">
            <Loader2 size={17} className="spin" color="var(--airmail-ink)" />
            <span
              className="body-font"
              style={{ color: "var(--airmail-ink)", opacity: 0.65, fontSize: "0.84rem" }}
            >
              Memuat box open...
            </span>
          </div>
        ) : boxes.length === 0 ? (
          <EmptyBox
            icon={Boxes}
            title="Belum ada box open"
            description="Buat atau buka box terlebih dahulu dari menu Kelola Box."
          />
        ) : (
          <div
            className="d-flex flex-column gap-2"
            style={{ maxHeight: "56vh", overflowY: "auto" }}
          >
            {boxes.map((box) => (
              <BoxOption
                key={box.id}
                box={box}
                isSelected={selectedId === box.id}
                onClick={() => onSelect(box.id)}
              />
            ))}
          </div>
        )}

        <div className="d-flex flex-column flex-md-row gap-2 mt-3">
          <GhostButton onClick={onRefresh} disabled={isFetching} style={{ flex: 1 }}>
            {isFetching ? <Loader2 size={16} className="spin" /> : <RefreshCcw size={16} />}
            Refresh
          </GhostButton>
          <PrimaryButton onClick={onNext} disabled={!selectedId} style={{ flex: 1 }}>
            Next
            <ArrowRight size={16} />
          </PrimaryButton>
        </div>
      </div>
    </ModalShell>
  );
}

function SelectIncomingModal({
  boxes,
  selectedId,
  onSelect,
  onNext,
  onClose,
  isLoading,
  isFetching,
  onRefresh,
}) {
  return (
    <ModalShell onClose={onClose} maxWidth={720}>
      <div className="p-3 p-md-4">
        <ModalHeader
          icon={Truck}
          title="Pilih Trip / Box yang Sampai"
          description="Pilih box incoming yang akan discan saat tiba di lokasi PIC."
          onClose={onClose}
        />

        {isLoading ? (
          <div className="py-4 d-flex justify-content-center align-items-center gap-2">
            <Loader2 size={17} className="spin" color="var(--airmail-ink)" />
            <span
              className="body-font"
              style={{ color: "var(--airmail-ink)", opacity: 0.65, fontSize: "0.84rem" }}
            >
              Memuat incoming box...
            </span>
          </div>
        ) : boxes.length === 0 ? (
          <EmptyBox
            icon={Truck}
            title="Belum ada incoming box"
            description="Trip yang menuju lokasi ini akan muncul di sini."
          />
        ) : (
          <div
            className="d-flex flex-column gap-2"
            style={{ maxHeight: "56vh", overflowY: "auto" }}
          >
            {boxes.map((box) => (
              <IncomingBoxOption
                key={box.id}
                box={box}
                isSelected={selectedId === box.id}
                onClick={() => onSelect(box.id)}
              />
            ))}
          </div>
        )}

        <div className="d-flex flex-column flex-md-row gap-2 mt-3">
          <GhostButton onClick={onRefresh} disabled={isFetching} style={{ flex: 1 }}>
            {isFetching ? <Loader2 size={16} className="spin" /> : <RefreshCcw size={16} />}
            Refresh
          </GhostButton>
          <PrimaryButton onClick={onNext} disabled={!selectedId} style={{ flex: 1 }}>
            Next
            <ArrowRight size={16} />
          </PrimaryButton>
        </div>
      </div>
    </ModalShell>
  );
}

function Toast({ toast, onClose }) {
  if (!toast) return null;

  const isSuccess = toast.variant === "success";

  return (
    <div
      className="position-fixed start-50 translate-middle-x"
      style={{ bottom: 22, zIndex: 1060, width: "min(92vw, 420px)" }}
    >
      <div
        className="kpi-card d-flex align-items-start gap-3"
        style={{
          borderRadius: 10,
          border: "1px solid var(--airmail-pale)",
          padding: "0.95rem",
          boxShadow: "0 14px 34px rgba(26,43,76,0.12)",
        }}
      >
        {isSuccess ? (
          <CheckCircle2 size={20} color="var(--airmail-mid)" />
        ) : (
          <AlertCircle size={20} color="#c8482a" />
        )}
        <div className="flex-grow-1">
          <div
            className="body-font fw-semibold"
            style={{ color: "var(--airmail-ink)", fontSize: "0.86rem" }}
          >
            {toast.title}
          </div>
          <div
            className="body-font"
            style={{ color: "var(--airmail-ink)", opacity: 0.62, fontSize: "0.78rem" }}
          >
            {toast.message}
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="btn p-0"
          style={{ color: "var(--airmail-ink)", opacity: 0.6 }}
        >
          <X size={16} />
        </button>
      </div>
    </div>
  );
}

export default function PicScanPage() {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const locationId = resolveLocationId(user);
  const locationName = resolveLocationName(user);

  const [selectMode, setSelectMode] = useState(null);
  const [openBoxes, setOpenBoxes] = useState([]);
  const [incomingBoxes, setIncomingBoxes] = useState([]);
  const [selectedBoxId, setSelectedBoxId] = useState("");
  const [selectedIncomingBoxId, setSelectedIncomingBoxId] = useState("");
  const [isBoxLoading, setIsBoxLoading] = useState(false);
  const [isIncomingLoading, setIsIncomingLoading] = useState(false);
  const [isBoxFetching, setIsBoxFetching] = useState(false);
  const [isIncomingFetching, setIsIncomingFetching] = useState(false);
  const [toast, setToast] = useState(null);

  const selectedBox = useMemo(
    () => openBoxes.find((box) => box.id === selectedBoxId),
    [openBoxes, selectedBoxId],
  );
  const selectedIncomingBox = useMemo(
    () => incomingBoxes.find((box) => box.id === selectedIncomingBoxId),
    [incomingBoxes, selectedIncomingBoxId],
  );

  // eslint-disable-next-line react-hooks/immutability
  const showToast = useCallback((nextToast) => {
    setToast(nextToast);
    // eslint-disable-next-line react-hooks/immutability
    window.clearTimeout(showToast.timeoutId);
    showToast.timeoutId = window.setTimeout(() => setToast(null), 3600);
  }, []);

  const fetchOpenBoxes = useCallback(
    async ({ silent = false } = {}) => {
      if (!locationId) {
        setOpenBoxes([]);
        showToast({
          variant: "danger",
          title: "Lokasi belum tersedia",
          message: "Akun PIC belum punya lokasi default.",
        });
        return;
      }

      if (silent) setIsBoxFetching(true);
      else setIsBoxLoading(true);

      try {
        const response = await axiosInstance.get("/boxes/search", {
          params: { location_id: locationId, status: "open", q: "" },
        });
        const rows = resolveRows(response.data).filter((box) => box.status === "open");
        setOpenBoxes(rows);
        if (!selectedBoxId && rows[0]?.id) setSelectedBoxId(rows[0].id);
      } catch (error) {
        setOpenBoxes([]);
        showToast({
          variant: "danger",
          title: "Gagal memuat box",
          message: getErrorMessage(error, "Gagal mengambil daftar box open."),
        });
      } finally {
        setIsBoxLoading(false);
        setIsBoxFetching(false);
      }
    },
    [locationId, selectedBoxId, showToast],
  );

  const fetchIncomingBoxes = useCallback(
    async ({ silent = false } = {}) => {
      if (!locationId) {
        setIncomingBoxes([]);
        showToast({
          variant: "danger",
          title: "Lokasi belum tersedia",
          message: "Akun PIC belum punya lokasi default.",
        });
        return;
      }

      if (silent) setIsIncomingFetching(true);
      else setIsIncomingLoading(true);

      try {
        const response = await axiosInstance.get("/boxes/incoming", {
          params: { location_id: locationId },
        });
        const rows = resolveRows(response.data).filter((box) => {
          const trip = box.driverTrip || box.driver_trip;
          return trip && !["completed", "cancelled"].includes(trip.status);
        });
        setIncomingBoxes(rows);
        if (!selectedIncomingBoxId && rows[0]?.id) setSelectedIncomingBoxId(rows[0].id);
      } catch (error) {
        setIncomingBoxes([]);
        showToast({
          variant: "danger",
          title: "Gagal memuat incoming",
          message: getErrorMessage(error, "Gagal mengambil incoming box."),
        });
      } finally {
        setIsIncomingLoading(false);
        setIsIncomingFetching(false);
      }
    },
    [locationId, selectedIncomingBoxId, showToast],
  );

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (selectMode === "box") fetchOpenBoxes();
    if (selectMode === "arrival") fetchIncomingBoxes();
  }, [fetchIncomingBoxes, fetchOpenBoxes, selectMode]);

  function openBoxModal() {
    setSelectMode("box");
  }

  function openArrivalModal() {
    setSelectMode("arrival");
  }

  function handleNextBoxScan() {
    if (!selectedBox) return;
    navigate(`/pic/scan/run?mode=box&boxId=${encodeURIComponent(selectedBox.id)}`, {
      state: { box: selectedBox, mode: "box" },
    });
  }

  function handleNextArrivalScan() {
    if (!selectedIncomingBox) return;

    const trip = selectedIncomingBox.driverTrip || selectedIncomingBox.driver_trip;
    if (!trip?.id) {
      showToast({
        variant: "danger",
        title: "Trip tidak tersedia",
        message: "Box incoming ini belum punya data trip.",
      });
      return;
    }

    navigate(
      `/pic/scan/run?mode=arrival&tripId=${encodeURIComponent(trip.id)}&boxId=${encodeURIComponent(selectedIncomingBox.id)}`,
      { state: { box: selectedIncomingBox, trip, mode: "arrival" } },
    );
  }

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
              <p
                className="body-font mb-1"
                style={{ color: "var(--airmail-ink)", opacity: 0.65, fontSize: "0.8rem" }}
              >
                Scan operasional PIC
              </p>
              <h1
                className="header-font fw-bold mb-1"
                style={{ color: "var(--airmail-ink)", fontSize: "1.35rem" }}
              >
                Scan Cepat
              </h1>
              <div className="d-flex align-items-center gap-2">
                <MapPin size={15} color="var(--airmail-ink)" style={{ opacity: 0.58 }} />
                <span
                  className="body-font"
                  style={{ color: "var(--airmail-ink)", opacity: 0.62, fontSize: "0.8rem" }}
                >
                  {locationName}
                </span>
              </div>
            </div>
          </div>

          <div className="row g-4">
            <div className="col-12 col-lg-8">
              <SoftCard className="mb-3">
                <SectionTitle
                  icon={ScanLine}
                  title="Pilih Jenis Scan"
                  description="Pilih flow scan sesuai pekerjaan PIC saat ini."
                />

                <div className="row g-3">
                  <div className="col-12 col-md-6">
                    <ActionCard
                      icon={PackagePlus}
                      badge="OUTGOING"
                      title="Scan Masuk ke Box"
                      description="Scan QR / kode shipment, lalu shipment otomatis dimasukkan ke box yang dipilih."
                      onClick={openBoxModal}
                      tone="primary"
                    />
                  </div>

                  <div className="col-12 col-md-6">
                    <ActionCard
                      icon={Truck}
                      badge="INCOMING"
                      title="Scan Barang Sampai"
                      description="Pilih trip atau box incoming, scan box, lalu shipment di dalamnya dikeluarkan di lokasi tujuan."
                      onClick={openArrivalModal}
                    />
                  </div>
                </div>
              </SoftCard>

              <SoftCard>
                <SectionTitle
                  icon={QrCode}
                  title="Alur Singkat"
                  description="Scan page dibuat dua tahap supaya target box/trip tidak salah."
                />

                <div className="d-flex flex-column gap-2">
                  <div className="tracking-row d-flex align-items-start gap-3">
                    <span className="status-stamp status-stamp--pending">1</span>
                    <div>
                      <div
                        className="body-font fw-semibold"
                        style={{ color: "var(--airmail-ink)", fontSize: "0.86rem" }}
                      >
                        Pilih mode scan
                      </div>
                      <div
                        className="body-font"
                        style={{ color: "var(--airmail-ink)", opacity: 0.62, fontSize: "0.78rem" }}
                      >
                        Masuk ke box untuk outgoing, atau barang sampai untuk incoming.
                      </div>
                    </div>
                  </div>

                  <div className="tracking-row d-flex align-items-start gap-3">
                    <span className="status-stamp status-stamp--transit">2</span>
                    <div>
                      <div
                        className="body-font fw-semibold"
                        style={{ color: "var(--airmail-ink)", fontSize: "0.86rem" }}
                      >
                        Pilih target
                      </div>
                      <div
                        className="body-font"
                        style={{ color: "var(--airmail-ink)", opacity: 0.62, fontSize: "0.78rem" }}
                      >
                        Target bisa berupa box open atau trip/box incoming menuju lokasi PIC.
                      </div>
                    </div>
                  </div>

                  <div className="tracking-row d-flex align-items-start gap-3">
                    <span className="status-stamp status-stamp--done">3</span>
                    <div>
                      <div
                        className="body-font fw-semibold"
                        style={{ color: "var(--airmail-ink)", fontSize: "0.86rem" }}
                      >
                        Scan di page khusus
                      </div>
                      <div
                        className="body-font"
                        style={{ color: "var(--airmail-ink)", opacity: 0.62, fontSize: "0.78rem" }}
                      >
                        Kamera native browser dipakai jika support, input manual tetap disediakan
                        sebagai fallback.
                      </div>
                    </div>
                  </div>
                </div>
              </SoftCard>
            </div>

            <div className="col-12 col-lg-4">
              <div className="position-sticky" style={{ top: 24 }}>
                <SoftCard>
                  <div className="airmail-stripe mb-3" style={{ height: 6, borderRadius: 999 }} />
                  <SectionTitle
                    icon={Clock3}
                    title="Info Operasional"
                    description="Gunakan mode yang sesuai agar tracking tetap rapi."
                  />

                  <div className="d-flex flex-column gap-2">
                    <div className="tracking-row">
                      <div className="tracking-code mb-1">SCAN MASUK KE BOX</div>
                      <div
                        className="body-font"
                        style={{ color: "var(--airmail-ink)", opacity: 0.68, fontSize: "0.8rem" }}
                      >
                        Dipakai saat shipment masih di lokasi PIC dan akan dimasukkan ke box.
                      </div>
                    </div>

                    <div className="tracking-row">
                      <div className="tracking-code mb-1">SCAN BARANG SAMPAI</div>
                      <div
                        className="body-font"
                        style={{ color: "var(--airmail-ink)", opacity: 0.68, fontSize: "0.8rem" }}
                      >
                        Dipakai saat driver/box datang ke lokasi tujuan dan perlu unload shipment.
                      </div>
                    </div>
                  </div>
                </SoftCard>
              </div>
            </div>
          </div>
        </div>

        {selectMode === "box" && (
          <SelectBoxModal
            boxes={openBoxes}
            selectedId={selectedBoxId}
            onSelect={setSelectedBoxId}
            onNext={handleNextBoxScan}
            onClose={() => setSelectMode(null)}
            isLoading={isBoxLoading}
            isFetching={isBoxFetching}
            onRefresh={() => fetchOpenBoxes({ silent: true })}
          />
        )}

        {selectMode === "arrival" && (
          <SelectIncomingModal
            boxes={incomingBoxes}
            selectedId={selectedIncomingBoxId}
            onSelect={setSelectedIncomingBoxId}
            onNext={handleNextArrivalScan}
            onClose={() => setSelectMode(null)}
            isLoading={isIncomingLoading}
            isFetching={isIncomingFetching}
            onRefresh={() => fetchIncomingBoxes({ silent: true })}
          />
        )}

        <Toast toast={toast} onClose={() => setToast(null)} />
      </div>
    </MainLayout>
  );
}
