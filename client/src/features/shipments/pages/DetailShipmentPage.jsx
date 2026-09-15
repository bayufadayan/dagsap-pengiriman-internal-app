// REACT ECOSYSTEM
import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

// THIRD-PARTY LIBRARIES
import {
  ArrowLeft,
  ArrowRight,
  Box,
  CalendarDays,
  Clock3,
  Download,
  Eye,
  MapPin,
  Package,
  PackageCheck,
  Printer,
  QrCode,
  RotateCcw,
  Truck,
  UserRound,
  XCircle,
} from "lucide-react";

// LIB, STATE, & HOOKS
import { NAV_ITEMS_USER } from "@/lib/constants/navUser";
import { formatDate, fallbackText } from "@/utils/formatters";
import {
  useShipmentDetailQuery,
  useShipmentTrackingQuery,
} from "../hooks/useShipmentQueries";
import { useCancelShipmentMutation } from "../hooks/useShipmentMutations";
import {
  downloadShipmentPdf,
  previewShipmentPdf,
  printShipmentQr,
} from "../utils/shipmentPdf";
import { getStatusMeta } from "../utils/shipmentMeta";
import {
  canCancelShipment,
  canShowCancelButton,
} from "../utils/shipmentPermissions";
import {
  resolveShipmentDetailResponse,
  resolveShipmentTimeline,
} from "../utils/shipmentResponse";

// LAYOUT & UI COMPONENTS
import MainLayout from "@/layouts/MainLayout";
import SoftContainer from "@/components/ui/SoftContainer";
import LoadingState from "@/components/feedback/LoadingState";
import ErrorState from "@/components/feedback/ErrorState";
import EmptyState from "@/components/feedback/EmptyState";

// SHARED AND LOCAL COMPONENTS
import SectionTitle from "@/components/shared/SectionTitle";
import RoutePoint from "@/components/shared/RoutePoint";
import InfoRow from "@/components/shared/InfoRow";
import ToastMessage from "@/components/shared/ToastMessage";
import Greeting from "@/features/dashboard/components/Greeting";
import DeliveryProofCard from "../components/detail/DeliveryProofCard";
import ItemCard from "../components/detail/ItemCard";
import CancelConfirmModal from "../components/modals/CancelConfirmModal";
import CannotCancelModal from "../components/modals/CannotCancelModal";
import PrintFallbackModal from "../components/modals/PrintFallbackModal";
import QrModal from "../components/modals/QrModal";
import TrackingTimelineItem from "../components/tracking/TrackingTimelineItem";

// ------------------------

