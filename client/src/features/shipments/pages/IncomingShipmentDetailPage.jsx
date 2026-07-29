// REACT ECOSYSTEM
import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

// THIRD-PARTY LIBRARIES
import {
  ArrowLeft,
  ArrowRight,
  Box,
  CheckCircle2,
  Clock3,
  MapPin,
  Package,
  PackageCheck,
  RotateCcw,
  UserRound,
} from "lucide-react";

// LIB, STATE, & HOOKS
import { NAV_ITEMS_USER } from "@/lib/constants/navUser";
import { getStatusMeta } from "../utils/shipmentMeta";
import { formatDate, safeText } from "@/utils/formatters";
import {
  useShipmentDetailQuery,
  useShipmentTrackingQuery,
} from "../hooks/useShipmentQueries";
import {
  useConfirmShipmentReceivedMutation,
  useCreateReturnShipmentMutation,
} from "../hooks/useShipmentMutations";
import {
  canConfirmIncomingShipment,
  canCreateReturnShipment,
} from "../utils/shipmentPermissions";
import {
  resolveShipmentDetailResponse,
  resolveShipmentTimeline,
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
import SectionTitle from "@/components/shared/SectionTitle";
import InfoRow from "@/components/shared/InfoRow";
import RoutePoint from "@/components/shared/RoutePoint";
import ToastApp from "@/components/shared/ToastApp";
import DeliveryProofCard from "../components/detail/DeliveryProofCard";
import ItemCard from "../components/detail/ItemCard";
import ConfirmReceivedModal from "../components/modals/ConfirmReceivedModal";
import ReturnShipmentModal from "../components/modals/ReturnShipmentModal";
import TrackingTimelineItem from "../components/tracking/TrackingTimelineItem";

export default function IncomingShipmentDetailPage() {
  const navigate = useNavigate();
  const { id } = useParams();
  const detailQuery = useShipmentDetailQuery(id);
  const trackingQuery = useShipmentTrackingQuery(id);
  const confirmShipmentMutation = useConfirmShipmentReceivedMutation();
  const createReturnMutation = useCreateReturnShipmentMutation();

  const shipment = resolveShipmentDetailResponse(detailQuery.data);
  const trackingLogs = resolveShipmentTimeline(
    trackingQuery.data,
    shipment,
  );
  const isLoading = detailQuery.isPending;
  const isRefreshing =
    !isLoading && (detailQuery.isFetching || trackingQuery.isFetching);
  const errorMessage = detailQuery.error
    ? detailQuery.error?.response?.data?.message ||
      detailQuery.error?.message ||
      "Gagal memuat detail incoming shipment."
    : "";
  const [toast, setToast] = useState({ message: "", tone: "danger" });

  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  const [isReturnModalOpen, setIsReturnModalOpen] = useState(false);
  const [confirmNote, setConfirmNote] = useState("Barang sudah diterima lengkap.");
  const [returnNote, setReturnNote] = useState("");
  const isActionLoading =
    confirmShipmentMutation.isPending || createReturnMutation.isPending;

  async function fetchDetail() {
    if (!id) return;

    await Promise.allSettled([
      detailQuery.refetch(),
      trackingQuery.refetch(),
    ]);
  }

  const statusMeta = getStatusMeta(shipment?.status);
  const StatusIcon = statusMeta.icon;
  const items = Array.isArray(shipment?.items) ? shipment.items : [];
  const deliveryProofs = Array.isArray(shipment?.deliveryProofs) ? shipment.deliveryProofs : [];

  const tracking =
    trackingLogs.length > 0
      ? trackingLogs
      : Array.isArray(shipment?.trackingLogs)
        ? shipment.trackingLogs
        : [];

  const isConfirmDisabled =
    !canConfirmIncomingShipment(shipment) || isActionLoading;
  const isReturnDisabled = !canCreateReturnShipment(shipment) || isActionLoading;

  async function handleConfirmReceived() {
    if (!shipment) return;

    setToast({ message: "", tone: "danger" });

    try {
      await confirmShipmentMutation.mutateAsync({
        shipmentId: shipment.id,
        notes:
          confirmNote.trim() || "Shipment dikonfirmasi diterima.",
      });

      setIsConfirmModalOpen(false);
      setToast({ message: "Shipment berhasil dikonfirmasi selesai.", tone: "success" });
      await fetchDetail();
    } catch (error) {
      setToast({
        message:
          error?.response?.data?.message ||
          "Shipment belum bisa dikonfirmasi. Pastikan shipment sudah berada di tujuan dan tidak ada box/trip aktif.",
        tone: "danger",
      });
    }
  }

  async function handleCreateReturnShipment() {
    if (!shipment) return;

    setToast({ message: "", tone: "danger" });

    try {
      const payload = {
        sender_name: shipment.recipient_name || undefined,
        sender_phone: shipment.recipient_phone || null,
        recipient_name: shipment.sender_name || undefined,
        recipient_phone: shipment.sender_phone || null,
        notes: returnNote.trim() || `Return shipment dari ${shipment.code}`,
        items: buildReturnShipmentItems(items),
      };

      const response = await createReturnMutation.mutateAsync({
        shipmentId: shipment.id,
        payload,
      });
      const returnShipment = resolveShipmentDetailResponse(response);

      setIsReturnModalOpen(false);
      setToast({ message: "Shipment balik berhasil dibuat.", tone: "success" });

      if (returnShipment?.id) {
        navigate(`/user/shipments/${returnShipment.id}`);
        return;
      }

      await fetchDetail();
    } catch (error) {
      setToast({
        message:
          error?.response?.data?.message ||
          "Shipment balik gagal dibuat. Pastikan shipment sudah tiba dan belum pernah dibuatkan return.",
        tone: "danger",
      });
    }
  }

  return (
    <MainLayout navItems={NAV_ITEMS_USER} greeting={<Greeting />}>
      <div className="min-vh-100 min-vh-md-auto pb-5 pb-md-0">
        <ToastApp message={toast.message} tone={toast.tone} onClose={() => setToast({ message: "", tone: "danger" })} />

        <div className="airmail-stripe airmail-stripe--top d-md-none" style={{ height: "10px" }} />

        <div className="pt-4 pb-2 d-none">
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

              <p className="body-font mb-1" style={{ color: "var(--airmail-ink)", opacity: 0.65, fontSize: "0.8rem" }}>
                Incoming shipment / {id}
                {isRefreshing ? " · memperbarui..." : ""}
              </p>

              <div className="d-flex align-items-center gap-2 flex-wrap">
                <h1 className="header-font fw-bold mb-0" style={{ color: "var(--airmail-ink)", fontSize: "1.35rem" }}>
                  {safeText(shipment?.code, "Incoming Shipment")}
                </h1>

                {shipment && (
                  <span className={`status-stamp status-stamp--${statusMeta.variant}`}>{statusMeta.label}</span>
                )}
              </div>
            </div>

            <div className="d-none d-md-flex align-items-center gap-2">
              {shipment?.is_round_trip && (
                <button
                  type="button"
                  disabled={isReturnDisabled}
                  onClick={() => setIsReturnModalOpen(true)}
                  className="btn d-flex align-items-center justify-content-center gap-2 fw-semibold"
                  style={{
                    border: "1px solid var(--airmail-pale)",
                    color: "var(--airmail-ink)",
                    borderRadius: 6,
                    padding: "0.7rem 1rem",
                    fontSize: "0.84rem",
                    opacity: isReturnDisabled ? 0.55 : 1,
                  }}
                >
                  <RotateCcw size={16} />
                  Kirim Balik
                </button>
              )}

              <button
                type="button"
                disabled={isConfirmDisabled}
                onClick={() => setIsConfirmModalOpen(true)}
                className="btn d-flex align-items-center justify-content-center gap-2 fw-semibold"
                style={{
                  backgroundColor: "var(--airmail-mid)",
                  color: "var(--airmail-white)",
                  borderRadius: 6,
                  border: "none",
                  padding: "0.7rem 1rem",
                  fontSize: "0.84rem",
                  opacity: isConfirmDisabled ? 0.6 : 1,
                }}
              >
                <CheckCircle2 size={16} />
                {isConfirmDisabled ? "Sudah Di konfirmasi" : "Konfirmasi Sampai"}
              </button>
            </div>
          </div>

          {isLoading && <LoadingState />}

          {!isLoading && errorMessage && <ErrorState message={errorMessage} onRetry={() => fetchDetail()} />}

          {!isLoading && !errorMessage && !shipment && <EmptyState />}

          {!isLoading && !errorMessage && shipment && (
            <>
              <div className="row g-4">
                <div className="col-12 col-lg-8">
                  <div className="d-flex flex-column gap-3">
                    <SoftContainer className="mb-4">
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
                            <div className="tracking-code mb-1">STATUS SAAT INI</div>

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

                        {shipment.is_round_trip && (
                          <span
                            className="d-inline-flex align-items-center gap-1 body-font fw-semibold align-self-start align-self-md-center"
                            style={{
                              color: "var(--airmail-mid)",
                              backgroundColor: "var(--airmail-pale)",
                              borderRadius: 999,
                              padding: "0.4rem 0.7rem",
                              fontSize: "0.76rem",
                            }}
                          >
                            <RotateCcw size={14} />
                            Round Trip
                          </span>
                        )}
                      </div>
                    </SoftContainer>
                    <SoftContainer>
                      <SectionTitle
                        icon={MapPin}
                        title="Rute Pengiriman"
                        description="Asal, tujuan, dan posisi shipment saat ini."
                      />

                      <div className="row g-3 align-items-stretch">
                        <div className="col-12 col-md-5">
                          <RoutePoint title="ASAL" location={shipment.originLocation} />
                        </div>

                        <div className="col-12 col-md-2 d-flex align-items-center justify-content-center">
                          <ArrowRight size={22} color="var(--airmail-ink)" style={{ opacity: 0.45 }} />
                        </div>

                        <div className="col-12 col-md-5">
                          <RoutePoint title="TUJUAN" location={shipment.destinationLocation} />
                        </div>
                      </div>

                      <div className="mt-3">
                        <RoutePoint title="POSISI SAAT INI" location={shipment.currentLocation} isCurrent />
                      </div>
                    </SoftContainer>

                    <SoftContainer>
                      <SectionTitle
                        icon={UserRound}
                        title="Pengirim & Penerima"
                        description="Informasi singkat pihak yang terkait dengan incoming shipment."
                      />

                      <div className="row g-2">
                        <div className="col-12 col-md-6">
                          <InfoRow label="PENGIRIM" value={shipment.sender_name} />
                        </div>

                        <div className="col-12 col-md-6">
                          <InfoRow label="NO. HP PENGIRIM" value={shipment.sender_phone} />
                        </div>

                        <div className="col-12 col-md-6">
                          <InfoRow label="PENERIMA" value={shipment.recipient_name} />
                        </div>

                        <div className="col-12 col-md-6">
                          <InfoRow label="NO. HP PENERIMA" value={shipment.recipient_phone} />
                        </div>
                      </div>
                    </SoftContainer>

                    <SoftContainer>
                      <SectionTitle
                        icon={Package}
                        title="Item Barang"
                        description={`${items.length} item terdaftar pada shipment ini.`}
                      />

                      <div className="d-flex flex-column gap-2">
                        {items.length === 0 && (
                          <p
                            className="body-font mb-0 text-center py-3"
                            style={{
                              color: "var(--airmail-ink)",
                              opacity: 0.55,
                              fontSize: "0.84rem",
                            }}
                          >
                            Belum ada item pada shipment ini.
                          </p>
                        )}

                        {items.map((item, index) => (
                          <ItemCard key={item.id || index} item={item} index={index} />
                        ))}
                      </div>
                    </SoftContainer>

                    <SoftContainer>
                      <SectionTitle
                        icon={PackageCheck}
                        title="Bukti Terima"
                        description={`${deliveryProofs.length} bukti penerimaan pada shipment ini.`}
                      />

                      <div className="d-flex flex-column gap-2">
                        {deliveryProofs.length === 0 && (
                          <p
                            className="body-font mb-0 text-center py-3"
                            style={{
                              color: "var(--airmail-ink)",
                              opacity: 0.55,
                              fontSize: "0.84rem",
                            }}
                          >
                            Belum ada bukti penerimaan.
                          </p>
                        )}

                        {[...deliveryProofs].reverse().map((proof, index) => (
                          <DeliveryProofCard key={proof.id || index} proof={proof} index={index} />
                        ))}
                      </div>
                    </SoftContainer>

                    <SoftContainer>
                      <SectionTitle
                        icon={Clock3}
                        title="Tracking Shipment"
                        description="Riwayat aktivitas dan aktor yang terlibat dalam shipment ini."
                        action={
                          <button
                            type="button"
                            onClick={() => navigate(`/user/tracking/${shipment.id}`)}
                            className="btn d-flex align-items-center gap-1 fw-semibold flex-shrink-0"
                            style={{
                              color: "var(--airmail-mid)",
                              border: "none",
                              background: "transparent",
                              fontSize: "0.78rem",
                              padding: "0.3rem 0.4rem",
                            }}
                          >
                            Detail
                            <ArrowRight size={14} />
                          </button>
                        }
                      />

                      {tracking.length === 0 && (
                        <p
                          className="body-font mb-0 text-center py-3"
                          style={{
                            color: "var(--airmail-ink)",
                            opacity: 0.55,
                            fontSize: "0.84rem",
                          }}
                        >
                          Tracking belum tersedia.
                        </p>
                      )}

                      {tracking.map((log, index) => (
                        <TrackingTimelineItem
                          key={log.id || index}
                          log={log}
                          isLast={index === tracking.length - 1}
                          shipment={shipment}
                        />
                      ))}
                    </SoftContainer>
                  </div>
                </div>

                <div className="col-12 col-lg-4">
                  <div className="position-sticky" style={{ top: 24 }}>
                    <SoftContainer>
                      <div className="airmail-stripe mb-3" style={{ height: 6, borderRadius: 999 }} />

                      <h2
                        className="header-font fw-bold mb-2"
                        style={{ color: "var(--airmail-ink)", fontSize: "1.05rem" }}
                      >
                        Ringkasan Incoming
                      </h2>

                      <div className="d-flex flex-column gap-2">
                        <InfoRow label="KODE SHIPMENT" value={shipment.code} />
                        <InfoRow label="DIBUAT" value={formatDate(shipment.created_at)} />
                        <InfoRow label="DIPERBARUI" value={formatDate(shipment.updated_at)} />
                        <InfoRow label="CATATAN" value={shipment.notes || "Tidak ada catatan."} />
                        <InfoRow label="BUKTI TERIMA" value={`${deliveryProofs.length} bukti`} />
                      </div>
                    </SoftContainer>

                    <SoftContainer className="mt-3 d-none">
                      <SectionTitle
                        icon={Box}
                        title="Info Operasional"
                        description="Box dan trip aktif jika shipment masih dalam proses."
                      />

                      <div className="d-flex flex-column gap-2">
                        <InfoRow label="BOX SAAT INI" value={shipment.currentBox?.code || "Belum masuk box"} />
                        <InfoRow label="STATUS BOX" value={shipment.currentBox?.status || "Belum tersedia"} />
                        <InfoRow
                          label="DRIVER TRIP"
                          value={shipment.currentDriverTrip?.code || "Belum ada driver trip"}
                        />
                        <InfoRow label="STATUS TRIP" value={shipment.currentDriverTrip?.status || "Belum tersedia"} />
                      </div>
                    </SoftContainer>

                    <div className="d-flex flex-column gap-2 mt-3">
                      <button
                        type="button"
                        disabled={isConfirmDisabled}
                        onClick={() => setIsConfirmModalOpen(true)}
                        className="btn d-flex align-items-center justify-content-center gap-2 w-100 fw-semibold"
                        style={{
                          backgroundColor: "var(--airmail-mid)",
                          color: "var(--airmail-white)",
                          borderRadius: 6,
                          border: "none",
                          minHeight: 46,
                          fontSize: "0.86rem",
                          opacity: isConfirmDisabled ? 0.6 : 1,
                        }}
                      >
                        <CheckCircle2 size={16} />
                        {isConfirmDisabled ? "Sudah Di konfirmasi" : "Konfirmasi Sampai"}
                      </button>

                      {shipment.is_round_trip && (
                        <button
                          type="button"
                          disabled={isReturnDisabled}
                          onClick={() => setIsReturnModalOpen(true)}
                          className="btn d-flex align-items-center justify-content-center gap-2 w-100 fw-semibold"
                          style={{
                            border: "1px solid var(--airmail-pale)",
                            color: "var(--airmail-ink)",
                            borderRadius: 6,
                            minHeight: 46,
                            fontSize: "0.86rem",
                            opacity: isReturnDisabled ? 0.55 : 1,
                          }}
                        >
                          <RotateCcw size={16} />
                          Kirim Balik
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>

        {isConfirmModalOpen && (
          <ConfirmReceivedModal
            shipment={shipment}
            notes={confirmNote}
            onChangeNotes={setConfirmNote}
            onClose={() => setIsConfirmModalOpen(false)}
            onSubmit={handleConfirmReceived}
            isLoading={isActionLoading}
          />
        )}

        {isReturnModalOpen && (
          <ReturnShipmentModal
            shipment={shipment}
            note={returnNote}
            onChangeNote={setReturnNote}
            onClose={() => setIsReturnModalOpen(false)}
            onConfirm={handleCreateReturnShipment}
            isLoading={isActionLoading}
          />
        )}
      </div>
    </MainLayout>
  );
}
