// REACT ECOSYSTEM
import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

// THIRD-PARTY LIBRARIES
import {
  AlertTriangle,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  Eye,
  Filter,
  Loader2,
  MapPin,
  MoreVertical,
  Package,
  PackageCheck,
  PackageSearch,
  RefreshCcw,
  Trash2,
  X,
  XCircle,
} from "lucide-react";

// LIB, STATE, & HOOKS
import { NAV_ITEMS_USER } from "@/lib/constants/navUser";
import axiosInstance from "@/lib/api/axiosInstance";
import { getStatusMeta } from "../utils/shipmentMeta";
import { formatDate, safeText } from "@/utils/formatters";
import { getLocationName } from "../utils/locationHelpers";
import { canCancelShipment, resolveListResponse, resolveTrackingResponse } from "../utils/myShipmentHelper";

// LAYOUT & UI COMPONENTS
import MainLayout from "@/layouts/MainLayout";
import Greeting from "@/features/dashboard/components/Greeting";
import SoftContainer from "@/components/ui/SoftContainer";
import TextAreaField from "@/components/ui/TextAreaField";
import EmptyState from "@/components/feedback/EmptyState";
import LoadingState from "@/components/feedback/LoadingState";
import ErrorState from "@/components/feedback/ErrorState";
import ModalShell from "@/components/shared/ModalShell";

// SHARED AND LOCAL COMPONENTS
import SectionTitle from "@/components/shared/SectionTitle";
import SearchBox from "@/components/shared/SearchBox";
import StatusFilter from "@/components/shared/StatusFilter";
import ShipmentSummary from "../components/ShipmentSummary";

// Global variable
const PAGE_LIMIT = 5;

function Toast({ toast, onClose }) {
  if (!toast) return null;

  const isError = toast.type === "error";

  return (
    <div
      className="position-fixed"
      style={{
        right: 16,
        top: 16,
        zIndex: 1090,
        width: "min(360px, calc(100vw - 32px))",
      }}
    >
      <div
        className="bg-white d-flex align-items-start gap-3"
        style={{
          border: `1px solid ${isError ? "rgba(200, 72, 42, 0.25)" : "var(--airmail-pale)"}`,
          borderRadius: 8,
          padding: "0.9rem",
          boxShadow: "0 10px 30px rgba(26,43,76,0.1)",
        }}
      >
        <div
          className="d-flex align-items-center justify-content-center flex-shrink-0"
          style={{
            width: 32,
            height: 32,
            borderRadius: 6,
            backgroundColor: isError ? "rgba(200, 72, 42, 0.1)" : "var(--airmail-pale)",
            color: isError ? "#c8482a" : "var(--airmail-ink)",
          }}
        >
          {isError ? <AlertTriangle size={16} /> : <CheckCircle2 size={16} />}
        </div>

        <div className="flex-grow-1" style={{ minWidth: 0 }}>
          <div className="body-font fw-semibold mb-1" style={{ color: "var(--airmail-ink)", fontSize: "0.86rem" }}>
            {isError ? "Terjadi Kesalahan" : "Berhasil"}
          </div>
          <div className="body-font" style={{ color: "var(--airmail-ink)", opacity: 0.68, fontSize: "0.8rem" }}>
            {toast.message}
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="btn p-0 d-flex align-items-center justify-content-center"
          style={{ color: "var(--airmail-ink)", opacity: 0.55 }}
        >
          <X size={16} />
        </button>
      </div>
    </div>
  );
}

function CannotCancelModal({ shipment, message, onClose, onTrack }) {
  const statusMeta = getStatusMeta(shipment?.status);

  return (
    <ModalShell onClose={onClose}>
      <div className="p-3 p-md-4">
        <div className="d-flex align-items-start justify-content-between gap-3 mb-3">
          <SectionTitle
            icon={AlertTriangle}
            title="Shipment Tidak Bisa Dibatalkan"
            description="Status shipment sudah melewati batas pembatalan biasa."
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
          <div className="tracking-code mb-1 fw-bold">{safeText(shipment?.code)}</div>
          <div className="body-font fw-semibold mb-1" style={{ color: "var(--airmail-ink)", fontSize: "0.9rem" }}>
            Status saat ini: {statusMeta.label}
          </div>
          <p className="body-font mb-0" style={{ color: "var(--airmail-ink)", opacity: 0.64, fontSize: "0.82rem" }}>
            {message || "Shipment yang sudah diproses lebih lanjut perlu ditangani lewat tracking atau komplain."}
          </p>
        </div>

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
            onClick={onTrack}
            className="btn fw-semibold w-100 d-flex align-items-center justify-content-center gap-2"
            style={{
              backgroundColor: "var(--airmail-mid)",
              color: "var(--airmail-white)",
              borderRadius: 6,
              border: "none",
              minHeight: 44,
              fontSize: "0.84rem",
            }}
          >
            <PackageSearch size={16} />
            Lihat Tracking
          </button>
        </div>
      </div>
    </ModalShell>
  );
}