export default function DetailShipmentPage() {
  const navigate = useNavigate();
  const { id } = useParams();
  const detailQuery = useShipmentDetailQuery(id);
  const trackingQuery = useShipmentTrackingQuery(id);
  const cancelShipmentMutation = useCancelShipmentMutation();

  const shipment = resolveShipmentDetailResponse(detailQuery.data);
  const trackingResponse = trackingQuery.data;
  const isLoading = detailQuery.isPending;
  const isCancelling = cancelShipmentMutation.isPending;
  const isRefreshing =
    !isLoading && (detailQuery.isFetching || trackingQuery.isFetching);
  const errorMessage = detailQuery.error
    ? detailQuery.error?.response?.data?.message ||
      detailQuery.error?.message ||
      "Gagal memuat detail shipment."
    : "";

  const [isQrOpen, setIsQrOpen] = useState(false);
  const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);
  const [isCannotCancelOpen, setIsCannotCancelOpen] = useState(false);
  const [isPrintFallbackOpen, setIsPrintFallbackOpen] = useState(false);
  const [printFallbackMessage, setPrintFallbackMessage] = useState("");
  const [cannotCancelMessage, setCannotCancelMessage] = useState("");
  const [cancelReason, setCancelReason] = useState("");
  const [toast, setToast] = useState("");

  async function fetchShipmentDetail() {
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

  const trackingLogs = resolveShipmentTimeline(
    trackingResponse,
    shipment,
  )
    .slice()
    .sort((a, b) => {
      const aTime = new Date(a?.created_at || 0).getTime();
      const bTime = new Date(b?.created_at || 0).getTime();
      return aTime - bTime;
    });

  const showCancelButton = canShowCancelButton(shipment?.status);

  function openCancelModal() {
    if (!canCancelShipment(shipment?.status)) {
      setCannotCancelMessage(
        "Shipment sudah masuk ke proses lanjut. Jika ada masalah, gunakan komplain atau hubungi PIC terkait.",
      );
      setIsCannotCancelOpen(true);
      return;
    }

    setCancelReason("");
    setIsCancelModalOpen(true);
  }

  async function handleCancelShipment() {
    if (!shipment?.id || !cancelReason.trim()) return;

    try {
      await cancelShipmentMutation.mutateAsync({
        shipmentId: shipment.id,
        reason: cancelReason.trim(),
      });

      setIsCancelModalOpen(false);
      setCancelReason("");
      setToast("Shipment berhasil dibatalkan.");
      await fetchShipmentDetail();
    } catch (error) {
      const message = error?.response?.data?.message || "Shipment sudah tidak bisa dibatalkan.";
      setIsCancelModalOpen(false);
      setCannotCancelMessage(message);
      setIsCannotCancelOpen(true);
    }
  }

  async function handleDownloadPdf() {
    if (!shipment?.code) return;

    try {
      await downloadShipmentPdf(shipment);
    } catch {
      setToast("PDF shipment gagal dibuat. Silakan coba kembali.");
    }
  }

  async function handlePrintQr() {
    try {
      await printShipmentQr(shipment);
    } catch (error) {
      const message =
        error?.code === "PRINT_POPUP_BLOCKED"
          ? "Browser memblokir halaman print. Izinkan pop-up untuk situs ini, atau download PDF dan print secara manual."
          : "Dokumen print tidak berhasil disiapkan oleh browser. Download PDF, lalu buka dan print file tersebut secara manual.";

      setPrintFallbackMessage(message);
      setIsPrintFallbackOpen(true);
    }
  }

  async function handlePreviewPdf() {
    if (!shipment?.code) return;

    try {
      await previewShipmentPdf(shipment);
    } catch (error) {
      setToast(
        error?.code === "PDF_PREVIEW_POPUP_BLOCKED"
          ? "Browser memblokir tab preview PDF. Izinkan pop-up untuk situs ini."
          : "Preview PDF gagal dibuat. Silakan coba kembali.",
      );
    }
  }

  return (
    <MainLayout navItems={NAV_ITEMS_USER} greeting={<Greeting />}>
      <div className="min-vh-100 min-vh-md-auto pb-5 pb-md-0">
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
                Detail shipment / {id}
                {isRefreshing ? " · memperbarui..." : ""}
              </p>

              <div className="d-flex align-items-center gap-2 flex-wrap">
                <h1 className="header-font fw-bold mb-0" style={{ color: "var(--airmail-ink)", fontSize: "1.35rem" }}>
                  {fallbackText(shipment?.code, "Shipment Detail")}
                </h1>

                {shipment && (
                  <span className={`status-stamp status-stamp--${statusMeta.variant}`}>{statusMeta.label}</span>
                )}
              </div>
            </div>

            <div className="d-none d-md-flex align-items-center gap-2">
              {showCancelButton && (
                <button
                  type="button"
                  disabled={!shipment || isCancelling}
                  onClick={openCancelModal}
                  className="btn d-flex align-items-center justify-content-center gap-2 fw-semibold"
                  style={{
                    border: "1px solid rgba(200, 72, 42, 0.25)",
                    color: "#c8482a",
                    borderRadius: 6,
                    padding: "0.7rem 1rem",
                    fontSize: "0.86rem",
                    opacity: shipment ? 1 : 0.6,
                  }}
                >
                  <XCircle size={16} />
                  Batalkan
                </button>
              )}

              <button
                type="button"
                disabled={!shipment}
                onClick={() => setIsQrOpen(true)}
                className="btn d-flex align-items-center justify-content-center gap-2 fw-semibold"
                style={{
                  backgroundColor: "var(--airmail-mid)",
                  color: "var(--airmail-white)",
                  borderRadius: 6,
                  border: "none",
                  padding: "0.7rem 1.15rem",
                  fontSize: "0.86rem",
                  opacity: shipment ? 1 : 0.6,
                }}
              >
                <QrCode size={16} />
                Lihat QR
              </button>
            </div>
          </div>

          {isLoading && <LoadingState />}

          {!isLoading && errorMessage && <ErrorState message={errorMessage} onRetry={() => fetchShipmentDetail()} />}

          {!isLoading && !errorMessage && !shipment && <EmptyState />}

          {!isLoading && !errorMessage && shipment && (
            <>
              <div className="row g-4">
                <div className="col-12 col-lg-8">
                  <div className="d-flex flex-column gap-3">
                    <SoftContainer>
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

                        <div className="d-flex flex-wrap align-items-center gap-2">
                          {shipment.is_round_trip && (
                            <span
                              className="d-inline-flex align-items-center gap-1 body-font fw-semibold"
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

                          <button
                            type="button"
                            onClick={() =>
                              navigate(`/user/tracking/${shipment.id}`, {
                                state: { code: shipment.code },
                              })
                            }
                            className="btn d-flex align-items-center gap-2 fw-semibold"
                            style={{
                              border: "1px solid var(--airmail-pale)",
                              color: "var(--airmail-ink)",
                              borderRadius: 6,
                              minHeight: 38,
                              fontSize: "0.8rem",
                            }}
                          >
                            <Clock3 size={15} />
                            Lihat Tracking Detail
                          </button>
                        </div>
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
                        description="Informasi pihak yang terlibat dalam shipment."
                      />

                      <div className="row g-2">
                        <div className="col-12 col-md-6">
                          <InfoRow label="PENGIRIM" value={shipment.sender_name} />
                        </div>

                        <div className="col-12 col-md-6 d-none">
                          <InfoRow label="NO. HP PENGIRIM" value={shipment.sender_phone} />
                        </div>

                        <div className="col-12 col-md-6">
                          <InfoRow label="PENERIMA" value={shipment.recipient_name} />
                        </div>

                        <div className="col-12 col-md-6 d-none">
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
                      <SectionTitle icon={Clock3} title="Tracking Shipment" description="Riwayat aktivitas shipment" />

                      {trackingLogs.length === 0 && (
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

                      {trackingLogs.map((log, index) => (
                        <TrackingTimelineItem
                          key={log.id || index}
                          log={log}
                          isLast={index === trackingLogs.length - 1}
                          shipment={shipment}
                        />
                      ))}
                    </SoftContainer>

                    <SoftContainer>
                      <SectionTitle
                        icon={CalendarDays}
                        title="Catatan & Waktu"
                        description="Catatan pengiriman dan informasi waktu sistem."
                      />

                      <div
                        className="body-font mb-3"
                        style={{
                          color: "var(--airmail-ink)",
                          backgroundColor: "rgba(234, 241, 251, 0.45)",
                          border: "1px solid var(--airmail-pale)",
                          borderRadius: 8,
                          padding: "0.9rem",
                          fontSize: "0.86rem",
                        }}
                      >
                        {fallbackText(shipment.notes, "Tidak ada catatan.")}
                      </div>

                      <div className="row g-2">
                        <div className="col-12 col-md-6">
                          <InfoRow label="DIBUAT" value={formatDate(shipment.created_at)} />
                        </div>

                        <div className="col-12 col-md-6">
                          <InfoRow label="DIPERBARUI" value={formatDate(shipment.updated_at)} />
                        </div>

                        <div className="col-12 col-md-6">
                          <InfoRow label="DIKONFIRMASI" value={formatDate(shipment.confirmed_at)} />
                        </div>

                        <div className="col-12 col-md-6">
                          <InfoRow label="SELESAI" value={formatDate(shipment.completed_at)} />
                        </div>

                        <div className="col-12 col-md-6">
                          <InfoRow label="DIBATALKAN" value={formatDate(shipment.cancelled_at)} />
                        </div>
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

                        {deliveryProofs.map((proof, index) => (
                          <DeliveryProofCard key={proof.id || index} proof={proof} index={index} />
                        ))}
                      </div>
                    </SoftContainer>

                    <div className="d-flex d-md-none flex-column gap-2">
                      <button
                        type="button"
                        onClick={() => setIsQrOpen(true)}
                        className="btn d-flex align-items-center justify-content-center gap-2 w-100 fw-semibold"
                        style={{
                          backgroundColor: "var(--airmail-mid)",
                          color: "var(--airmail-white)",
                          borderRadius: 6,
                          border: "none",
                          minHeight: 46,
                          fontSize: "0.86rem",
                        }}
                      >
                        <QrCode size={16} />
                        Lihat QR Code
                      </button>

                      {showCancelButton && (
                        <button
                          type="button"
                          onClick={openCancelModal}
                          className="btn d-flex align-items-center justify-content-center gap-2 w-100 fw-semibold"
                          style={{
                            border: "1px solid rgba(200, 72, 42, 0.25)",
                            color: "#c8482a",
                            borderRadius: 6,
                            minHeight: 46,
                            fontSize: "0.86rem",
                          }}
                        >
                          <XCircle size={16} />
                          Batalkan Shipment
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                <div className="col-12 col-lg-4">
                  <div>
                    <SoftContainer>
                      <div className="airmail-stripe mb-3" style={{ height: 6, borderRadius: 999 }} />

                      <SectionTitle
                        icon={QrCode}
                        title="QR Shipment"
                        description="Kode QR untuk proses scan shipment."
                      />

                      <div
                        className="d-flex align-items-center justify-content-center mb-3"
                        style={{
                          border: "1px dashed var(--airmail-mid)",
                          borderRadius: 10,
                          minHeight: 220,
                          backgroundColor: "rgba(234, 241, 251, 0.35)",
                        }}
                      >
                        <div className="text-center">
                          <QrCode size={82} color="var(--airmail-ink)" strokeWidth={1.55} />
                          <div className="tracking-code mt-2">{fallbackText(shipment.code)}</div>
                        </div>
                      </div>

                      <div className="d-flex flex-column gap-2">
                        <button
                          type="button"
                          onClick={() => setIsQrOpen(true)}
                          className="btn d-flex align-items-center justify-content-center gap-2 w-100 fw-semibold"
                          style={{
                            backgroundColor: "var(--airmail-mid)",
                            color: "var(--airmail-white)",
                            borderRadius: 6,
                            border: "none",
                            minHeight: 44,
                            fontSize: "0.84rem",
                          }}
                        >
                          <QrCode size={16} />
                          Buka QR Code
                        </button>

                        <button
                          type="button"
                          disabled={!shipment?.code}
                          onClick={handleDownloadPdf}
                          className="btn d-flex align-items-center justify-content-center gap-2 w-100 fw-semibold"
                          style={{
                            border: "1px solid var(--airmail-pale)",
                            color: "var(--airmail-ink)",
                            borderRadius: 6,
                            minHeight: 44,
                            fontSize: "0.84rem",
                            opacity: shipment?.code ? 1 : 0.55,
                          }}
                        >
                          <Download size={16} />
                          Download PDF
                        </button>

                        <button
                          type="button"
                          disabled={!shipment?.code}
                          onClick={handlePreviewPdf}
                          className="btn d-flex align-items-center justify-content-center gap-2 w-100 fw-semibold"
                          aria-label="Preview PDF"
                          title="Preview PDF"
                          style={{
                            border: "1px solid var(--airmail-pale)",
                            color: "var(--airmail-mid)",
                            borderRadius: 6,
                            minHeight: 44,
                            fontSize: "0.84rem",
                            opacity: shipment?.code ? 1 : 0.55,
                          }}
                        >
                          <Eye size={17} />
                          Preview PDF
                        </button>

                        <button
                          type="button"
                          onClick={handlePrintQr}
                          className="btn d-flex align-items-center justify-content-center gap-2 w-100 fw-semibold"
                          style={{
                            border: "1px solid var(--airmail-pale)",
                            color: "var(--airmail-ink)",
                            borderRadius: 6,
                            minHeight: 44,
                            fontSize: "0.84rem",
                          }}
                        >
                          <Printer size={16} />
                          Print PDF
                        </button>
                      </div>
                    </SoftContainer>

                    <SoftContainer className="mt-3">
                      <SectionTitle
                        icon={Box}
                        title="Info Perjalanan"
                        description="Box dan trip driver aktif dari shipment ini."
                      />

                      <div className="d-flex flex-column gap-2">
                        <InfoRow label="BOX SAAT INI" value={shipment.currentBox?.code || "Belum masuk box"} />

                        <InfoRow label="STATUS BOX" value={shipment.currentBox?.status || "Belum tersedia"} />

                        <InfoRow
                          label="DRIVER TRIP"
                          value={shipment.currentDriverTrip?.code || "Belum ada driver trip"}
                        />

                        <InfoRow label="STATUS TRIP" value={shipment.currentDriverTrip?.status || "Belum tersedia"} />

                        <InfoRow label="BUKTI TERIMA" value={`${deliveryProofs.length} bukti`} />

                        {/* <InfoRow label="KOMPLAIN" value={`${complaints.length} komplain`} /> */}
                      </div>
                    </SoftContainer>

                    <SoftContainer className="mt-3">
                      <SectionTitle
                        icon={Truck}
                        title="Operasional"
                        description="Timestamp tambahan dari trip driver jika tersedia."
                      />

                      <div className="d-flex flex-column gap-2">
                        <InfoRow label="TRIP BERANGKAT" value={formatDate(shipment.currentDriverTrip?.departed_at)} />

                        <InfoRow label="TRIP TIBA" value={formatDate(shipment.currentDriverTrip?.arrived_at)} />

                        <InfoRow label="TRIP SELESAI" value={formatDate(shipment.currentDriverTrip?.completed_at)} />
                      </div>
                    </SoftContainer>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>

        {isQrOpen && shipment && (
          <QrModal
            shipment={shipment}
            onClose={() => setIsQrOpen(false)}
            onDownload={handleDownloadPdf}
            onPrint={handlePrintQr}
          />
        )}

        {isCancelModalOpen && (
          <CancelConfirmModal
            reason={cancelReason}
            onChangeReason={setCancelReason}
            onClose={() => setIsCancelModalOpen(false)}
            onConfirm={handleCancelShipment}
            isSubmitting={isCancelling}
          />
        )}

        {isCannotCancelOpen && (
          <CannotCancelModal message={cannotCancelMessage} onClose={() => setIsCannotCancelOpen(false)} />
        )}

        {isPrintFallbackOpen && (
          <PrintFallbackModal
            message={printFallbackMessage}
            onClose={() => setIsPrintFallbackOpen(false)}
            onDownloadPdf={async () => {
              await handleDownloadPdf();
              setIsPrintFallbackOpen(false);
            }}
          />
        )}

        <ToastMessage message={toast} type="info" onClose={() => setToast("")} title={"info"} />
      </div>
    </MainLayout>
  );
}
