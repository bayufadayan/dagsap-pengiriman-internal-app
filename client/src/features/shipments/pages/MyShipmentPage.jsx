// REACT ECOSYSTEM
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

// THIRD-PARTY LIBRARIES
import {
  ArrowRight,
  Filter,
  Loader2,
  Package,
  PackageCheck,
  RefreshCcw,
} from "lucide-react";

// LIB, STATE, & HOOKS
import { NAV_ITEMS_USER } from "@/lib/constants/navUser";
import { getErrorMessage } from "@/utils/formatters";
import {
  useMyShipmentsQuery,
  useShipmentTrackingQuery,
} from "../hooks/useShipmentQueries";
import { useCancelShipmentMutation } from "../hooks/useShipmentMutations";
import { SHIPMENT_PAGE_LIMITS } from "../constants/shipmentConstants";
import { canCancelShipment } from "../utils/shipmentPermissions";
import {
  resolveShipmentListResponse,
  resolveShipmentTrackingResponse,
} from "../utils/shipmentResponse";

// LAYOUT & UI COMPONENTS
import MainLayout from "@/layouts/MainLayout";
import Greeting from "@/features/dashboard/components/Greeting";
import SoftContainer from "@/components/ui/SoftContainer";
import EmptyState from "@/components/feedback/EmptyState";
import LoadingState from "@/components/feedback/LoadingState";
import ErrorState from "@/components/feedback/ErrorState";

// SHARED AND LOCAL COMPONENTS
import SectionTitle from "@/components/shared/SectionTitle";
import SearchBox from "@/components/shared/SearchBox";
import StatusFilter from "@/components/shared/StatusFilter";
import ShipmentToast from "../components/common/ShipmentToast";
import MyShipmentCard from "../components/list/MyShipmentCard";
import ShipmentSummary from "../components/list/ShipmentSummary";
import {
  MyShipmentCancelModal,
  MyShipmentCannotCancelModal,
} from "../components/modals/MyShipmentCancelModals";
import MyShipmentTrackingModal from "../components/tracking/MyShipmentTrackingModal";

// Global variable
const PAGE_LIMIT = SHIPMENT_PAGE_LIMITS.my;

export default function MyShipmentPage({ embedded = false }) {
  const navigate = useNavigate();

  const [page, setPage] = useState(1);
  const [activeFilter, setActiveFilter] = useState("all");
  const [isRoundTripOnly, setIsRoundTripOnly] = useState(false);
  const [searchInput, setSearchInput] = useState("");
  const [searchKeyword, setSearchKeyword] = useState("");

  const [openActionId, setOpenActionId] = useState(null);
  const [expandedShipmentId, setExpandedShipmentId] = useState(null);
  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelReason, setCancelReason] = useState("");
  const [cannotCancelState, setCannotCancelState] = useState(null);

  const [trackingTarget, setTrackingTarget] = useState(null);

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

  const shipmentsQuery = useMyShipmentsQuery(queryParams);
  const trackingQuery = useShipmentTrackingQuery(trackingTarget?.id, {
    enabled: Boolean(trackingTarget?.id),
  });
  const cancelShipmentMutation = useCancelShipmentMutation();
  const { rows: shipments, pagination } = resolveShipmentListResponse(
    shipmentsQuery.data,
    { fallbackPage: page, fallbackLimit: PAGE_LIMIT },
  );
  const isLoading = shipmentsQuery.isPending;
  const isFetching = shipmentsQuery.isFetching;
  const errorMessage = shipmentsQuery.error
    ? getErrorMessage(
        shipmentsQuery.error,
        "Gagal memuat daftar shipment.",
      )
    : "";
  const trackingData = trackingQuery.data
    ? resolveShipmentTrackingResponse(trackingQuery.data)
    : null;
  const isTrackingLoading =
    trackingQuery.isPending || trackingQuery.isFetching;
  const trackingError = trackingQuery.error
    ? getErrorMessage(
        trackingQuery.error,
        "Gagal mengambil riwayat tracking.",
      )
    : "";
  const isCancelling = cancelShipmentMutation.isPending;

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

  function fetchShipments() {
    return shipmentsQuery.refetch();
  }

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

  function openTracking(shipment) {
    setOpenActionId(null);
    setTrackingTarget(shipment);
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

    try {
      await cancelShipmentMutation.mutateAsync({
        shipmentId: cancelTarget.id,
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
    }
  }

  const content = (
    <>
      <ShipmentToast toast={toast} onClose={() => setToast(null)} />

      <div className="min-vh-100 min-vh-md-auto pb-5 pb-md-0">
        {!embedded && <div className="airmail-stripe airmail-stripe--top d-md-none" style={{ height: "10px" }} />}

        <div className="pt-4 pb-2 d-none">
          <Greeting />
        </div>

        <div className="px-md-0">
          {!embedded && <div className="d-flex align-items-start justify-content-between gap-3 mt-3 mt-md-0 mb-4">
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
          </div>}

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
                      <MyShipmentCard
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
          <MyShipmentCancelModal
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
          <MyShipmentCannotCancelModal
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
          <MyShipmentTrackingModal
            shipment={trackingTarget}
            data={trackingData}
            isLoading={isTrackingLoading}
            error={trackingError}
            onClose={() => {
              setTrackingTarget(null);
            }}
            onRetry={() => trackingQuery.refetch()}
          />
        )}
      </div>
    </>
  );

  if (embedded) return content;

  return (
    <MainLayout navItems={NAV_ITEMS_USER} greeting={<Greeting />}>
      {content}
    </MainLayout>
  );
}
