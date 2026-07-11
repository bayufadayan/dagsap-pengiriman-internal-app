// REACT ECOSYSTEM
import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

// THIRD-PARTY LIBRARIES
import {
  ChevronDown,
  Filter,
  RefreshCw,
} from "lucide-react";

// LIB, STATE, & HOOKS
import axiosInstance from "@/lib/api/axiosInstance";
import { NAV_ITEMS_USER } from "@/lib/constants/navUser";
import { getErrorMessage } from "@/utils/formatters";
import {
  resolveShipmentRows,
  getTrackingData,
  getDetailData,
  isConfirmable,
} from "../utils/shipmentFormatters";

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
import ShipmentCard from "../components/ShipmentCard";
import SummaryCard from "../components/SummaryCard";
import InfoCard from "../components/InfoCard";
import TrackingModal from "../components/TrackingModal";
import ConfirmReceivedModal from "../components/ConfirmReceivedModal";
import ReturnShipmentModal from "../components/ReturnShipmentModa";

// Global variable
const PAGE_LIMIT = 10;

export default function MyIncomingShipmentPage() {
  const navigate = useNavigate();

  const [page, setPage] = useState(1);
  const [activeFilter, setActiveFilter] = useState("all");
  const [onlyRoundTrip, setOnlyRoundTrip] = useState(false);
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
  const [openMenuId, setOpenMenuId] = useState(null);
  const [showMobileSummary, setShowMobileSummary] = useState(false);
  const [toast, setToast] = useState({
    type: "",
    message: "",
    title: "",
  });

  const [confirmTarget, setConfirmTarget] = useState(null);
  const [confirmNotes, setConfirmNotes] = useState("");
  const [isConfirming, setIsConfirming] = useState(false);

  const [returnTarget, setReturnTarget] = useState(null);
  const [returnNotes, setReturnNotes] = useState("");
  const [isReturning, setIsReturning] = useState(false);

  const [trackingState, setTrackingState] = useState({
    open: false,
    shipment: null,
    loading: false,
    error: "",
    data: null,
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

  const loadIncomingShipments = useCallback(async () => {
    setIsFetching(true);
    setErrorMessage("");

    try {
      const response = await axiosInstance.get("/shipments/incoming/my", {
        params: queryParams,
      });
      const result = resolveShipmentRows(response);

      setShipments(result.rows);
      setPagination(result.pagination);
    } catch (error) {
      setErrorMessage(getErrorMessage(error, "Gagal mengambil daftar incoming shipment."));
    } finally {
      setIsLoading(false);
      setIsFetching(false);
    }
  }, [queryParams]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadIncomingShipments();
  }, [loadIncomingShipments]);

  useEffect(() => {
    if (!toast?.message) return undefined;

    const timeout = window.setTimeout(() => setToast(null), 3600);
    return () => window.clearTimeout(timeout);
  }, [toast]);

  const summary = useMemo(() => {
    return {
      total: pagination.totalData || 0,
      needConfirm: shipments.filter((item) => isConfirmable(item)).length,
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
    if (!isConfirmable(shipment)) {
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

    setIsConfirming(true);

    try {
      await axiosInstance.post(`/shipments/${confirmTarget.id}/confirm-received`, {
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
    } finally {
      setIsConfirming(false);
    }
  }

  function openReturnModal(shipment) {
    setReturnTarget(shipment);
    setReturnNotes(`Return shipment dari ${shipment.code}`);
    setOpenMenuId(null);
  }

  async function handleCreateReturnShipment() {
    if (!returnTarget) return;

    setIsReturning(true);

    try {
      const detailResponse = await axiosInstance.get(`/shipments/${returnTarget.id}/detail`);
      const detail = getDetailData(detailResponse);

      if (!detail) {
        throw new Error("Detail shipment tidak ditemukan.");
      }

      if (!detail.is_round_trip) {
        throw new Error("Shipment ini bukan round trip, jadi tidak bisa dikirim balik.");
      }

      const payload = {
        notes: returnNotes.trim() || `Return shipment dari ${detail.code}`,
        items: Array.isArray(detail.items)
          ? detail.items.map((item) => ({
            item_name: item.item_name,
            quantity: item.quantity || 1,
            description: item.description || null,
            img_item_url: item.img_item_url || null,
          }))
          : [],
      };

      const response = await axiosInstance.post(`/shipments/${returnTarget.id}/create-return`, payload);
      const newShipment = getDetailData(response);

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
    } finally {
      setIsReturning(false);
    }
  }

  async function openTrackingModal(shipment) {
    setOpenMenuId(null);
    setTrackingState({
      open: true,
      shipment,
      loading: true,
      error: "",
      data: null,
    });

    try {
      const response = await axiosInstance.get(`/shipments/${shipment.id}/tracking`);
      const data = getTrackingData(response);

      setTrackingState({
        open: true,
        shipment,
        loading: false,
        error: "",
        data,
      });
    } catch (error) {
      setTrackingState({
        open: true,
        shipment,
        loading: false,
        error: getErrorMessage(error, "Gagal mengambil tracking shipment."),
        data: null,
      });
    }
  }

  function goToDetail(shipment) {
    navigate(`/user/incoming/${shipment.id}`);
  }

  return (
    <MainLayout navItems={NAV_ITEMS_USER} greeting={<Greeting />}>
      <div className="min-vh-100 min-vh-md-auto pb-5 pb-md-0">
        <div className="airmail-stripe airmail-stripe--top d-md-none" style={{ height: "10px" }} />

        <div className="pt-4 pb-2 d-md-none">
          <Greeting />
        </div>

        <div className="px-md-0">
          <div className="d-flex align-items-start justify-content-between gap-3 mt-3 mt-md-0 mb-4">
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
          state={trackingState}
          onClose={() => setTrackingState({ open: false, shipment: null, loading: false, error: "", data: null })}
        />
      </div>
    </MainLayout>
  );
}
