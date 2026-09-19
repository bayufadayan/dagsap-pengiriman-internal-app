import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  AlertCircle,
  Box,
  CalendarRange,
  Camera,
  CheckCircle2,
  ChevronDown,
  ImagePlus,
  Images,
  ListChecks,
  Loader2,
  MapPin,
  PackageCheck,
  QrCode,
  Route,
  Search,
  Truck,
  X,
  XCircle,
} from "lucide-react";

import MainLayout from "@/layouts/MainLayout";
import Greeting from "@/features/dashboard/components/Greeting";
import { NAV_ITEMS_DRIVER } from "@/lib/constants/navDriver";
import axiosInstance from "@/lib/api/axiosInstance";
import useAuthStore from "@/stores/authStore";
import BoxCard from "@/features/boxes/pages/new/components/BoxCard";
import { BoxShipmentListModal } from "@/features/boxes/pages/new/components/ManageBoxModals";
import boxStyles from "@/features/boxes/pages/new/PicManageBoxPage.module.css";
import { ProofImageModal } from "@/components/ProofImagePreview";
import PublicTrackingButton from "@/features/shipments/components/PublicTrackingButton";
import PublicTrackingSearchModal from "@/features/shipments/components/PublicTrackingSearchModal";
import { resolveAssetUrl } from "@/utils/assetHelpers";

const PAGE_LIMIT = 100;
const ARRIVE_DELAY_MINUTES = 0;
const ACTIVE_TRIP_STATUSES = ["preparing", "departed", "arrived"];
const CARRYING_TRIP_STATUSES = ["departed", "arrived"];

function safeText(value, fallback = "-") {
  if (value === null || value === undefined || value === "") return fallback;
  return value;
}

