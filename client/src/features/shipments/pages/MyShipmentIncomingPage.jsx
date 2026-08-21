// REACT ECOSYSTEM
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

// THIRD-PARTY LIBRARIES
import { ChevronDown, Filter, RefreshCw } from "lucide-react";

// LIB, STATE, & HOOKS
import { NAV_ITEMS_USER } from "@/lib/constants/navUser";
import { getErrorMessage } from "@/utils/formatters";
import { getShipmentDetailRequest } from "../api/shipmentApi";
import {
  useIncomingShipmentsQuery,
  useShipmentTrackingQuery,
} from "../hooks/useShipmentQueries";
import {
  useConfirmShipmentReceivedMutation,
  useCreateReturnShipmentMutation,
} from "../hooks/useShipmentMutations";
import { SHIPMENT_PAGE_LIMITS } from "../constants/shipmentConstants";
import {
  canConfirmShipmentFromList,
} from "../utils/shipmentPermissions";
import {
  resolveShipmentDetailResponse,
  resolveShipmentListResponse,
  resolveShipmentTrackingResponse,
} from "../utils/shipmentResponse";
import { buildReturnShipmentItems } from "../utils/shipmentItems";

// LAYOUT & UI COMPONENTS
import MainLayout from "@/layouts/MainLayout";
import SoftContainer from "@/components/ui/SoftContainer";
import LoadingState from "@/components/feedback/LoadingState";
import ErrorState from "@/components/feedback/ErrorState";
import EmptyState from "@/components/feedback/EmptyState";

// SHARED AND LOCAL COMPONENTS
import Greeting from "@/features/dashboard/components/Greeting";
import ToastMessage from "@/components/shared/ToastMessage";
import SearchBox from "@/components/shared/SearchBox";
import StatusFilter from "@/components/shared/StatusFilter";
import InfoCard from "../components/list/InfoCard";
import ShipmentCard from "../components/list/ShipmentCard";
import SummaryCard from "../components/list/SummaryCard";
import ConfirmReceivedModal from "../components/modals/ConfirmReceivedModal";
import ReturnShipmentModal from "../components/modals/ReturnShipmentModal";
import TrackingModal from "../components/tracking/TrackingModal";

// Global variable
const PAGE_LIMIT = SHIPMENT_PAGE_LIMITS.incoming;