function CancelShipmentModal({ shipment, reason, onReasonChange, onClose, onSubmit, isSubmitting }) {
  return (
    <ModalShell onClose={isSubmitting ? undefined : onClose}>
      <div className="p-3 p-md-4">
        <div className="d-flex align-items-start justify-content-between gap-3 mb-3">
          <SectionTitle
            icon={Trash2}
            title="Batalkan Shipment"
            description="Shipment akan dihentikan dan tidak dilanjutkan ke proses berikutnya."
          />

          <button
            type="button"
            disabled={isSubmitting}
            onClick={onClose}
            className="btn d-flex align-items-center justify-content-center"
            style={{
              width: 34,
              height: 34,
              borderRadius: 6,
              border: "1px solid var(--airmail-pale)",
              color: "var(--airmail-ink)",
              opacity: isSubmitting ? 0.5 : 1,
            }}
          >
            <X size={16} />
          </button>
        </div>

        <div className="tracking-row mb-3">
          <div className="tracking-code mb-1">SHIPMENT</div>
          <div className="body-font fw-semibold" style={{ color: "var(--airmail-ink)", fontSize: "0.9rem" }}>
            {safeText(shipment?.code)} · {safeText(shipment?.recipient_name)}
          </div>
        </div>

        <TextAreaField
          id="cancel-reason"
          label="Alasan Pembatalan"
          value={reason}
          disabled={isSubmitting}
          onChange={(event) => onReasonChange(event.target.value)}
          placeholder="Contoh: Barang tidak jadi dikirim / data pengiriman salah."
        />

        <div className="d-flex flex-column flex-md-row gap-2 mt-4">
          <button
            type="button"
            disabled={isSubmitting}
            onClick={onClose}
            className="btn fw-semibold w-100"
            style={{
              border: "1px solid var(--airmail-pale)",
              color: "var(--airmail-ink)",
              borderRadius: 6,
              minHeight: 46,
              fontSize: "0.84rem",
              opacity: isSubmitting ? 0.5 : 1,
            }}
          >
            Batal
          </button>

          <button
            type="button"
            disabled={isSubmitting || reason.trim().length < 3}
            onClick={onSubmit}
            className="btn fw-semibold w-100 d-flex align-items-center justify-content-center gap-2"
            style={{
              backgroundColor: "#c8482a",
              color: "var(--airmail-white)",
              borderRadius: 6,
              border: "none",
              minHeight: 46,
              fontSize: "0.84rem",
              opacity: isSubmitting || reason.trim().length < 3 ? 0.65 : 1,
            }}
          >
            {isSubmitting ? <Loader2 size={16} className="spin" /> : <Trash2 size={16} />}
            {isSubmitting ? "Membatalkan..." : "Ya, Batalkan"}
          </button>
        </div>
      </div>
    </ModalShell>
  );
}