function getTodayKey(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(
    2,
    "0",
  )}`;
}

function isToday(value) {
  if (!value) return false;

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return false;

  return getTodayKey(date) === getTodayKey();
}

function getTripDepartureTime(trip) {
  const time = new Date(trip?.departed_at || trip?.created_at || 0).getTime();
  return Number.isNaN(time) ? 0 : time;
}

function formatRangeDate(value) {
  if (!value) return "Semua";

  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return value;

  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

function getMinutesSince(value) {
  if (!value) return 0;

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 0;

  return Math.max(0, Math.floor((Date.now() - date.getTime()) / 60000));
}

function getLocationLabel(location) {
  if (!location) return "-";

  const codeAndType = [location.code, location.type].filter(Boolean).join(" · ");
  return codeAndType ? `${location.name || "-"} · ${codeAndType}` : location.name || "-";
}

function getLocationName(location) {
  if (typeof location === "string") return location.trim();

  return String(location?.name || location?.location_name || "").trim();
}

function resolveRows(response) {
  const payload = response?.data ?? response;
  const data = payload?.data ?? payload;

  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.rows)) return data.rows;
  if (Array.isArray(data?.data?.rows)) return data.data.rows;

  return [];
}

function resolveData(response) {
  const payload = response?.data ?? response;
  return payload?.data ?? payload ?? null;
}

function resolveDriverTripShipments(response) {
  const data = resolveData(response);

  const candidates = [
    data?.shipments,
    data?.box_shipments,
    data?.boxShipments,
    data?.rows,
    data?.box?.boxShipments,
    data?.trip?.box?.boxShipments,
  ];

  const rows = candidates.find((item) => Array.isArray(item)) || [];

  return rows
    .map((item) => item?.shipment || item?.Shipment || item)
    .filter(Boolean)
    .map((shipment) => ({
      ...shipment,
      id: shipment.id || shipment.shipment_id,
      code: shipment.code || shipment.shipment_code,
      sender_name: shipment.sender_name || shipment.sender?.name,
      recipient_name: shipment.recipient_name || shipment.recipient?.name,
      destinationLocation: shipment.destinationLocation || shipment.destination_location,
    }));
}

function resolveBoxShipmentRows(response) {
  const data = resolveData(response);
  const rows = data?.box_shipments || data?.boxShipments || data?.rows || data;

  if (!Array.isArray(rows)) return [];

  return rows
    .map((item) => item?.shipment || item?.Shipment || item)
    .filter(Boolean)
    .map((shipment) => ({
      ...shipment,
      id: shipment.id || shipment.shipment_id,
      code: shipment.code || shipment.shipment_code,
      sender_name: shipment.sender_name || shipment.sender?.name,
      recipient_name: shipment.recipient_name || shipment.recipient?.name,
      destinationLocation: shipment.destinationLocation || shipment.destination_location,
    }));
}

function getBoxOriginLocation(box) {
  return box?.origin || box?.location || box?.fromLocation || box?.from_location || null;
}

function getBoxOriginLocationId(box) {
  return box?.location_id || getBoxOriginLocation(box)?.id || "";
}

function getBoxDestination(box) {
  return (
    box?.box_destination ||
    box?.destinationLocation ||
    box?.destination_location ||
    null
  );
}

function getKnownBoxShipmentCount(box) {
  const value =
    box?.active_shipments_count ??
    box?.active_shipment_count ??
    box?.shipment_count ??
    box?.shipments_count;

  return value === null || value === undefined || value === "" ? null : Number(value);
}

function normalizeBoxCode(value) {
  return String(value || "")
    .trim()
    .replace(/^https?:\/\/[^/]+\//i, "")
    .split(/[?#]/)[0]
    .split("/")
    .pop()
    .trim()
    .toUpperCase();
}

function getTripShipmentCount(trip, shipments = []) {
  if (shipments.length) return shipments.length;

  return Number(
    trip?.shipment_count ||
      trip?.shipments_count ||
      trip?.box?.shipment_count ||
      trip?.box?.shipments_count ||
      trip?.box?.active_shipments_count ||
      0,
  );
}

function getPendingCancellationRequest(trip) {
  const requests = trip?.cancellationRequests || trip?.cancellation_requests || [];
  return requests.find((request) => request?.status === "pending") || null;
}

function normalizeDriverBox(trip, shipments = []) {
  const box = trip?.box || {};
  const boxDate = String(box.box_date || trip?.created_at || "").slice(0, 10);
  const destinationLocation = box.destinationLocation || box.destination_location || trip?.toLocation || trip?.to_location;
  const tripStatus = String(trip?.status || "preparing").toLowerCase();
  const boxStatusByTrip = {
    preparing: "locked",
    departed: "picked_up",
    arrived: "arrived",
    completed: "completed",
  };

  return {
    ...box,
    id: box.id || trip.box_id,
    code: box.code || trip.box_code || "-",
    name: typeof box.name === "string" ? box.name.trim() : "",
    status: boxStatusByTrip[tripStatus] || String(box.status || "locked").toLowerCase(),
    shipmentCount: getTripShipmentCount(trip, shipments),
    dateCode: boxDate ? boxDate.replaceAll("-", "").slice(2) : "",
    destination: destinationLocation?.name || "Tujuan belum tersedia",
    destinationCode: destinationLocation?.code || "",
    tripId: trip.id,
    shipments: shipments.map((shipment) => ({
      ...shipment,
      type:
        shipment.type ||
        shipment.shipment_type ||
        shipment.shipment_category ||
        shipment.category,
      destination:
        shipment.destination ||
        shipment.destinationLocation?.name ||
        shipment.destination_location?.name ||
        destinationLocation?.name,
      sender: shipment.sender_name || shipment.sender?.name || shipment.sender,
      recipient: shipment.recipient_name || shipment.recipient?.name || shipment.recipient,
    })),
  };
}

function getTripFilterDate(trip) {
  const value =
    trip?.completed_at ||
    trip?.arrived_at ||
    trip?.departed_at ||
    trip?.box?.box_date ||
    trip?.created_at ||
    trip?.updated_at;

  if (!value) return "";
  return String(value).slice(0, 10);
}

function isTripWithinDateRange(trip, dateFrom, dateTo) {
  if (!dateFrom && !dateTo) return true;

  const tripDate = getTripFilterDate(trip);
  if (!tripDate) return false;
  if (dateFrom && tripDate < dateFrom) return false;
  if (dateTo && tripDate > dateTo) return false;
  return true;
}

function doesTripMatchSearch(trip, searchValue) {
  const normalizedSearch = searchValue.trim().toLowerCase();
  if (!normalizedSearch) return true;

  const box = trip?.box || {};
  const destination = box.destinationLocation || box.destination_location || trip?.toLocation || trip?.to_location;

  return [trip?.code, box?.code, box?.name, destination?.name, destination?.code]
    .filter(Boolean)
    .some((value) => String(value).toLowerCase().includes(normalizedSearch));
}

function getArriveDelayInfo(trip) {
  if (trip.status !== "departed") {
    return {
      isReady: false,
      remainingMinutes: 0,
      label: "Trip belum pickup",
    };
  }

  const minutesSincePickup = getMinutesSince(trip.departed_at);
  const remainingMinutes = Math.max(ARRIVE_DELAY_MINUTES - minutesSincePickup, 0);

  return {
    isReady: remainingMinutes <= 0,
    remainingMinutes,
    label: remainingMinutes <= 0 ? "Bisa ditandai selesai" : `Tunggu ${remainingMinutes} menit lagi`,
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

function DriverStatCard({ icon: Icon, label, value, tone = "blue" }) {
  return (
    <article className={`${boxStyles.statCard} ${boxStyles[`statCard${tone}`]} ${boxStyles.driverStatCard}`}>
      <div className={boxStyles.statIcon}>
        <Icon size={20} />
      </div>
      <div>
        <span>{label}</span>
        <strong>{value ?? 0}</strong>
      </div>
    </article>
  );
}

function ActiveDriverTripCard({
  trip,
  shipments,
  isBusy,
  onViewShipments,
  onArrive,
  onConfirmDelivery,
}) {
  if (!trip) return null;

  const box = normalizeDriverBox(trip, shipments);
  const delayInfo = getArriveDelayInfo(trip);
  const pendingCancellation = getPendingCancellationRequest(trip);
  const isDeparted = trip.status === "departed";
  const origin = trip.fromLocation || trip.from_location;
  const destination = trip.toLocation || trip.to_location || trip.box?.destinationLocation || trip.box?.destination_location;
  const actionDisabled = isBusy || (isDeparted && (!delayInfo.isReady || Boolean(pendingCancellation)));
  const actionLabel = pendingCancellation
    ? "Menunggu PIC"
    : isDeparted
      ? "Tandai Selesai"
      : "Selesaikan Trip";

  return (
    <article className={boxStyles.driverActiveTripCard}>
      <div className={boxStyles.driverActiveTripMain}>
        <div className={boxStyles.driverActiveTripIcon} aria-hidden="true">
          <Truck size={34} />
        </div>

        <div className={boxStyles.driverActiveTripIdentity}>
          <span>{isDeparted ? "SEDANG DIBAWA" : "SUDAH SAMPAI"}</span>
          <h2>{box.name || box.code}</h2>
          <p>
            {box.code} · {box.shipmentCount} kiriman
          </p>
        </div>

        <div className={boxStyles.driverActiveTripActions}>
          <button type="button" onClick={() => onViewShipments(trip)}>
            <ListChecks size={15} />
            Lihat Daftar Kiriman
          </button>
          <button
            type="button"
            className={boxStyles.driverActiveTripPrimaryAction}
            disabled={actionDisabled}
            title={isDeparted && !delayInfo.isReady ? delayInfo.label : undefined}
            onClick={() => (isDeparted ? onArrive(trip) : onConfirmDelivery(trip))}
          >
            {isBusy ? <Loader2 size={15} className="spin" /> : isDeparted ? <MapPin size={15} /> : <CheckCircle2 size={15} />}
            {isBusy ? "Memproses..." : actionLabel}
          </button>
        </div>
      </div>

      <div className={boxStyles.driverActiveTripRoute}>
        Dari {safeText(origin?.name, "Lokasi asal")} ke {safeText(destination?.name, "Lokasi tujuan")}
      </div>
    </article>
  );
}

function DriverBoxSection({ title, description, icon: Icon, trips, renderCard }) {
  return (
    <section className={boxStyles.boxSection}>
      <div className={boxStyles.sectionHeadingRow}>
        <div className={boxStyles.sectionHeadingWithIcon}>
          <span>
            <Icon size={17} />
          </span>
          <div>
            <h2 className={boxStyles.sectionTitle}>{title}</h2>
            {description && <p className={boxStyles.sectionDescription}>{description}</p>}
          </div>
        </div>
        <div className={boxStyles.sectionHeaderActions}>
          <span className={boxStyles.countPill}>{trips.length} box</span>
        </div>
      </div>

      {trips.length > 0 ? (
        <div className={boxStyles.boxGrid}>{trips.map(renderCard)}</div>
      ) : (
        <div className={boxStyles.boxEmptyState}>Belum ada box pada bagian ini.</div>
      )}
    </section>
  );
}

function InfoRow({ label, value }) {
  return (
    <div className="tracking-row">
      <div className="tracking-code mb-1">{label}</div>
      <div className="body-font" style={{ color: "var(--airmail-ink)", fontSize: "0.84rem" }}>
        {safeText(value)}
      </div>
    </div>
  );
}

function LoadingState() {
  return (
    <SoftCard>
      <div className="d-flex align-items-center justify-content-center gap-2 py-5">
        <Loader2 size={18} className="spin" color="var(--airmail-ink)" />
        <span className="body-font" style={{ color: "var(--airmail-ink)", opacity: 0.68, fontSize: "0.86rem" }}>
          Memuat dashboard driver...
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
          Gagal memuat dashboard driver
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

function Toast({ toast, onClose }) {
  if (!toast) return null;

  const isError = toast.type === "error";

  return (
    <div
      className="position-fixed start-50 translate-middle-x px-3"
      style={{ zIndex: 1080, bottom: 22, width: "100%", maxWidth: 520 }}
    >
      <div
        className="d-flex align-items-start justify-content-between gap-3 bg-white"
        style={{
          border: `1px solid ${isError ? "rgba(200, 72, 42, 0.34)" : "var(--airmail-pale)"}`,
          borderRadius: 10,
          boxShadow: "0 16px 40px rgba(26,43,76,0.13)",
          padding: "0.9rem 1rem",
        }}
      >
        <div className="d-flex align-items-start gap-2">
          {isError ? <XCircle size={18} color="#c8482a" /> : <CheckCircle2 size={18} color="var(--airmail-mid)" />}
          <div>
            <div
              className="body-font fw-semibold mb-1"
              style={{ color: isError ? "#c8482a" : "var(--airmail-ink)", fontSize: "0.86rem" }}
            >
              {toast.title}
            </div>
            {toast.message && (
              <div className="body-font" style={{ color: "var(--airmail-ink)", opacity: 0.65, fontSize: "0.78rem" }}>
                {toast.message}
              </div>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="btn p-0 d-flex align-items-center justify-content-center"
          style={{ color: "var(--airmail-ink)", opacity: 0.58 }}
        >
          <X size={16} />
        </button>
      </div>
    </div>
  );
}

function ModalShell({ children, maxWidth = 460, scrollOutside = false }) {
  return (
    <div
      className="position-fixed top-0 start-0 w-100 h-100 d-flex justify-content-center"
      style={{
        alignItems: scrollOutside ? "flex-start" : "center",
        backgroundColor: "rgba(26,43,76,0.28)",
        zIndex: 1050,
        padding: "1rem",
        overflowY: scrollOutside ? "auto" : "hidden",
      }}
    >
      <div
        className="bg-white w-100"
        style={{
          maxWidth,
          marginBlock: scrollOutside ? "auto" : 0,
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

function ManualDeliveryProofStep({ trip, isSubmitting, errorMessage, onBack, onSubmit }) {
  const [proofFile, setProofFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const box = trip?.box || {};

  useEffect(() => {
    if (!proofFile) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setPreviewUrl("");
      return undefined;
    }

    const nextPreviewUrl = URL.createObjectURL(proofFile);
    setPreviewUrl(nextPreviewUrl);
    return () => URL.revokeObjectURL(nextPreviewUrl);
  }, [proofFile]);

  return (
    <div className={boxStyles.manualFlowStep}>
      <div className={boxStyles.manualDeliveryIdentity}>
        <span>BOX YANG DIANTAR</span>
        <h3>{box.name || box.code || trip.box_code}</h3>
        <p>{box.code || trip.box_code} · {safeText(trip.toLocation?.name || trip.to_location?.name, "Lokasi tujuan")}</p>
      </div>

      <div className={boxStyles.manualProofPicker}>
        {previewUrl ? <img src={previewUrl} alt="Preview bukti sampai" /> : <ImagePlus size={40} />}
        <strong>{previewUrl ? "Foto Bukti Dipilih" : "Ambil Foto"}</strong>
        <span>Gunakan kamera atau pilih foto bukti. Setelah dikirim, trip langsung selesai.</span>

        <div className={boxStyles.manualProofActions}>
          <label
            className={`${boxStyles.manualCameraAction} ${isSubmitting ? boxStyles.manualProofActionDisabled : ""}`}
          >
            <Camera size={17} />
            Buka Kamera
            <input
              type="file"
              accept="image/jpeg,image/jpg,image/png,image/webp"
              capture="environment"
              disabled={isSubmitting}
              onClick={(event) => {
                event.currentTarget.value = "";
              }}
              onChange={(event) => setProofFile(event.target.files?.[0] || null)}
            />
          </label>

          <label className={isSubmitting ? boxStyles.manualProofActionDisabled : ""}>
            <Images size={17} />
            Pilih dari Galeri
            <input
              type="file"
              accept="image/jpeg,image/jpg,image/png,image/webp"
              disabled={isSubmitting}
              onClick={(event) => {
                event.currentTarget.value = "";
              }}
              onChange={(event) => setProofFile(event.target.files?.[0] || null)}
            />
          </label>
        </div>
      </div>

      {proofFile && <div className={boxStyles.manualSelectedFile}>{proofFile.name}</div>}
      {errorMessage && <div className={boxStyles.manualFlowError}>{errorMessage}</div>}

      <div className={boxStyles.manualFlowFooter}>
        <button type="button" onClick={onBack} disabled={isSubmitting}>
          Kembali
        </button>
        <button
          type="button"
          className={boxStyles.manualFlowPrimaryButton}
          disabled={!proofFile || isSubmitting}
          onClick={() => onSubmit(proofFile)}
        >
          {isSubmitting ? <Loader2 size={16} className="spin" /> : <MapPin size={16} />}
          {isSubmitting ? "Memproses..." : "Tandai Selesai"}
        </button>
      </div>
    </div>
  );
}

function ManualPickupDeliveryModal({
  activeTab,
  onTabChange,
  locations,
  originLocationId,
  onOriginLocationChange,
  destinationId,
  onDestinationChange,
  pickupBoxes,
  pickupSelection,
  selectedShipmentIds,
  onSelectedShipmentIdsChange,
  deliveryTrips,
  deliveryTrip,
  isLoading,
  isSubmitting,
  errorMessage,
  onSelectPickupBox,
  onManualCodeSubmit,
  onBackFromPickupShipments,
  onSubmitPickup,
  onSelectDeliveryTrip,
  onBackFromDeliveryProof,
  onSubmitDelivery,
  onClose,
}) {
  const [pickupEntryMode, setPickupEntryMode] = useState("available");
  const [manualCode, setManualCode] = useState("");
  const pickupShipments = pickupSelection?.shipments || [];
  const allShipmentsSelected =
    pickupShipments.length > 0 && selectedShipmentIds.length === pickupShipments.length;

  function handleManualSubmit(event) {
    event.preventDefault();
    if (!manualCode.trim() || isLoading || isSubmitting) return;
    onManualCodeSubmit(manualCode);
  }

  return (
    <ModalShell maxWidth={840} scrollOutside>
      <div className={boxStyles.manualFlowModal}>
        <header className={boxStyles.manualFlowHeader}>
          <div>
            <h2>Manual Pickup dan Delivery</h2>
            <p>Pilih proses operasional yang akan dilakukan.</p>
          </div>
          <button type="button" onClick={onClose} disabled={isSubmitting} aria-label="Tutup modal">
            <X size={19} />
          </button>
        </header>

        <div className={boxStyles.manualFlowTabs}>
          <button
            type="button"
            className={activeTab === "pickup" ? boxStyles.manualFlowTabActive : ""}
            onClick={() => onTabChange("pickup")}
            disabled={isSubmitting}
          >
            Pickup
          </button>
          <button
            type="button"
            className={activeTab === "delivery" ? boxStyles.manualFlowTabActive : ""}
            onClick={() => onTabChange("delivery")}
            disabled={isSubmitting}
          >
            Delivery
          </button>
        </div>

        <div className={boxStyles.manualFlowBody}>
          {activeTab === "pickup" && !pickupSelection && (
            <div className={boxStyles.manualFlowStep}>
              <div className={boxStyles.manualPickupFilters}>
                <label className={boxStyles.manualDestinationField}>
                  <span className={boxStyles.manualFieldLabel}>
                    LOKASI PICKUP <em>OPSIONAL</em>
                  </span>
                  <select
                    value={originLocationId}
                    onChange={(event) => onOriginLocationChange(event.target.value)}
                    disabled={isLoading || isSubmitting}
                  >
                    <option value="">Semua lokasi</option>
                    {locations
                      .filter((location) => String(location.id) !== String(destinationId))
                      .map((location) => (
                        <option key={location.id} value={location.id}>
                          {getLocationLabel(location)}
                        </option>
                      ))}
                  </select>
                  <small>Filter lokasi box dibuat. Boleh dikosongkan.</small>
                </label>

                <label className={boxStyles.manualDestinationField}>
                  <span className={boxStyles.manualFieldLabel}>
                    TUJUAN TRIP <em className={boxStyles.manualRequiredBadge}>WAJIB</em>
                  </span>
                  <select
                    value={destinationId}
                    onChange={(event) => onDestinationChange(event.target.value)}
                    disabled={isLoading || isSubmitting}
                    required
                  >
                    <option value="">Pilih lokasi tujuan</option>
                    {locations
                      .filter((location) => String(location.id) !== String(originLocationId))
                      .map((location) => (
                        <option key={location.id} value={location.id}>
                          {getLocationLabel(location)}
                        </option>
                      ))}
                  </select>
                  <small>Menentukan tujuan perjalanan dan box tanpa tujuan.</small>
                </label>
              </div>

              {!destinationId ? (
                <div className={boxStyles.manualPickupPrerequisite}>
                  <span><MapPin size={21} /></span>
                  <div>
                    <strong>Pilih tujuan trip terlebih dahulu</strong>
                    <small>Daftar box yang sesuai akan muncul setelah tujuan dipilih.</small>
                  </div>
                </div>
              ) : (
                <>
                  <div className={boxStyles.manualPickupChooserHeader}>
                    <div>
                      <h3>{pickupEntryMode === "available" ? "Pilih Box Tersedia" : "Box yang Dipickup"}</h3>
                      <p>
                        {pickupEntryMode === "available"
                          ? `${pickupBoxes.length} box sesuai rute`
                          : "Masukkan kode box secara manual"}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setPickupEntryMode((current) => (current === "available" ? "manual" : "available"));
                        setManualCode("");
                      }}
                      disabled={isLoading || isSubmitting}
                    >
                      {pickupEntryMode === "available" ? "Masukkan Kode Manual" : "Pilih Box Tersedia"}
                    </button>
                  </div>

                  {pickupEntryMode === "available" ? (
                    <div className={`${boxStyles.manualBoxGrid} ${boxStyles.manualPickupBoxGrid}`}>
                      {isLoading && (
                        <div className={boxStyles.manualFlowState}>
                          <Loader2 size={22} className="spin" /> Memuat box tersedia...
                        </div>
                      )}
                      {!isLoading && pickupBoxes.map((box) => {
                        const boxDestination = getBoxDestination(box);

                        return (
                          <button
                            key={box.id}
                            type="button"
                            className={`${boxStyles.manualBoxOption} ${boxStyles.manualPickupBoxOption}`}
                            disabled={isSubmitting}
                            onClick={() => onSelectPickupBox(box)}
                          >
                            <span className={boxStyles.manualPickupBoxIcon}><Box size={23} /></span>
                            <span className={boxStyles.manualPickupBoxContent}>
                              <strong>{box.name || box.code}</strong>
                              <small>{box.code} · {getKnownBoxShipmentCount(box) ?? "?"} kiriman</small>
                              <span className={boxStyles.manualPickupBoxDestination}>
                                <MapPin size={15} />
                                <span>
                                  Tujuan box: <strong>{boxDestination
                                    ? getLocationLabel(boxDestination)
                                    : "Belum ada tujuan"}</strong>
                                </span>
                              </span>
                            </span>
                          </button>
                        );
                      })}
                      {!isLoading && pickupBoxes.length === 0 && (
                        <div className={boxStyles.manualFlowState}>
                          Belum ada box yang sesuai dengan tujuan dan filter lokasi ini.
                        </div>
                      )}
                    </div>
                  ) : (
                    <form className={boxStyles.manualCodeForm} onSubmit={handleManualSubmit}>
                      <label>
                        <span>INPUT KODE BOX</span>
                        <input
                          type="text"
                          value={manualCode}
                          onChange={(event) => setManualCode(event.target.value.toUpperCase())}
                          placeholder="Contoh: BOX-260824-STL-001"
                          disabled={isLoading || isSubmitting}
                        />
                      </label>
                      <small>Box sesuai filter: {pickupBoxes.length}</small>
                      <button
                        type="submit"
                        className={boxStyles.manualFlowPrimaryButton}
                        disabled={!manualCode.trim() || isLoading || isSubmitting}
                      >
                        {isLoading ? <Loader2 size={16} className="spin" /> : <PackageCheck size={16} />}
                        Pickup Sekarang
                      </button>
                    </form>
                  )}
                </>
              )}

              {errorMessage && <div className={boxStyles.manualFlowError}>{errorMessage}</div>}
            </div>
          )}

          {activeTab === "pickup" && pickupSelection && (
            <div className={boxStyles.manualFlowStep}>
              <div className={boxStyles.manualPickupSummary}>
                <div>
                  <span>BOX</span>
                  <strong>{pickupSelection.box.name || pickupSelection.box.code}</strong>
                  <small>{pickupSelection.box.code}</small>
                </div>
                <div>
                  <span>RUTE</span>
                  <strong>{pickupSelection.sourceName} → {pickupSelection.destinationName}</strong>
                  <small>{selectedShipmentIds.length} dari {pickupShipments.length} kiriman dipilih</small>
                </div>
              </div>

              <div className={boxStyles.manualShipmentToolbar}>
                <label>
                  <input
                    type="checkbox"
                    checked={allShipmentsSelected}
                    disabled={isSubmitting || pickupShipments.length === 0}
                    onChange={() => onSelectedShipmentIdsChange(
                      allShipmentsSelected ? [] : pickupShipments.map((shipment) => shipment.id),
                    )}
                  />
                  Pilih semua kiriman
                </label>
                <span>{selectedShipmentIds.length} / {pickupShipments.length}</span>
              </div>

              <div className={boxStyles.manualShipmentList}>
                {pickupShipments.map((shipment) => {
                  const checked = selectedShipmentIds.includes(shipment.id);
                  return (
                    <label key={shipment.id || shipment.code} className={checked ? boxStyles.manualShipmentSelected : ""}>
                      <input
                        type="checkbox"
                        checked={checked}
                        disabled={isSubmitting}
                        onChange={() => onSelectedShipmentIdsChange(
                          checked
                            ? selectedShipmentIds.filter((id) => id !== shipment.id)
                            : [...selectedShipmentIds, shipment.id],
                        )}
                      />
                      <div>
                        <strong>{shipment.code}</strong>
                        <span>{safeText(shipment.sender_name)} → {safeText(shipment.recipient_name)}</span>
                      </div>
                      <small>{String(shipment.status || "").replaceAll("_", " ")}</small>
                    </label>
                  );
                })}
              </div>

              {errorMessage && <div className={boxStyles.manualFlowError}>{errorMessage}</div>}

              <div className={boxStyles.manualFlowFooter}>
                <button type="button" onClick={onBackFromPickupShipments} disabled={isSubmitting}>
                  Kembali
                </button>
                <button
                  type="button"
                  className={boxStyles.manualFlowPrimaryButton}
                  disabled={selectedShipmentIds.length === 0 || isSubmitting}
                  onClick={onSubmitPickup}
                >
                  {isSubmitting ? <Loader2 size={16} className="spin" /> : <PackageCheck size={16} />}
                  {isSubmitting ? "Memproses..." : "Pickup Sekarang"}
                </button>
              </div>
            </div>
          )}

          {activeTab === "delivery" && !deliveryTrip && (
            <div className={boxStyles.manualFlowStep}>
              <div className={boxStyles.manualPickupChooserHeader}>
                <div>
                  <h3>Pilih Box</h3>
                  <p>Box yang sedang dibawa dan siap ditandai selesai.</p>
                </div>
              </div>
              <div className={boxStyles.manualBoxGrid}>
                {deliveryTrips.map((trip) => {
                  const box = trip.box || {};
                  return (
                    <button
                      key={trip.id}
                      type="button"
                      className={boxStyles.manualBoxOption}
                      onClick={() => onSelectDeliveryTrip(trip)}
                    >
                      <span><Truck size={28} /></span>
                      <strong>{box.name || box.code || trip.box_code}</strong>
                      <small>{box.code || trip.box_code} · {safeText(trip.toLocation?.name, "Lokasi tujuan")}</small>
                    </button>
                  );
                })}
                {deliveryTrips.length === 0 && (
                  <div className={boxStyles.manualFlowState}>Belum ada box yang sedang dibawa.</div>
                )}
              </div>
            </div>
          )}

          {activeTab === "delivery" && deliveryTrip && (
            <ManualDeliveryProofStep
              key={deliveryTrip.id}
              trip={deliveryTrip}
              isSubmitting={isSubmitting}
              errorMessage={errorMessage}
              onBack={onBackFromDeliveryProof}
              onSubmit={onSubmitDelivery}
            />
          )}
        </div>
      </div>
    </ModalShell>
  );
}

function AssignedBoxPickupModal({
  trip,
  shipments,
  locations,
  step,
  selectedDestinationId,
  onDestinationChange,
  selectedShipmentIds,
  setSelectedShipmentIds,
  isLoading,
  isFetching,
  errorMessage,
  onClose,
  onNext,
  onBack,
  onConfirm,
}) {
  if (!trip) return null;

  const sourceLocationId = trip.from_location_id || trip.fromLocation?.id;
  const availableLocations = locations.filter((location) => location.id !== sourceLocationId && location.is_active !== false);
  const destination = availableLocations.find((location) => location.id === selectedDestinationId);
  const allSelected = shipments.length > 0 && selectedShipmentIds.length === shipments.length;

  if (step === "destination") {
    return (
      <ModalShell maxWidth={520}>
        <div className="p-3 p-md-4">
          <div className="d-flex align-items-start justify-content-between gap-3 mb-3">
            <SectionTitle
              icon={MapPin}
              title="Pilih Tujuan Pickup"
              description={`Tentukan tujuan untuk ${safeText(trip.box?.code)}.`}
            />
            <button
              type="button"
              onClick={onClose}
              className="btn d-flex align-items-center justify-content-center flex-shrink-0"
              style={{ width: 34, height: 34, border: "1px solid #c3c6d6", borderRadius: 6 }}
              aria-label="Tutup modal pickup"
            >
              <X size={16} />
            </button>
          </div>

          <InfoRow label="LOKASI ASAL" value={getLocationLabel(trip.fromLocation)} />

          <label className="tracking-code d-block mt-3 mb-2" htmlFor="driver-pickup-destination">
            LOKASI TUJUAN
          </label>
          <select
            id="driver-pickup-destination"
            className="form-select body-font"
            value={selectedDestinationId}
            onChange={(event) => onDestinationChange(event.target.value)}
            disabled={isFetching}
            style={{ minHeight: 46, border: "1px solid #c3c6d6", borderRadius: 8, boxShadow: "none" }}
          >
            <option value="">Pilih lokasi tujuan</option>
            {availableLocations.map((location) => (
              <option key={location.id} value={location.id}>{getLocationLabel(location)}</option>
            ))}
          </select>

          {errorMessage && (
            <p className="body-font mb-0 mt-3" style={{ color: "#c8482a", fontSize: "0.8rem" }}>{errorMessage}</p>
          )}

          <div className="d-flex flex-column flex-md-row gap-2 mt-4">
            <button type="button" onClick={onClose} className="btn fw-semibold flex-fill" style={{ border: "1px solid #c3c6d6", minHeight: 44 }}>
              Batal
            </button>
            <button
              type="button"
              onClick={onNext}
              disabled={isFetching || !selectedDestinationId || shipments.length === 0 || Boolean(errorMessage)}
              className="btn fw-semibold flex-fill"
              style={{ backgroundColor: "var(--airmail-mid)", color: "#fff", minHeight: 44, opacity: isFetching || !selectedDestinationId || shipments.length === 0 || errorMessage ? .55 : 1 }}
            >
              {isFetching ? "Memuat..." : "Lanjut"}
            </button>
          </div>
        </div>
      </ModalShell>
    );
  }

  return (
    <ModalShell maxWidth={680}>
      <div className="p-3 p-md-4" style={{ maxHeight: "calc(100vh - 2rem)", overflowY: "auto" }}>
        <div className="d-flex align-items-start justify-content-between gap-3 mb-3">
          <div className="d-flex align-items-start gap-3">
            <div
              className="d-flex align-items-center justify-content-center flex-shrink-0"
              style={{
                width: 42,
                height: 42,
                borderRadius: 8,
                backgroundColor: "var(--airmail-pale)",
                color: "var(--airmail-ink)",
              }}
            >
              <PackageCheck size={20} />
            </div>

            <div>
              <h2 className="header-font fw-bold mb-1" style={{ color: "var(--airmail-ink)", fontSize: "1.05rem" }}>
                Periksa Shipment Pickup
              </h2>
              <p className="body-font mb-0" style={{ color: "var(--airmail-ink)", opacity: 0.62, fontSize: "0.82rem" }}>
                Centang shipment yang benar-benar dibawa sebelum pickup.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isLoading}
            className="btn d-flex align-items-center justify-content-center flex-shrink-0"
            style={{ width: 34, height: 34, border: "1px solid #c3c6d6", borderRadius: 6 }}
            aria-label="Tutup modal pickup"
          >
            <X size={16} />
          </button>
        </div>

        <div className="row g-2 mb-3">
          <div className="col-12 col-md-6">
            <InfoRow label="BOX" value={trip.box?.name || trip.box?.code} />
          </div>
          <div className="col-12 col-md-6">
            <InfoRow label="TUJUAN" value={getLocationLabel(destination)} />
          </div>
        </div>

        <div className="d-flex align-items-center justify-content-between gap-2 mb-2">
          <label className="d-inline-flex align-items-center gap-2 body-font mb-0" style={{ fontSize: ".82rem" }}>
            <input
              type="checkbox"
              checked={allSelected}
              onChange={() => setSelectedShipmentIds(allSelected ? [] : shipments.map((shipment) => shipment.id))}
              disabled={isLoading || shipments.length === 0}
            />
            Pilih semua shipment
          </label>
          <span className="status-stamp status-stamp--pending">{selectedShipmentIds.length} / {shipments.length}</span>
        </div>

        <div className="d-flex flex-column gap-2" style={{ maxHeight: "32vh", overflowY: "auto", paddingRight: 2 }}>
          {isFetching && (
            <div className="d-flex align-items-center justify-content-center gap-2 py-4">
              <Loader2 size={17} className="spin" />
              <span className="body-font" style={{ fontSize: "0.82rem" }}>Memuat shipment...</span>
            </div>
          )}

          {!isFetching && shipments.map((shipment) => {
            const isChecked = selectedShipmentIds.includes(shipment.id);
            return (
              <label
                key={shipment.id || shipment.code}
                className="d-flex align-items-start gap-3 p-3"
                style={{
                  border: `1px solid ${isChecked ? "var(--airmail-mid)" : "#c3c6d6"}`,
                  borderRadius: 8,
                  backgroundColor: isChecked ? "rgba(234, 241, 251, .45)" : "#fff",
                  cursor: isLoading ? "not-allowed" : "pointer",
                }}
              >
                <input
                  type="checkbox"
                  checked={isChecked}
                  disabled={isLoading}
                  onChange={() => setSelectedShipmentIds(
                    isChecked
                      ? selectedShipmentIds.filter((id) => id !== shipment.id)
                      : [...selectedShipmentIds, shipment.id],
                  )}
                  className="mt-1"
                />
                <div style={{ minWidth: 0 }}>
                  <div className="tracking-code mb-1">{safeText(shipment.code)}</div>
                  <div className="body-font text-truncate" style={{ fontSize: ".8rem" }}>
                    {safeText(shipment.sender_name)} → {safeText(shipment.recipient_name)}
                  </div>
                </div>
              </label>
            );
          })}

          {!isFetching && shipments.length === 0 && !errorMessage && (
            <div className="text-center py-4 body-font" style={{ color: "var(--airmail-ink)", opacity: 0.62, fontSize: "0.82rem" }}>
              Tidak ada shipment aktif di dalam box ini.
            </div>
          )}
        </div>

        {errorMessage && (
          <p className="body-font mb-0 mt-3" style={{ color: "#c8482a", fontSize: "0.8rem" }}>
            {errorMessage}
          </p>
        )}

        <div
          className="d-flex flex-column flex-md-row gap-2 mt-3 pt-2"
          style={{ position: "sticky", bottom: 0, zIndex: 2, backgroundColor: "#fff" }}
        >
          <button
            type="button"
            onClick={onBack}
            disabled={isLoading}
            className="btn fw-semibold flex-fill"
            style={{ border: "1px solid #c3c6d6", color: "var(--airmail-ink)", borderRadius: 6, minHeight: 44 }}
          >
            Kembali
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isLoading || isFetching || selectedShipmentIds.length === 0 || Boolean(errorMessage)}
            className="btn d-flex align-items-center justify-content-center gap-2 fw-semibold flex-fill"
            style={{
              backgroundColor: "var(--airmail-mid)",
              color: "var(--airmail-white)",
              borderRadius: 6,
              border: "none",
              minHeight: 44,
              opacity: isLoading || isFetching || selectedShipmentIds.length === 0 || errorMessage ? 0.55 : 1,
            }}
          >
            {isLoading ? <Loader2 size={16} className="spin" /> : <PackageCheck size={16} />}
            {isLoading ? "Memproses..." : "Pickup Sekarang"}
          </button>
        </div>
      </div>
    </ModalShell>
  );
}

function PickupCancellationModal({ trip, reason, onReasonChange, errorMessage, isLoading, onClose, onSubmit }) {
  if (!trip) return null;

  return (
    <ModalShell maxWidth={520}>
      <div className="p-3 p-md-4">
        <div className="d-flex align-items-start justify-content-between gap-3 mb-3">
          <div className="d-flex align-items-start gap-3">
            <div
              className="d-flex align-items-center justify-content-center flex-shrink-0"
              style={{
                width: 42,
                height: 42,
                borderRadius: 8,
                color: "#b43b3b",
                backgroundColor: "rgba(180, 59, 59, 0.1)",
              }}
            >
              <XCircle size={20} />
            </div>

            <div>
              <h2 className="header-font fw-bold mb-1" style={{ color: "var(--airmail-ink)", fontSize: "1.05rem" }}>
                Ajukan Pembatalan Pickup
              </h2>
              <p className="body-font mb-0" style={{ color: "var(--airmail-ink)", opacity: 0.62, fontSize: "0.82rem" }}>
                Permintaan akan dikirim ke PIC lokasi untuk ditinjau.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isLoading}
            className="btn d-flex align-items-center justify-content-center"
            style={{ width: 34, height: 34, border: "1px solid #c3c6d6" }}
            aria-label="Tutup pengajuan pembatalan"
          >
            <X size={16} />
          </button>
        </div>

        <div className="d-flex flex-column gap-2 mb-3">
          <InfoRow label="TRIP" value={trip.code} />
          <InfoRow label="BOX" value={trip.box?.code || trip.box_code} />
        </div>

        <label className="tracking-code d-block mb-2" htmlFor="pickup-cancellation-reason">
          ALASAN PEMBATALAN
        </label>
        <textarea
          id="pickup-cancellation-reason"
          value={reason}
          onChange={(event) => onReasonChange(event.target.value)}
          rows={4}
          maxLength={1000}
          disabled={isLoading}
          placeholder="Jelaskan alasan kamu tidak dapat melakukan pickup ini."
          className="form-control body-font"
          style={{ border: "1px solid #c3c6d6", borderRadius: 8, boxShadow: "none", fontSize: "0.84rem" }}
        />
        <div className="body-font mt-1 text-end" style={{ opacity: 0.55, fontSize: "0.72rem" }}>
          {reason.length}/1000
        </div>

        {errorMessage && (
          <p className="body-font mb-0 mt-2" style={{ color: "#c8482a", fontSize: "0.8rem" }}>
            {errorMessage}
          </p>
        )}

        <div className="d-flex flex-column flex-md-row gap-2 mt-4">
          <button
            type="button"
            onClick={onClose}
            disabled={isLoading}
            className="btn fw-semibold flex-fill"
            style={{ border: "1px solid #c3c6d6", minHeight: 44 }}
          >
            Kembali
          </button>
          <button
            type="button"
            onClick={onSubmit}
            disabled={isLoading || reason.trim().length < 5}
            className="btn fw-semibold flex-fill d-flex align-items-center justify-content-center gap-2"
            style={{
              color: "#fff",
              backgroundColor: "#b43b3b",
              border: 0,
              minHeight: 44,
              opacity: isLoading || reason.trim().length < 5 ? 0.55 : 1,
            }}
          >
            {isLoading ? <Loader2 size={15} className="spin" /> : <XCircle size={15} />}
            Kirim Pengajuan
          </button>
        </div>
      </div>
    </ModalShell>
  );
}

export default function DriverDashboardPage() {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);

  const [profile, setProfile] = useState(user || null);
  const [trips, setTrips] = useState([]);
  const [shipmentsByTrip, setShipmentsByTrip] = useState({});
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [searchValue, setSearchValue] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [busyTripId, setBusyTripId] = useState(null);
  const [pickupTarget, setPickupTarget] = useState(null);
  const [pickupStep, setPickupStep] = useState("destination");
  const [pickupLocations, setPickupLocations] = useState([]);
  const [selectedPickupDestinationId, setSelectedPickupDestinationId] = useState("");
  const [selectedPickupShipmentIds, setSelectedPickupShipmentIds] = useState([]);
  const [isPickupShipmentsLoading, setIsPickupShipmentsLoading] = useState(false);
  const [pickupModalError, setPickupModalError] = useState("");
  const [shipmentViewTarget, setShipmentViewTarget] = useState(null);
  const [isShipmentViewLoading, setIsShipmentViewLoading] = useState(false);
  const [cancellationTarget, setCancellationTarget] = useState(null);
  const [cancellationReason, setCancellationReason] = useState("");
  const [cancellationError, setCancellationError] = useState("");
  const [isCancellationSubmitting, setIsCancellationSubmitting] = useState(false);
  const [isManualFlowOpen, setIsManualFlowOpen] = useState(false);
  const [manualFlowTab, setManualFlowTab] = useState("pickup");
  const [manualLocations, setManualLocations] = useState([]);
  const [manualPickupPool, setManualPickupPool] = useState([]);
  const [manualOriginLocationId, setManualOriginLocationId] = useState("");
  const [manualDestinationId, setManualDestinationId] = useState("");
  const [manualPickupSelection, setManualPickupSelection] = useState(null);
  const [manualSelectedShipmentIds, setManualSelectedShipmentIds] = useState([]);
  const [manualDeliveryTrip, setManualDeliveryTrip] = useState(null);
  const [isManualFlowLoading, setIsManualFlowLoading] = useState(false);
  const [isManualFlowSubmitting, setIsManualFlowSubmitting] = useState(false);
  const [manualFlowError, setManualFlowError] = useState("");
  const [proofPreview, setProofPreview] = useState(null);
  const [proofLoadingTripId, setProofLoadingTripId] = useState(null);
  const [isPublicTrackingModalOpen, setIsPublicTrackingModalOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const manualPickupRequestIdRef = useRef(0);

  const showToast = useCallback((payload) => {
    setToast(payload);
    window.setTimeout(() => setToast(null), 3200);
  }, []);

  const fetchDashboard = useCallback(
    async ({ silent = false } = {}) => {
      if (!silent) setIsLoading(true);

      setErrorMessage("");

      try {
        const profileResponse = await axiosInstance.get("/users/me");
        const profileData = resolveData(profileResponse);
        const currentProfile = profileData?.user || profileData?.profile || profileData || user || null;
        setProfile(currentProfile);

        const tripResponse = await axiosInstance.get("/driver-trips", {
          params: {
            page: 1,
            limit: PAGE_LIMIT,
            ...(currentProfile?.id ? { driver_id: currentProfile.id } : {}),
          },
        });

        const rows = resolveRows(tripResponse);
        const sortedRows = rows.sort((a, b) => {
          const bTime = new Date(b.updated_at || b.created_at || 0).getTime();
          const aTime = new Date(a.updated_at || a.created_at || 0).getTime();
          return bTime - aTime;
        });

        setTrips(sortedRows);

        const activeRows = sortedRows.filter((trip) => ACTIVE_TRIP_STATUSES.includes(trip.status));

        const shipmentResults = await Promise.allSettled(
          activeRows.map((trip) => axiosInstance.get(`/driver-trips/${trip.id}/shipments`)),
        );

        const shipmentMap = {};

        shipmentResults.forEach((result, index) => {
          const trip = activeRows[index];
          shipmentMap[trip.id] = result.status === "fulfilled" ? resolveDriverTripShipments(result.value) : [];
        });

        setShipmentsByTrip(shipmentMap);
      } catch (error) {
        setErrorMessage(error?.response?.data?.message || error?.message || "Gagal memuat dashboard driver.");
      } finally {
        setIsLoading(false);
      }
    },
    [user],
  );

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchDashboard();
  }, [fetchDashboard]);

  const activeTrips = useMemo(() => {
    const priority = { departed: 1, arrived: 2, preparing: 3 };

    return trips
      .filter((trip) => ACTIVE_TRIP_STATUSES.includes(trip.status))
      .sort((a, b) => (priority[a.status] || 99) - (priority[b.status] || 99));
  }, [trips]);

  const assignedTrips = useMemo(
    () => activeTrips.filter((trip) => trip.status === "preparing"),
    [activeTrips],
  );

  const carryingTrips = useMemo(
    () =>
      activeTrips
        .filter((trip) => CARRYING_TRIP_STATUSES.includes(trip.status))
        .sort((a, b) => getTripDepartureTime(a) - getTripDepartureTime(b)),
    [activeTrips],
  );

  const completedTrips = useMemo(
    () => trips.filter((trip) => trip.status === "completed"),
    [trips],
  );

  const tripWithOrigin = trips.find(
    (trip) => trip?.fromLocation || trip?.from_location || trip?.from_location_name || trip?.box?.location,
  );
  const driverLocationName =
    getLocationName(profile?.defaultLocation) ||
    getLocationName(profile?.default_location) ||
    getLocationName(profile?.location) ||
    String(profile?.default_location_name || profile?.location_name || "").trim() ||
    getLocationName(user?.defaultLocation) ||
    getLocationName(user?.default_location) ||
    getLocationName(user?.location) ||
    String(user?.default_location_name || user?.location_name || "").trim() ||
    getLocationName(tripWithOrigin?.fromLocation) ||
    getLocationName(tripWithOrigin?.from_location) ||
    String(tripWithOrigin?.from_location_name || "").trim() ||
    getLocationName(tripWithOrigin?.box?.location) ||
    "Lokasi belum tersedia";

  const stats = useMemo(() => {
    const todayTrips = trips.filter((trip) => isToday(trip.created_at) || isToday(trip.departed_at));
    const carryingTrips = trips.filter((trip) => CARRYING_TRIP_STATUSES.includes(trip.status));
    const completedToday = trips.filter((trip) => trip.status === "completed" && isToday(trip.completed_at));

    return {
      tripsToday: todayTrips.length,
      carryingBoxes: carryingTrips.length,
      completedToday: completedToday.length,
    };
  }, [trips]);

  const filterTrips = useCallback(
    (items) =>
      items.filter(
        (trip) => doesTripMatchSearch(trip, searchValue) && isTripWithinDateRange(trip, dateFrom, dateTo),
      ),
    [dateFrom, dateTo, searchValue],
  );

  const filteredAssignedTrips = useMemo(() => filterTrips(assignedTrips), [assignedTrips, filterTrips]);
  const filteredCarryingTrips = useMemo(() => filterTrips(carryingTrips), [carryingTrips, filterTrips]);
  const filteredCompletedTrips = useMemo(() => filterTrips(completedTrips), [completedTrips, filterTrips]);
  const manualDeliveryTrips = useMemo(
    () => carryingTrips.filter((trip) => trip.status === "departed"),
    [carryingTrips],
  );
  const manualPickupBoxes = manualDestinationId ? manualPickupPool : [];
  const dateRangeLabel =
    dateFrom || dateTo ? `${formatRangeDate(dateFrom)} - ${formatRangeDate(dateTo)}` : "Semua tanggal";

  async function refreshAfterAction(message) {
    await fetchDashboard({ silent: true });
    if (message) showToast({ type: "success", title: message });
  }

  const fetchManualFlowData = useCallback(async () => {
    setIsManualFlowLoading(true);
    setManualFlowError("");

    try {
      const locationsResponse = await axiosInstance.get("/locations/search", { params: { q: "" } });
      const locations = resolveRows(locationsResponse)
        .filter((location) => location.is_active !== false)
        .sort((a, b) => getLocationLabel(a).localeCompare(getLocationLabel(b), "id"));

      setManualLocations(locations);
      setManualPickupPool([]);
    } catch (error) {
      setManualLocations([]);
      setManualPickupPool([]);
      setManualFlowError(error?.response?.data?.message || error?.message || "Daftar lokasi gagal dimuat.");
    } finally {
      setIsManualFlowLoading(false);
    }
  }, []);

  const fetchManualPickupOptions = useCallback(async ({ destinationId, originLocationId = "" }) => {
    const requestId = manualPickupRequestIdRef.current + 1;
    manualPickupRequestIdRef.current = requestId;

    if (!destinationId) {
      setManualPickupPool([]);
      setIsManualFlowLoading(false);
      return;
    }

    setIsManualFlowLoading(true);
    setManualFlowError("");

    try {
      const getPage = (page) =>
        axiosInstance.get("/boxes/manual-pickup-options", {
          params: {
            destination_location_id: destinationId,
            ...(originLocationId ? { origin_location_id: originLocationId } : {}),
            page,
            limit: PAGE_LIMIT,
          },
        });
      const firstResponse = await getPage(1);
      const firstData = resolveData(firstResponse);
      const totalPage = Math.max(1, Number(firstData?.pagination?.totalPage) || 1);
      const remainingResponses = totalPage > 1
        ? await Promise.all(
            Array.from({ length: totalPage - 1 }, (_, index) => getPage(index + 2)),
          )
        : [];
      const boxes = [firstResponse, ...remainingResponses].flatMap(resolveRows);

      if (requestId === manualPickupRequestIdRef.current) {
        setManualPickupPool(boxes);
      }
    } catch (error) {
      if (requestId === manualPickupRequestIdRef.current) {
        setManualPickupPool([]);
        setManualFlowError(
          error?.response?.data?.message || error?.message || "Box untuk pickup manual gagal dimuat.",
        );
      }
    } finally {
      if (requestId === manualPickupRequestIdRef.current) {
        setIsManualFlowLoading(false);
      }
    }
  }, []);

  function handleManualOriginChange(locationId) {
    setManualOriginLocationId(locationId);
    setManualPickupSelection(null);
    setManualSelectedShipmentIds([]);
    setManualFlowError("");

    if (locationId && String(locationId) === String(manualDestinationId)) {
      setManualDestinationId("");
      manualPickupRequestIdRef.current += 1;
      setManualPickupPool([]);
      return;
    }

    fetchManualPickupOptions({
      destinationId: manualDestinationId,
      originLocationId: locationId,
    });
  }

  function handleManualDestinationChange(locationId) {
    setManualDestinationId(locationId);
    setManualPickupSelection(null);
    setManualSelectedShipmentIds([]);
    setManualFlowError("");

    fetchManualPickupOptions({
      destinationId: locationId,
      originLocationId: manualOriginLocationId,
    });
  }

  function resetManualFlowSelections() {
    manualPickupRequestIdRef.current += 1;
    setManualOriginLocationId("");
    setManualDestinationId("");
    setManualPickupPool([]);
    setManualPickupSelection(null);
    setManualSelectedShipmentIds([]);
    setManualDeliveryTrip(null);
    setManualFlowError("");
  }

  function openManualFlow(tab = "pickup", selectedDeliveryTrip = null) {
    resetManualFlowSelections();
    setManualFlowTab(tab);
    setManualDeliveryTrip(selectedDeliveryTrip);
    setIsManualFlowOpen(true);
    fetchManualFlowData();
  }

  function closeManualFlow() {
    if (isManualFlowSubmitting) return;
    setIsManualFlowOpen(false);
    resetManualFlowSelections();
  }

  function handleManualFlowTabChange(tab) {
    if (isManualFlowSubmitting) return;
    setManualFlowTab(tab);
    setManualPickupSelection(null);
    setManualSelectedShipmentIds([]);
    setManualDeliveryTrip(null);
    setManualFlowError("");
  }

  async function handlePrepareManualPickup(box) {
    if (!box || !manualDestinationId || isManualFlowLoading) return;

    const fromLocationId = getBoxOriginLocationId(box);
    const destination = manualLocations.find(
      (location) => String(location.id) === String(manualDestinationId),
    );
    if (!fromLocationId) {
      setManualFlowError("Lokasi asal box tidak tersedia.");
      return;
    }
    if (String(fromLocationId) === String(manualDestinationId)) {
      setManualFlowError("Lokasi tujuan tidak boleh sama dengan lokasi asal box.");
      return;
    }

    setIsManualFlowLoading(true);
    setManualFlowError("");

    try {
      const shipmentResponse = await axiosInstance.get(`/boxes/${box.id}/shipments`, {
        params: { active_only: true },
      });
      const shipments = resolveBoxShipmentRows(shipmentResponse);
      if (!shipments.length) throw new Error("Box ini belum memiliki shipment aktif untuk dibawa.");

      setManualPickupSelection({
        box,
        shipments,
        fromLocationId,
        toLocationId: manualDestinationId,
        sourceName: getBoxOriginLocation(box)?.name || "Lokasi asal",
        destinationName: destination?.name || "Lokasi tujuan",
      });
      setManualSelectedShipmentIds(shipments.map((shipment) => shipment.id));
    } catch (error) {
      setManualFlowError(error?.response?.data?.message || error?.message || "Shipment box gagal dimuat.");
    } finally {
      setIsManualFlowLoading(false);
    }
  }

  function handleManualCodeSubmit(code) {
    const normalizedCode = normalizeBoxCode(code);
    const matchedBox = manualPickupBoxes.find((box) => normalizeBoxCode(box.code) === normalizedCode);

    if (!matchedBox) {
      setManualFlowError("Kode tidak cocok dengan box yang tersedia untuk pickup.");
      return;
    }

    handlePrepareManualPickup(matchedBox);
  }

  async function handleSubmitManualPickup() {
    if (!manualPickupSelection || !manualSelectedShipmentIds.length || isManualFlowSubmitting) return;

    const selectedShipments = manualPickupSelection.shipments.filter((shipment) =>
      manualSelectedShipmentIds.includes(shipment.id),
    );

    setIsManualFlowSubmitting(true);
    setManualFlowError("");

    try {
      const createResponse = await axiosInstance.post("/driver-trips", {
        driver_id: profile?.id || user?.id,
        box_id: manualPickupSelection.box.id,
        from_location_id: manualPickupSelection.fromLocationId,
        to_location_id: manualPickupSelection.toLocationId,
        notes: `Pickup manual box ${manualPickupSelection.box.code} menuju ${manualPickupSelection.destinationName}`,
        shipments: selectedShipments.map((shipment) => ({ shipment_id: shipment.id })),
      });
      const createData = resolveData(createResponse);
      const createdTrip = createData?.trip || createData?.driverTrip || createData;
      if (!createdTrip?.id) throw new Error("ID trip tidak ditemukan setelah pickup dibuat.");

      await axiosInstance.post(`/driver-trips/${createdTrip.id}/depart`, {
        notes: `Driver ${profile?.name || user?.name || ""} pickup manual box ${manualPickupSelection.box.code}`.trim(),
      });

      setIsManualFlowOpen(false);
      resetManualFlowSelections();
      await refreshAfterAction("Pickup manual berhasil. Box sudah diberangkatkan.");
    } catch (error) {
      setManualFlowError(error?.response?.data?.message || error?.message || "Pickup manual gagal diproses.");
    } finally {
      setIsManualFlowSubmitting(false);
    }
  }

  async function handleSubmitManualDelivery(proofFile) {
    if (!manualDeliveryTrip || !proofFile || isManualFlowSubmitting) return;

    setIsManualFlowSubmitting(true);
    setManualFlowError("");

    try {
      const uploadFieldName = `driver_arrival_proof_${manualDeliveryTrip.id}_${Date.now()}`;
      const formData = new FormData();
      formData.append(uploadFieldName, proofFile);
      const uploadResponse = await axiosInstance.post("/uploads", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      const uploadData = resolveData(uploadResponse) || {};
      const proofUrl = Object.values(uploadData)[0];

      await axiosInstance.post(`/driver-trips/${manualDeliveryTrip.id}/arrive`, {
        notes: proofUrl || "Bukti sampai diupload oleh driver.",
        complete_trip: true,
      });

      setIsManualFlowOpen(false);
      resetManualFlowSelections();
      await refreshAfterAction("Delivery selesai. Foto bukti berhasil disimpan.");
    } catch (error) {
      setManualFlowError(error?.response?.data?.message || error?.message || "Delivery gagal diproses.");
    } finally {
      setIsManualFlowSubmitting(false);
    }
  }

  async function handleOpenAssignedPickup(trip) {
    setPickupTarget(trip);
    setPickupStep("shipments");
    const destination = trip?.box?.destinationLocation || trip?.box?.destination_location || trip?.toLocation || trip?.to_location;
    const destinationId = trip?.box?.destination_location_id || trip?.to_location_id || destination?.id || "";
    setSelectedPickupDestinationId(destinationId);
    setPickupLocations(destination ? [destination] : []);
    setSelectedPickupShipmentIds([]);
    setPickupModalError("");
    setIsPickupShipmentsLoading(true);

    try {
      const shipmentResponse = await axiosInstance.get(`/driver-trips/${trip.id}/shipments`);
      const shipments = resolveDriverTripShipments(shipmentResponse);
      setShipmentsByTrip((current) => ({ ...current, [trip.id]: shipments }));
      setSelectedPickupShipmentIds(shipments.map((shipment) => shipment.id));

      if (!shipments.length) {
        setPickupModalError("Box ini belum memiliki shipment aktif untuk dipickup.");
      }
    } catch (error) {
      setPickupModalError(
        error?.response?.data?.message || error?.message || "Gagal mengambil daftar shipment box.",
      );
    } finally {
      setIsPickupShipmentsLoading(false);
    }
  }

  async function handlePickup(trip = pickupTarget) {
    if (!trip || !selectedPickupDestinationId || !selectedPickupShipmentIds.length) return;
    setBusyTripId(trip.id);

    try {
      await axiosInstance.post(`/driver-trips/${trip.id}/depart`, {
        shipments: selectedPickupShipmentIds.map((shipmentId) => ({ shipment_id: shipmentId })),
        notes: "Pickup box dikonfirmasi oleh driver dari dashboard.",
      });

      setPickupTarget(null);
      setPickupStep("destination");
      setSelectedPickupDestinationId("");
      setSelectedPickupShipmentIds([]);
      setPickupModalError("");
      await refreshAfterAction("Pickup box berhasil dikonfirmasi.");
    } catch (error) {
      setPickupModalError(error?.response?.data?.message || error?.message || "Gagal pickup box.");
    } finally {
      setBusyTripId(null);
    }
  }

  function handleOpenCancellation(trip) {
    if (!trip || trip.status !== "departed" || getPendingCancellationRequest(trip)) return;
    setCancellationTarget(trip);
    setCancellationReason("");
    setCancellationError("");
  }

  async function handleSubmitCancellation() {
    if (!cancellationTarget || cancellationReason.trim().length < 5) return;
    setIsCancellationSubmitting(true);
    setCancellationError("");

    try {
      await axiosInstance.post(`/driver-trips/${cancellationTarget.id}/cancellation-request`, {
        reason: cancellationReason.trim(),
      });

      setCancellationTarget(null);
      setCancellationReason("");
      await refreshAfterAction("Pengajuan pembatalan pickup berhasil dikirim ke PIC.");
    } catch (error) {
      setCancellationError(
        error?.response?.data?.message || error?.message || "Gagal mengirim pengajuan pembatalan pickup.",
      );
    } finally {
      setIsCancellationSubmitting(false);
    }
  }

  async function handleViewAssignedShipments(trip) {
    setShipmentViewTarget(trip);
    setIsShipmentViewLoading(true);

    try {
      const response = await axiosInstance.get(`/driver-trips/${trip.id}/shipments`);
      const shipments = resolveDriverTripShipments(response);
      setShipmentsByTrip((current) => ({ ...current, [trip.id]: shipments }));
    } catch (error) {
      showToast({
        type: "error",
        title: "Gagal mengambil shipment",
        message: error?.response?.data?.message || error?.message,
      });
    } finally {
      setIsShipmentViewLoading(false);
    }
  }

  function handleViewBox(trip) {
    if (!trip?.box?.id && !trip?.box_id) return;
    navigate(`/driver/box/${trip.box?.id || trip.box_id}?tripId=${trip.id}`);
  }

  async function handleViewArrivalProof(trip) {
    if (!trip?.id || proofLoadingTripId) return;

    setProofLoadingTripId(trip.id);
    try {
      const response = await axiosInstance.get(`/driver-trips/${trip.id}/arrival-proof`);
      const proof = response?.data?.data ?? response?.data ?? null;
      const proofUrl = resolveAssetUrl(proof?.file_url);

      if (!proofUrl) {
        showToast({
          type: "error",
          title: "Bukti foto belum tersedia",
          message: "Trip ini belum memiliki bukti foto sampai.",
        });
        return;
      }

      setProofPreview({
        src: proofUrl,
        alt: `Bukti foto ${trip.box?.code || trip.code || "trip"}`,
      });
    } catch (error) {
      showToast({
        type: "error",
        title: "Gagal mengambil bukti foto",
        message: error?.response?.data?.message || error?.message || "Silakan coba lagi.",
      });
    } finally {
      setProofLoadingTripId(null);
    }
  }

  async function handleCompleteArrivedTrip(trip) {
    if (!trip?.id || busyTripId) return;

    setBusyTripId(trip.id);
    try {
      await axiosInstance.post(`/driver-trips/${trip.id}/complete`, {
        notes: "Trip diselesaikan tanpa scan ulang setelah bukti sampai dikirim.",
      });
      await refreshAfterAction("Trip berhasil diselesaikan tanpa scan ulang.");
    } catch (error) {
      showToast({
        type: "error",
        title: "Trip gagal diselesaikan",
        message: error?.response?.data?.message || error?.message || "Silakan coba lagi.",
      });
    } finally {
      setBusyTripId(null);
    }
  }

  function renderAssignedTripCard(trip) {
    const shipments = shipmentsByTrip[trip.id] || [];

    return (
      <BoxCard
        key={trip.id}
        box={normalizeDriverBox(trip, shipments)}
        onClick={() => handleViewBox(trip)}
        showDriverPickupActions
        onPickup={() => handleOpenAssignedPickup(trip)}
        onViewShipments={() => handleViewAssignedShipments(trip)}
        isPickupLoading={busyTripId === trip.id}
      />
    );
  }

  function renderCarryingTripCard(trip) {
    const shipments = shipmentsByTrip[trip.id] || [];
    const delayInfo = getArriveDelayInfo(trip);
    const pendingCancellation = getPendingCancellationRequest(trip);
    const isBusy = busyTripId === trip.id;
    const isDeparted = trip.status === "departed";
    const primaryAction = isDeparted
      ? {
          label: pendingCancellation ? "Menunggu Persetujuan PIC" : delayInfo.label,
          loadingLabel: "Memproses...",
          icon: isBusy ? Loader2 : MapPin,
          disabled: !delayInfo.isReady || Boolean(pendingCancellation),
          loading: isBusy,
          onClick: () => openManualFlow("delivery", trip),
        }
      : {
          label: "Selesaikan Trip",
          icon: CheckCircle2,
          loadingLabel: "Memproses...",
          loading: isBusy,
          disabled: isBusy,
          onClick: () => handleCompleteArrivedTrip(trip),
        };
    const additionalActions = isDeparted
      ? [
          {
            key: "cancel-pickup",
            label: pendingCancellation ? "Menunggu PIC" : "Ajukan Pembatalan",
            icon: XCircle,
            danger: true,
            disabled: Boolean(pendingCancellation),
            onClick: () => handleOpenCancellation(trip),
          },
        ]
      : [];

    return (
      <BoxCard
        key={trip.id}
        box={normalizeDriverBox(trip, shipments)}
        onClick={() => handleViewBox(trip)}
        showViewShipmentAction
        onViewShipments={() => handleViewAssignedShipments(trip)}
        primaryAction={primaryAction}
        additionalActions={additionalActions}
      />
    );
  }

  function renderCompletedTripCard(trip) {
    const shipments = shipmentsByTrip[trip.id] || [];
    const isProofLoading = proofLoadingTripId === trip.id;

    return (
      <BoxCard
        key={trip.id}
        box={normalizeDriverBox(trip, shipments)}
        onClick={() => handleViewBox(trip)}
        showViewShipmentAction
        onViewShipments={() => handleViewAssignedShipments(trip)}
        stackQuickActions
        additionalActions={[
          {
            key: "view-proof",
            label: "Lihat Bukti Foto",
            loadingLabel: "Memuat Foto...",
            icon: isProofLoading ? Loader2 : Images,
            loading: isProofLoading,
            disabled: Boolean(proofLoadingTripId),
            onClick: () => handleViewArrivalProof(trip),
          },
        ]}
      />
    );
  }

  return (
    <MainLayout navItems={NAV_ITEMS_DRIVER} greeting={<Greeting />}>
      <div className={`${boxStyles.page} min-vh-100 min-vh-md-auto pb-5 pb-md-0`}>
        <div className="airmail-stripe airmail-stripe--top d-md-none" style={{ height: "10px" }} />

        <div className="pt-4 pb-2 d-none">
          <Greeting />
        </div>

        <main>
          <header className={`${boxStyles.pageHeader} ${boxStyles.trackingPageHeader}`}>
            <div>
              <h1>Dashboard</h1>
              <div className={`${boxStyles.pageLocation} ${boxStyles.driverPageLocation}`}>
                <MapPin size={14} />
                <span>{driverLocationName}</span>
              </div>
            </div>

            <PublicTrackingButton
              onClick={() => setIsPublicTrackingModalOpen(true)}
            />
          </header>

          <div className={boxStyles.driverDashboardContent}>
            {isLoading && <LoadingState />}

            {!isLoading && errorMessage && <ErrorState message={errorMessage} onRetry={() => fetchDashboard()} />}

            {!isLoading && !errorMessage && (
              <div className={boxStyles.panelStack}>
              <div className={`${boxStyles.statsGridThree} ${boxStyles.driverStatsGrid}`}>
                <DriverStatCard icon={Route} label="Trip Hari Ini" value={stats.tripsToday} />
                <DriverStatCard
                  icon={Truck}
                  label="Dalam Perjalanan"
                  value={stats.carryingBoxes}
                  tone="pale"
                />
                <DriverStatCard
                  icon={CheckCircle2}
                  label="Trip Selesai"
                  value={stats.completedToday}
                  tone="warm"
                />
              </div>

              {carryingTrips.length > 0 && (
                <div className={boxStyles.driverActiveTripStack}>
                  {carryingTrips.map((trip) => (
                    <ActiveDriverTripCard
                      key={trip.id}
                      trip={trip}
                      shipments={shipmentsByTrip[trip.id] || []}
                      isBusy={busyTripId === trip.id}
                      onViewShipments={handleViewAssignedShipments}
                      onArrive={(selectedTrip) => openManualFlow("delivery", selectedTrip)}
                      onConfirmDelivery={handleCompleteArrivedTrip}
                    />
                  ))}
                </div>
              )}

              <div className={boxStyles.locationToolbar}>
                <div className={boxStyles.locationFilterGroup}>
                  <label className={boxStyles.locationSearch}>
                    <Search size={16} />
                    <input
                      type="search"
                      value={searchValue}
                      onChange={(event) => setSearchValue(event.target.value)}
                      placeholder="Cari kode atau nama box..."
                      aria-label="Cari box driver"
                    />
                  </label>

                  <details className={boxStyles.dateRangeFilter}>
                    <summary>
                      <CalendarRange size={16} />
                      <span>{dateRangeLabel}</span>
                      <ChevronDown size={15} />
                    </summary>
                    <div className={boxStyles.dateRangePopover}>
                      <div className={boxStyles.dateRangeInputs}>
                        <label>
                          <span>Dari tanggal</span>
                          <input
                            type="date"
                            value={dateFrom}
                            max={dateTo || undefined}
                            onChange={(event) => setDateFrom(event.target.value)}
                          />
                        </label>
                        <label>
                          <span>Sampai tanggal</span>
                          <input
                            type="date"
                            value={dateTo}
                            min={dateFrom || undefined}
                            onChange={(event) => setDateTo(event.target.value)}
                          />
                        </label>
                      </div>
                      <div className={boxStyles.dateRangeQuickActions}>
                        <button
                          type="button"
                          onClick={() => {
                            setDateFrom("");
                            setDateTo("");
                          }}
                        >
                          Semua tanggal
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const today = getTodayKey();
                            setDateFrom(today);
                            setDateTo(today);
                          }}
                        >
                          Hari ini
                        </button>
                      </div>
                    </div>
                  </details>
                </div>

                <div className={boxStyles.locationToolbarActions}>
                  <button
                    type="button"
                    className={boxStyles.createBoxButton}
                    onClick={() => openManualFlow("pickup")}
                  >
                    <QrCode size={16} />
                    Pickup Manual
                  </button>
                </div>
              </div>

              <DriverBoxSection
                title="Box Ditugaskan"
                description="Box dari PIC yang siap kamu pickup."
                icon={PackageCheck}
                trips={filteredAssignedTrips}
                renderCard={renderAssignedTripCard}
              />

              <DriverBoxSection
                title="Box Dibawa"
                description="Box yang sedang dalam perjalanan atau sudah sampai tujuan."
                icon={Truck}
                trips={filteredCarryingTrips}
                renderCard={renderCarryingTripCard}
              />

              <DriverBoxSection
                title="Box Selesai"
                description="Box dengan trip yang sudah selesai diproses."
                icon={CheckCircle2}
                trips={filteredCompletedTrips}
                renderCard={renderCompletedTripCard}
              />
              </div>
            )}
          </div>
        </main>

        {isManualFlowOpen && (
          <ManualPickupDeliveryModal
            activeTab={manualFlowTab}
            onTabChange={handleManualFlowTabChange}
            locations={manualLocations}
            originLocationId={manualOriginLocationId}
            onOriginLocationChange={handleManualOriginChange}
            destinationId={manualDestinationId}
            onDestinationChange={handleManualDestinationChange}
            pickupBoxes={manualPickupBoxes}
            pickupSelection={manualPickupSelection}
            selectedShipmentIds={manualSelectedShipmentIds}
            onSelectedShipmentIdsChange={setManualSelectedShipmentIds}
            deliveryTrips={manualDeliveryTrips}
            deliveryTrip={manualDeliveryTrip}
            isLoading={isManualFlowLoading}
            isSubmitting={isManualFlowSubmitting}
            errorMessage={manualFlowError}
            onSelectPickupBox={handlePrepareManualPickup}
            onManualCodeSubmit={handleManualCodeSubmit}
            onBackFromPickupShipments={() => {
              setManualPickupSelection(null);
              setManualSelectedShipmentIds([]);
              setManualFlowError("");
            }}
            onSubmitPickup={handleSubmitManualPickup}
            onSelectDeliveryTrip={(trip) => {
              setManualDeliveryTrip(trip);
              setManualFlowError("");
            }}
            onBackFromDeliveryProof={() => {
              setManualDeliveryTrip(null);
              setManualFlowError("");
            }}
            onSubmitDelivery={handleSubmitManualDelivery}
            onClose={closeManualFlow}
          />
        )}

        <AssignedBoxPickupModal
          trip={pickupTarget}
          shipments={pickupTarget ? shipmentsByTrip[pickupTarget.id] || [] : []}
          locations={pickupLocations}
          step={pickupStep}
          selectedDestinationId={selectedPickupDestinationId}
          onDestinationChange={setSelectedPickupDestinationId}
          selectedShipmentIds={selectedPickupShipmentIds}
          setSelectedShipmentIds={setSelectedPickupShipmentIds}
          isLoading={Boolean(pickupTarget && busyTripId === pickupTarget.id)}
          isFetching={isPickupShipmentsLoading}
          errorMessage={pickupModalError}
          onClose={() => {
            if (!busyTripId) {
              setPickupTarget(null);
              setPickupStep("destination");
              setSelectedPickupDestinationId("");
              setSelectedPickupShipmentIds([]);
              setPickupModalError("");
            }
          }}
          onNext={() => setPickupStep("shipments")}
          onBack={() => {
            setPickupTarget(null);
            setSelectedPickupDestinationId("");
            setSelectedPickupShipmentIds([]);
            setPickupModalError("");
          }}
          onConfirm={() => handlePickup(pickupTarget)}
        />

        {shipmentViewTarget && (
          <BoxShipmentListModal
            box={normalizeDriverBox(shipmentViewTarget, shipmentsByTrip[shipmentViewTarget.id] || [])}
            isLoading={isShipmentViewLoading}
            onClose={() => setShipmentViewTarget(null)}
            onViewDetail={() => {
              const target = shipmentViewTarget;
              setShipmentViewTarget(null);
              handleViewBox(target);
            }}
          />
        )}

        <PickupCancellationModal
          trip={cancellationTarget}
          reason={cancellationReason}
          onReasonChange={setCancellationReason}
          errorMessage={cancellationError}
          isLoading={isCancellationSubmitting}
          onClose={() => {
            if (!isCancellationSubmitting) {
              setCancellationTarget(null);
              setCancellationReason("");
              setCancellationError("");
            }
          }}
          onSubmit={handleSubmitCancellation}
        />

        {isPublicTrackingModalOpen && (
          <PublicTrackingSearchModal
            onClose={() => setIsPublicTrackingModalOpen(false)}
          />
        )}

        <Toast toast={toast} onClose={() => setToast(null)} />

        {proofPreview && (
          <ProofImageModal
            src={proofPreview.src}
            alt={proofPreview.alt}
            onClose={() => setProofPreview(null)}
          />
        )}
      </div>
    </MainLayout>
  );
}