export default function MyIncomingShipmentPage({ embedded = false }) {
  const navigate = useNavigate();

  const [page, setPage] = useState(1);
  const [activeFilter, setActiveFilter] = useState("all");
  const [onlyRoundTrip, setOnlyRoundTrip] = useState(false);
  const [searchInput, setSearchInput] = useState("");
  const [searchKeyword, setSearchKeyword] = useState("");
  const [openMenuId, setOpenMenuId] = useState(null);
  const [showMobileSummary, setShowMobileSummary] = useState(false);
  const [toast, setToast] = useState({
    type: "",
    message: "",
    title: "",
  });

  const [confirmTarget, setConfirmTarget] = useState(null);
  const [confirmNotes, setConfirmNotes] = useState("");
  const [returnTarget, setReturnTarget] = useState(null);
  const [returnNotes, setReturnNotes] = useState("");

  const [trackingState, setTrackingState] = useState({
    open: false,
    shipment: null,
  });

  const queryParams = useMemo(() => {
    return {
      page,
      limit: PAGE_LIMIT,
      ...(activeFilter !== "all" ? { status: activeFilter } : {}),
      ...(searchKeyword.trim() ? { q: searchKeyword.trim() } : {}),
      ...(onlyRoundTrip ? { is_round_trip: true } : {}),
    };
  }, [page, activeFilter, searchKeyword, onlyRoundTrip]);

  const incomingQuery = useIncomingShipmentsQuery(queryParams);
  const confirmShipmentMutation = useConfirmShipmentReceivedMutation();
  const createReturnMutation = useCreateReturnShipmentMutation();
  const trackingQuery = useShipmentTrackingQuery(
    trackingState.shipment?.id,
    { enabled: trackingState.open && Boolean(trackingState.shipment?.id) },
  );
  const { rows: shipments, pagination } = resolveShipmentListResponse(
    incomingQuery.data,
    { fallbackPage: page, fallbackLimit: PAGE_LIMIT },
  );
  const isLoading = incomingQuery.isPending;
  const isFetching = incomingQuery.isFetching;
  const errorMessage = incomingQuery.error
    ? getErrorMessage(
        incomingQuery.error,
        "Gagal mengambil daftar incoming shipment.",
      )
    : "";
  const isConfirming = confirmShipmentMutation.isPending;
  const isReturning = createReturnMutation.isPending;
  const trackingModalState = {
    ...trackingState,
    loading: trackingQuery.isPending || trackingQuery.isFetching,
    error: trackingQuery.error
      ? getErrorMessage(
          trackingQuery.error,
          "Gagal mengambil tracking shipment.",
        )
      : "",
    data: trackingQuery.data
      ? resolveShipmentTrackingResponse(trackingQuery.data)
      : null,
  };

  function loadIncomingShipments() {
    return incomingQuery.refetch();
  }

  useEffect(() => {
    if (!toast?.message) return undefined;

    const timeout = window.setTimeout(() => setToast(null), 3600);
    return () => window.clearTimeout(timeout);
  }, [toast]);

  const summary = useMemo(() => {
    return {
      total: pagination.totalData || 0,
      needConfirm: shipments.filter((item) =>
        canConfirmShipmentFromList(item),
      ).length,
      roundTrip: shipments.filter((item) => item.is_round_trip).length,
      completed: shipments.filter((item) => item.status === "completed").length,
    };
  }, [shipments, pagination.totalData]);

  const isFiltered = activeFilter !== "all" || Boolean(searchKeyword.trim()) || onlyRoundTrip;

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
    setOnlyRoundTrip(false);
    setPage(1);
  }

  function openConfirmModal(shipment) {
    if (!canConfirmShipmentFromList(shipment)) {
      setToast({
        type: "error",
        title: "Belum bisa dikonfirmasi",
        message: "Shipment baru bisa dikonfirmasi setelah tiba di lokasi tujuan.",
      });
      return;
    }

    setConfirmTarget(shipment);
    setConfirmNotes("");
    setOpenMenuId(null);
  }

  async function handleConfirmReceived() {
    if (!confirmTarget) return;

    try {
      await confirmShipmentMutation.mutateAsync({
        shipmentId: confirmTarget.id,
        notes: confirmNotes.trim() || null,
      });

      setToast({
        type: "success",
        title: "Shipment selesai",
        message: `${confirmTarget.code} berhasil dikonfirmasi diterima.`,
      });
      setConfirmTarget(null);
      setConfirmNotes("");
      await loadIncomingShipments();
    } catch (error) {
      setToast({
        type: "error",
        title: "Gagal konfirmasi",
        message: getErrorMessage(error, "Shipment belum bisa dikonfirmasi."),
      });
    }
  }

  function openReturnModal(shipment) {
    setReturnTarget(shipment);
    setReturnNotes(`Return shipment dari ${shipment.code}`);
    setOpenMenuId(null);
  }

  async function handleCreateReturnShipment() {
    if (!returnTarget) return;

    try {
      const detailResponse = await getShipmentDetailRequest(
        returnTarget.id,
      );
      const detail = resolveShipmentDetailResponse(detailResponse);

      if (!detail) {
        throw new Error("Detail shipment tidak ditemukan.");
      }

      if (!detail.is_round_trip) {
        throw new Error("Shipment ini bukan round trip, jadi tidak bisa dikirim balik.");
      }

      const payload = {
        notes: returnNotes.trim() || `Return shipment dari ${detail.code}`,
        items: buildReturnShipmentItems(detail.items),
      };

      const response = await createReturnMutation.mutateAsync({
        shipmentId: returnTarget.id,
        payload,
      });
      const newShipment = resolveShipmentDetailResponse(response);

      setToast({
        type: "success",
        title: "Return dibuat",
        message: newShipment?.code
          ? `${newShipment.code} berhasil dibuat sebagai shipment balik.`
          : "Shipment balik berhasil dibuat.",
      });
      setReturnTarget(null);
      setReturnNotes("");
      await loadIncomingShipments();
    } catch (error) {
      setToast({
        type: "error",
        title: "Gagal kirim balik",
        message: getErrorMessage(error, "Return shipment belum bisa dibuat."),
      });
    }
  }

  function openTrackingModal(shipment) {
    setOpenMenuId(null);
    setTrackingState({
      open: true,
      shipment,
    });
  }

  function goToDetail(shipment) {
    navigate(`/user/shipments/incoming/${shipment.id}`);
  }

  const content = (
    <>
      <div className="min-vh-100 min-vh-md-auto pb-5 pb-md-0">
        {!embedded && <div className="airmail-stripe airmail-stripe--top d-md-none" style={{ height: "10px" }} />}

        <div className="pt-4 pb-2 d-none">
          <Greeting />
        </div>

        <div className="px-md-0">
          {!embedded && <div className="d-flex align-items-start justify-content-between gap-3 mt-3 mt-md-0 mb-4">
            <div>
              <p className="body-font mb-1" style={{ color: "var(--airmail-ink)", opacity: 0.65, fontSize: "0.8rem" }}>
                Kiriman yang ditujukan ke Anda
              </p>

              <h1 className="header-font fw-bold mb-0" style={{ color: "var(--airmail-ink)", fontSize: "1.35rem" }}>
                Incoming Shipment
              </h1>
            </div>

            <div className="d-none d-md-flex align-items-center gap-2">
              <button
                type="button"
                onClick={() => loadIncomingShipments()}
                disabled={isFetching}
                className="btn d-flex align-items-center justify-content-center gap-2 fw-semibold"
                style={{
                  border: "1px solid var(--airmail-pale)",
                  color: "var(--airmail-ink)",
                  borderRadius: 6,
                  minHeight: 42,
                  padding: "0 0.9rem",
                  fontSize: "0.84rem",
                  opacity: isFetching ? 0.65 : 1,
                }}
              >
                <RefreshCw size={15} className={isFetching ? "spin" : ""} />
                Muat Ulang
              </button>
            </div>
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

                  <div className="col-6 col-md-2">
                    <button
                      type="button"
                      onClick={handleResetSearch}
                      className="btn d-flex align-items-center justify-content-center gap-2 w-100 fw-semibold"
                      style={{
                        border: "1px solid var(--airmail-pale)",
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

                <div className="mt-3">
                  <StatusFilter activeFilter={activeFilter} onChange={handleChangeFilter} />
                </div>

                <button
                  type="button"
                  onClick={() => setShowMobileSummary((current) => !current)}
                  className="btn d-lg-none d-flex align-items-center justify-content-between w-100 fw-semibold mt-3"
                  style={{
                    border: "1px solid var(--airmail-pale)",
                    color: "var(--airmail-ink)",
                    borderRadius: 6,
                    minHeight: 42,
                    fontSize: "0.84rem",
                  }}
                >
                  Lihat Ringkasan
                  <ChevronDown size={16} style={{ transform: showMobileSummary ? "rotate(180deg)" : "rotate(0deg)" }} />
                </button>
              </SoftContainer>

              {showMobileSummary && (
                <div className="d-lg-none mb-3">
                  <SummaryCard summary={summary} />
                </div>
              )}

              {isLoading && <LoadingState />}

              {errorMessage && !isLoading && <ErrorState message={errorMessage} onRetry={loadIncomingShipments} />}

              {!isLoading && !errorMessage && shipments.length === 0 && <EmptyState isFiltered={isFiltered} />}

              {!isLoading && !errorMessage && shipments.length > 0 && (
                <>
                  <div className="d-flex flex-column gap-2">
                    {shipments.map((shipment) => (
                      <ShipmentCard
                        key={shipment.id}
                        shipment={shipment}
                        menuOpen={openMenuId === shipment.id}
                        onToggleMenu={() => setOpenMenuId((current) => (current === shipment.id ? null : shipment.id))}
                        onDetail={() => goToDetail(shipment)}
                        onTracking={() => openTrackingModal(shipment)}
                        onConfirm={() => openConfirmModal(shipment)}
                        onReturn={() => openReturnModal(shipment)}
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
                      className="body-font"
                      style={{ color: "var(--airmail-ink)", opacity: 0.66, fontSize: "0.8rem" }}
                    >
                      Page {pagination.page} / {pagination.totalPage || 1}
                    </div>

                    <button
                      type="button"
                      disabled={pagination.page >= pagination.totalPage || isFetching}
                      onClick={() => setPage((current) => current + 1)}
                      className="btn fw-semibold"
                      style={{
                        border: "1px solid var(--airmail-pale)",
                        color: "var(--airmail-ink)",
                        borderRadius: 6,
                        minHeight: 40,
                        padding: "0 0.9rem",
                        fontSize: "0.82rem",
                        opacity: pagination.page >= pagination.totalPage || isFetching ? 0.5 : 1,
                      }}
                    >
                      Berikutnya
                    </button>
                  </div>
                </>
              )}
            </div>

            <div className="col-12 col-lg-4 d-none d-lg-block">
              <div className="position-sticky" style={{ top: 24 }}>
                <SummaryCard summary={summary} />
                <InfoCard />
              </div>
            </div>
          </div>
        </div>

        <ToastMessage type={toast.type} title={toast.title} message={toast.message} onClose={() => setToast(null)} />

        <ConfirmReceivedModal
          shipment={confirmTarget}
          notes={confirmNotes}
          onChangeNotes={setConfirmNotes}
          onClose={() => setConfirmTarget(null)}
          onSubmit={handleConfirmReceived}
          isLoading={isConfirming}
        />

        <ReturnShipmentModal
          shipment={returnTarget}
          note={returnNotes}
          onChangeNote={setReturnNotes}
          onClose={() => setReturnTarget(null)}
          onConfirm={handleCreateReturnShipment}
          isLoading={isReturning}
        />

        <TrackingModal
          state={trackingModalState}
          onClose={() =>
            setTrackingState({ open: false, shipment: null })
          }
        />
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