function TrackingModal({ shipment, data, isLoading, error, onClose, onRetry }) {
  const timeline = data?.timeline || [];

  return (
    <ModalShell maxWidth={720} onClose={onClose}>
      <div className="p-3 p-md-4">
        <div className="d-flex align-items-start justify-content-between gap-3 mb-3">
          <SectionTitle
            icon={PackageSearch}
            title="Riwayat Tracking"
            description={safeText(shipment?.code, "Detail aktivitas shipment")}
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

        {isLoading && (
          <div className="d-flex align-items-center justify-content-center gap-2 py-5">
            <Loader2 size={18} className="spin" color="var(--airmail-ink)" />
            <span className="body-font" style={{ color: "var(--airmail-ink)", opacity: 0.68, fontSize: "0.86rem" }}>
              Memuat tracking...
            </span>
          </div>
        )}

        {!isLoading && error && (
          <div className="text-center py-4">
            <XCircle size={28} color="#c8482a" className="mb-2" />
            <p className="body-font fw-semibold mb-1" style={{ color: "var(--airmail-ink)", fontSize: "0.9rem" }}>
              Gagal memuat tracking
            </p>
            <p className="body-font mb-3" style={{ color: "var(--airmail-ink)", opacity: 0.62, fontSize: "0.84rem" }}>
              {error}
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
              Coba Lagi
            </button>
          </div>
        )}

        {!isLoading && !error && timeline.length === 0 && (
          <div className="text-center py-4">
            <PackageSearch size={28} color="var(--airmail-ink)" style={{ opacity: 0.42 }} />
            <p
              className="body-font mb-0 mt-2"
              style={{ color: "var(--airmail-ink)", opacity: 0.62, fontSize: "0.84rem" }}
            >
              Tracking belum tersedia.
            </p>
          </div>
        )}

        {!isLoading && !error && timeline.length > 0 && (
          <div className="d-flex flex-column gap-2" style={{ maxHeight: "62vh", overflowY: "auto" }}>
            {timeline.map((item, index) => {
              const statusMeta = getStatusMeta(item.shipment_status || item.status);
              const StatusIcon = statusMeta.icon;
              const actorName = item.actor?.name || item.actor_name || "Sistem";
              const locationName = item.location?.name || item.toLocation?.name || item.fromLocation?.name || "-";

              return (
                <div key={item.id || `${item.event_type}-${index}`} className="tracking-row border-bottom pb-2">
                  <div className="d-flex align-items-start gap-3">
                    <div
                      className="d-flex align-items-center justify-content-center flex-shrink-0"
                      style={{
                        width: 34,
                        height: 34,
                        borderRadius: 999,
                        backgroundColor: "var(--airmail-pale)",
                        color: "var(--airmail-ink)",
                      }}
                    >
                      <StatusIcon size={16} />
                    </div>

                    <div className="flex-grow-1" style={{ minWidth: 0 }}>
                      <div className="d-flex align-items-start justify-content-between gap-2 mb-1">
                        <div
                          className="body-font fw-semibold"
                          style={{ color: "var(--airmail-ink)", fontSize: "0.86rem" }}
                        >
                          {String(item.event_type || "status_changed").replaceAll("_", " ")}
                        </div>
                        <span className={`status-stamp status-stamp--${statusMeta.variant}`}>{statusMeta.label}</span>
                      </div>

                      <div
                        className="body-font"
                        style={{ color: "var(--airmail-ink)", opacity: 0.64, fontSize: "0.78rem" }}
                      >
                        {safeText(item.notes, "Tidak ada catatan")} · {safeText(actorName)}
                      </div>

                      <div className="tracking-code mt-1">
                        {formatDate(item.created_at)} · {locationName}
                      </div>
                    </div>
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

function ActionMenu({ shipment, isOpen, onToggle, onDetail, onTrack, onCancel }) {
  return (
    <div className="position-relative" onClick={(event) => event.stopPropagation()}>
      <button
        type="button"
        onClick={onToggle}
        className="btn d-flex align-items-center justify-content-center"
        style={{
          width: 34,
          height: 34,
          borderRadius: 6,
          border: "1px solid #c3c6d6",
          color: "var(--airmail-ink)",
          backgroundColor: "#fff",
        }}
      >
        <MoreVertical size={16} />
      </button>

      {isOpen && (
        <div
          className="position-absolute bg-white"
          style={{
            right: 0,
            top: "calc(100% + 6px)",
            width: 190,
            zIndex: 20,
            border: "1px solid #c3c6d6",
            borderRadius: 8,
            overflow: "hidden",
            boxShadow: "0 10px 28px rgba(26,43,76,0.1)",
          }}
        >
          <button
            type="button"
            onClick={onDetail}
            className="btn w-100 d-flex align-items-center gap-2 text-start"
            style={{ borderRadius: 0, color: "var(--airmail-ink)", fontSize: "0.82rem" }}
          >
            <Eye size={15} />
            Detail Shipment
          </button>

          <button
            type="button"
            onClick={onTrack}
            className="btn w-100 d-flex align-items-center gap-2 text-start"
            style={{ borderRadius: 0, color: "var(--airmail-ink)", fontSize: "0.82rem" }}
          >
            <PackageSearch size={15} />
            Lacak Shipment
          </button>

          <button
            type="button"
            onClick={onCancel}
            disabled={String(shipment?.status || "").toLowerCase() === "cancelled"}
            className="btn w-100 d-flex align-items-center gap-2 text-start"
            style={{
              borderRadius: 0,
              color: "#c8482a",
              fontSize: "0.82rem",
              opacity: String(shipment?.status || "").toLowerCase() === "cancelled" ? 0.45 : 1,
            }}
          >
            <Trash2 size={15} />
            Batalkan
          </button>
        </div>
      )}
    </div>
  );
}

function ShipmentCard({
  shipment,
  isActionOpen,
  isSummaryOpen,
  onActionToggle,
  onSummaryToggle,
  onDetail,
  onTrack,
  onCancel,
}) {
  const statusMeta = getStatusMeta(shipment.status);
  const StatusIcon = statusMeta.icon;
  const originName = getLocationName(shipment.origin_location || shipment.originLocation);
  const destinationName = getLocationName(shipment.destination_location || shipment.destinationLocation);
  const currentName = getLocationName(shipment.current_location || shipment.currentLocation);
  console.log("ya ini bang", shipment.origin_location)

  return (
    <div
      className="tracking-row w-100"
      style={{
        backgroundColor: "#fff",
        borderRadius: 8,
        padding: "1rem",
        border: "1px solid #c3c6d6",
      }}
    >
      <div className="d-flex align-items-start justify-content-between gap-3">
        <button
          type="button"
          onClick={onDetail}
          className="border-0 bg-transparent text-start p-0 flex-grow-1"
          style={{ minWidth: 0 }}
        >
          <div className="tracking-code mb-1 fw-medium">{safeText(shipment.code)}</div>

          <div
            className="body-font fw-semibold mb-2 text-truncate"
            style={{ color: "var(--airmail-ink)", fontSize: "0.92rem" }}
          >
            {safeText(shipment.sender_name)} → {safeText(shipment.recipient_name)}
          </div>
        </button>

        <div className="d-flex align-items-center gap-2 flex-shrink-0">
          <span className={`status-stamp status-stamp--${statusMeta.variant} d-none d-md-inline-flex`}>
            {statusMeta.label}
          </span>

          <ActionMenu
            shipment={shipment}
            isOpen={isActionOpen}
            onToggle={onActionToggle}
            onDetail={onDetail}
            onTrack={onTrack}
            onCancel={onCancel}
          />
        </div>
      </div>

      <div
        className="d-flex align-items-center gap-2 mb-2 body-font"
        style={{ color: "var(--airmail-ink)", fontSize: "0.8rem", minWidth: 0 }}
      >
        <MapPin size={15} style={{ opacity: 0.65, flexShrink: 0 }} />
        <span className="text-truncate">{originName}</span>
        <ArrowRight size={14} style={{ opacity: 0.5, flexShrink: 0 }} />
        <span className="text-truncate">{destinationName}</span>
      </div>

      <div className="d-flex align-items-center justify-content-between gap-2 d-md-none mb-2">
        <span className={`status-stamp status-stamp--${statusMeta.variant}`}>{statusMeta.label}</span>

        <button
          type="button"
          onClick={onSummaryToggle}
          className="btn d-flex align-items-center gap-1 fw-semibold"
          style={{
            border: "1px solid var(--airmail-pale)",
            color: "var(--airmail-ink)",
            borderRadius: 6,
            padding: "0.35rem 0.55rem",
            fontSize: "0.76rem",
          }}
        >
          Ringkasan
          <ChevronDown size={14} style={{ transform: isSummaryOpen ? "rotate(180deg)" : "none" }} />
        </button>
      </div>

      <div
        className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-2 mt-3 pt-3"
        style={{ borderTop: "1px solid var(--airmail-pale)" }}
      >
        <div className="d-flex align-items-center gap-2" style={{ minWidth: 0 }}>
          <StatusIcon size={16} color="var(--airmail-ink)" style={{ opacity: 0.7, flexShrink: 0 }} />
          <span
            className="body-font text-truncate"
            style={{ color: "var(--airmail-ink)", opacity: 0.68, fontSize: "0.78rem" }}
          >
            Posisi: <span className="fw-bold">{currentName}</span>
          </span>
        </div>

        <div
          className="d-flex align-items-center gap-1 body-font flex-shrink-0"
          style={{ color: "var(--airmail-ink)", opacity: 0.62, fontSize: "0.76rem" }}
        >
          <CalendarDays size={14} />
          {formatDate(shipment.created_at)}
        </div>
      </div>

      {isSummaryOpen && (
        <div className="d-md-none mt-3 pt-3" style={{ borderTop: "1px solid var(--airmail-pale)" }}>
          <div className="row g-2">
            <div className="col-12">
              <div className="tracking-code mb-1">KETERANGAN STATUS</div>
              <p className="body-font mb-0" style={{ color: "var(--airmail-ink)", opacity: 0.66, fontSize: "0.8rem" }}>
                {statusMeta.description}
              </p>
            </div>
            <div className="col-6">
              <div className="tracking-code mb-1">ASAL</div>
              <div className="body-font text-truncate" style={{ color: "var(--airmail-ink)", fontSize: "0.82rem" }}>
                {originName}
              </div>
            </div>
            <div className="col-6">
              <div className="tracking-code mb-1">TUJUAN</div>
              <div className="body-font text-truncate" style={{ color: "var(--airmail-ink)", fontSize: "0.82rem" }}>
                {destinationName}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function MyShipmentPage() {
  const navigate = useNavigate();

  const [page, setPage] = useState(1);
  const [activeFilter, setActiveFilter] = useState("all");
  const [isRoundTripOnly, setIsRoundTripOnly] = useState(false);
  const [searchInput, setSearchInput] = useState("");
  const [searchKeyword, setSearchKeyword] = useState("");

  const [shipments, setShipments] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: PAGE_LIMIT,
    totalData: 0,
    totalPage: 1,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isFetching, setIsFetching] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const [openActionId, setOpenActionId] = useState(null);
  const [expandedShipmentId, setExpandedShipmentId] = useState(null);
  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelReason, setCancelReason] = useState("");
  const [isCancelling, setIsCancelling] = useState(false);
  const [cannotCancelState, setCannotCancelState] = useState(null);

  const [trackingTarget, setTrackingTarget] = useState(null);
  const [trackingData, setTrackingData] = useState(null);
  const [isTrackingLoading, setIsTrackingLoading] = useState(false);
  const [trackingError, setTrackingError] = useState("");

  const [toast, setToast] = useState(null);

  const queryParams = useMemo(() => {
    return {
      page,
      limit: PAGE_LIMIT,
      ...(activeFilter !== "all" ? { status: activeFilter } : {}),
      ...(isRoundTripOnly ? { is_round_trip: true } : {}),
      ...(searchKeyword.trim() ? { q: searchKeyword.trim() } : {}),
    };
  }, [page, activeFilter, isRoundTripOnly, searchKeyword]);

  const isFiltered = activeFilter !== "all" || Boolean(searchKeyword.trim()) || isRoundTripOnly;

  const summary = useMemo(() => {
    return {
      total: pagination.totalData || 0,
      active: shipments.filter((item) => !["completed", "confirmed", "delivered", "cancelled"].includes(item.status))
        .length,
      done: shipments.filter((item) => ["completed", "confirmed", "delivered"].includes(item.status)).length,
      cancelled: shipments.filter((item) => item.status === "cancelled").length,
    };
  }, [shipments, pagination.totalData]);

  function showToast(nextToast) {
    setToast(nextToast);
    window.setTimeout(() => {
      setToast(null);
    }, 3200);
  }

  const fetchShipments = useCallback(async () => {
    setErrorMessage("");
    setIsFetching(true);

    try {
      const response = await axiosInstance.get("/shipments/my", {
        params: queryParams,
      });

      const resolved = resolveListResponse(response, page);
      setShipments(resolved.rows);
      setPagination(resolved.pagination);
    } catch (error) {
      setErrorMessage(error?.response?.data?.message || "Gagal memuat daftar shipment.");
    } finally {
      setIsLoading(false);
      setIsFetching(false);
    }
  }, [page, queryParams]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchShipments();
  }, [fetchShipments]);

  useEffect(() => {
    function handleClickOutside() {
      setOpenActionId(null);
    }

    window.addEventListener("click", handleClickOutside);
    return () => window.removeEventListener("click", handleClickOutside);
  }, []);

  function handleChangeFilter(filter) {
    setActiveFilter(filter);
    setPage(1);
  }

  function handleSearchSubmit() {
    setSearchKeyword(searchInput);
    setPage(1);
  }

  function handleResetSearch() {
    setSearchInput("");
    setSearchKeyword("");
    setActiveFilter("all");
    setIsRoundTripOnly(false);
    setPage(1);
  }

  function openDetail(shipment) {
    navigate(`/user/shipments/${shipment.id}`);
  }

  async function openTracking(shipment) {
    setOpenActionId(null);
    setTrackingTarget(shipment);
    setTrackingData(null);
    setTrackingError("");
    setIsTrackingLoading(true);

    try {
      const response = await axiosInstance.get(`/shipments/${shipment.id}/tracking`);
      setTrackingData(resolveTrackingResponse(response));
    } catch (error) {
      setTrackingError(error?.response?.data?.message || "Gagal mengambil riwayat tracking.");
    } finally {
      setIsTrackingLoading(false);
    }
  }

  function handleCancelRequest(shipment) {
    setOpenActionId(null);

    if (!canCancelShipment(shipment)) {
      setCannotCancelState({
        shipment,
        message: "Shipment ini sudah masuk proses lanjutan, jadi pembatalan langsung tidak tersedia dari halaman ini.",
      });
      return;
    }

    setCancelTarget(shipment);
    setCancelReason("");
  }

  async function submitCancelShipment() {
    if (!cancelTarget || cancelReason.trim().length < 3) return;

    setIsCancelling(true);

    try {
      await axiosInstance.post(`/shipments/${cancelTarget.id}/cancel`, {
        reason: cancelReason.trim(),
      });

      setCancelTarget(null);
      setCancelReason("");
      showToast({ type: "success", message: "Shipment berhasil dibatalkan." });
      await fetchShipments();
    } catch (error) {
      const message = error?.response?.data?.message || "Shipment gagal dibatalkan.";

      setCancelTarget(null);
      setCancelReason("");
      setCannotCancelState({ shipment: cancelTarget, message });
    } finally {
      setIsCancelling(false);
    }
  }

  return (
    <MainLayout navItems={NAV_ITEMS_USER} greeting={<Greeting />}>
      <Toast toast={toast} onClose={() => setToast(null)} />

      <div className="min-vh-100 min-vh-md-auto pb-5 pb-md-0">
        <div className="airmail-stripe airmail-stripe--top d-md-none" style={{ height: "10px" }} />

        <div className="pt-4 pb-2 d-md-none">
          <Greeting />
        </div>

        <div className="px-md-0">
          <div className="d-flex align-items-start justify-content-between gap-3 mt-3 mt-md-0 mb-4">
            <div>
              <p className="body-font mb-1" style={{ color: "var(--airmail-ink)", opacity: 0.65, fontSize: "0.8rem" }}>
                Daftar shipment yang Anda buat
              </p>

              <h1 className="header-font fw-bold mb-0" style={{ color: "var(--airmail-ink)", fontSize: "1.35rem" }}>
                My Shipments
              </h1>
            </div>

            <button
              type="button"
              onClick={() => navigate("/user/shipments/new")}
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
              <Package size={16} />
              Buat Shipment
            </button>
          </div>

          <div className="row g-4">
            <div className="col-12 col-lg-8">
              <SoftContainer className="mb-3">
                <div className="row g-2 align-items-center">
                  <div className="col-12 col-md-10">
                    <SearchBox
                      value={searchInput}
                      onChange={setSearchInput}
                      onSubmit={handleSearchSubmit}
                      isLoading={isFetching}
                    />
                  </div>

                  <div className="col-12 col-md-2">
                    <button
                      type="button"
                      onClick={handleResetSearch}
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
                      Reset
                    </button>
                  </div>
                </div>

                <div className="mt-3 scrollbar-thin-x">
                  <StatusFilter activeFilter={activeFilter} onChange={handleChangeFilter} />
                </div>
              </SoftContainer>

              {isLoading && <LoadingState />}

              {!isLoading && errorMessage && <ErrorState message={errorMessage} onRetry={fetchShipments} />}

              {!isLoading && !errorMessage && shipments.length === 0 && <EmptyState isFiltered={isFiltered} />}

              {!isLoading && !errorMessage && shipments.length > 0 && (
                <>
                  <div className="d-flex flex-column gap-2">
                    {shipments.map((shipment) => (
                      <ShipmentCard
                        key={shipment.id}
                        shipment={shipment}
                        isActionOpen={openActionId === shipment.id}
                        isSummaryOpen={expandedShipmentId === shipment.id}
                        onActionToggle={(event) => {
                          event.stopPropagation();
                          setOpenActionId((current) => (current === shipment.id ? null : shipment.id));
                        }}
                        onSummaryToggle={() => {
                          setExpandedShipmentId((current) => (current === shipment.id ? null : shipment.id));
                        }}
                        onDetail={() => openDetail(shipment)}
                        onTrack={() => openTracking(shipment)}
                        onCancel={() => handleCancelRequest(shipment)}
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
                        border: "1px solid var(--airmail-pale)",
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
                      className="body-font text-center"
                      style={{ color: "var(--airmail-ink)", opacity: 0.66, fontSize: "0.8rem" }}
                    >
                      Page {pagination.page || page} / {pagination.totalPage || 1}
                      {isFetching ? " · memperbarui..." : ""}
                    </div>

                    <button
                      type="button"
                      disabled={(pagination.page || page) >= (pagination.totalPage || 1) || isFetching}
                      onClick={() => setPage((current) => current + 1)}
                      className="btn fw-semibold"
                      style={{
                        border: "1px solid var(--airmail-pale)",
                        color: "var(--airmail-ink)",
                        borderRadius: 6,
                        minHeight: 40,
                        padding: "0 0.9rem",
                        fontSize: "0.82rem",
                        opacity: (pagination.page || page) >= (pagination.totalPage || 1) || isFetching ? 0.5 : 1,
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
                <div className="d-flex flex-column gap-3">
                  <ShipmentSummary summary={summary} isRoundTripOnly={isRoundTripOnly} />

                  <SoftContainer>
                    <SectionTitle
                      icon={PackageCheck}
                      title="Aksi Halaman"
                      description="Pintasan yang masih berhubungan dengan shipment Anda."
                    />

                    <div className="d-flex flex-column gap-2">
                      <button
                        type="button"
                        onClick={() => navigate("/user/shipments/new")}
                        className="tracking-row d-flex align-items-center justify-content-between gap-3 border-0 text-start"
                        style={{ backgroundColor: "#fff" }}
                      >
                        <span className="d-flex align-items-center gap-3">
                          <Package size={17} color="var(--airmail-ink)" />
                          <span
                            className="body-font fw-semibold"
                            style={{ color: "var(--airmail-ink)", fontSize: "0.84rem" }}
                          >
                            Buat Shipment Baru
                          </span>
                        </span>
                        <ArrowRight size={15} color="var(--airmail-mid)" />
                      </button>

                      <button
                        type="button"
                        onClick={fetchShipments}
                        disabled={isFetching}
                        className="tracking-row d-flex align-items-center justify-content-between gap-3 border-0 text-start"
                        style={{ backgroundColor: "#fff", opacity: isFetching ? 0.65 : 1 }}
                      >
                        <span className="d-flex align-items-center gap-3">
                          {isFetching ? <Loader2 size={17} className="spin" /> : <RefreshCcw size={17} />}
                          <span
                            className="body-font fw-semibold"
                            style={{ color: "var(--airmail-ink)", fontSize: "0.84rem" }}
                          >
                            Refresh Data
                          </span>
                        </span>
                        <ArrowRight size={15} color="var(--airmail-mid)" />
                      </button>
                    </div>
                  </SoftContainer>
                </div>
              </div>
            </div>
          </div>
        </div>

        {cancelTarget && (
          <CancelShipmentModal
            shipment={cancelTarget}
            reason={cancelReason}
            onReasonChange={setCancelReason}
            onClose={() => {
              if (!isCancelling) {
                setCancelTarget(null);
                setCancelReason("");
              }
            }}
            onSubmit={submitCancelShipment}
            isSubmitting={isCancelling}
          />
        )}

        {cannotCancelState && (
          <CannotCancelModal
            shipment={cannotCancelState.shipment}
            message={cannotCancelState.message}
            onClose={() => setCannotCancelState(null)}
            onTrack={() => {
              const target = cannotCancelState.shipment;
              setCannotCancelState(null);
              openTracking(target);
            }}
          />
        )}

        {trackingTarget && (
          <TrackingModal
            shipment={trackingTarget}
            data={trackingData}
            isLoading={isTrackingLoading}
            error={trackingError}
            onClose={() => {
              setTrackingTarget(null);
              setTrackingData(null);
              setTrackingError("");
            }}
            onRetry={() => openTracking(trackingTarget)}
          />
        )}
      </div>
    </MainLayout>
  );
}
