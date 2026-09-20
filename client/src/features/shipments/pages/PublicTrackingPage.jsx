import { useState } from "react";
import {
  AlertCircle,
  Box,
  CheckCircle2,
  ChevronDown,
  Clock3,
  Image as ImageIcon,
  Loader2,
  LockKeyhole,
  MapPin,
  PackageCheck,
  PackageOpen,
  PackageSearch,
  RefreshCcw,
  Route,
  ScanLine,
  Search,
  Truck,
  UserRound,
  X,
} from "lucide-react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";

import { ProofImageModal } from "@/components/ProofImagePreview";
import ModalShell from "@/components/shared/ModalShell";
import { usePublicTrackingQuery } from "@/features/shipments/hooks/useShipmentQueries";
import { getApiErrorMessage } from "@/utils/apiErrorMessage";
import { resolveAssetUrl } from "@/utils/assetHelpers";

import styles from "./PublicTrackingPage.module.css";

const SHIPMENT_STATUS_META = {
  pending: { label: "Menunggu diproses", tone: "pending" },
  at_origin: { label: "Di lokasi asal", tone: "pending" },
  boxed: { label: "Dalam box", tone: "locked" },
  ready_for_pickup: { label: "Siap dijemput", tone: "locked" },
  picked_up: { label: "Sudah dijemput", tone: "picked_up" },
  in_transit: { label: "Dalam perjalanan", tone: "in_transit" },
  at_location: { label: "Tiba di lokasi", tone: "arrived" },
  delivered: { label: "Sudah diserahkan", tone: "completed" },
  confirmed: { label: "Dikonfirmasi", tone: "completed" },
  completed: { label: "Selesai", tone: "completed" },
  return_requested: { label: "Pengembalian diajukan", tone: "cancelled" },
  returning: { label: "Dalam pengembalian", tone: "in_transit" },
  cancelled: { label: "Dibatalkan", tone: "cancelled" },
};

const BOX_STATUS_META = {
  open: { label: "Terbuka", timestampLabel: "Dibuat", tone: "open" },
  locked: { label: "Dikunci", timestampLabel: "Dikunci", tone: "locked" },
  picked_up: { label: "Sedang dibawa", timestampLabel: "Dijemput", tone: "picked_up" },
  completed: { label: "Selesai", timestampLabel: "Diselesaikan", tone: "completed" },
  cancelled: { label: "Dibatalkan", timestampLabel: "Dibatalkan", tone: "cancelled" },
};

const TRIP_STATUS_META = {
  preparing: { label: "Persiapan", tone: "preparing" },
  departed: { label: "Dalam perjalanan", tone: "in_transit" },
  arrived: { label: "Tiba di tujuan", tone: "arrived" },
  completed: { label: "Selesai", tone: "completed" },
  cancelled: { label: "Dibatalkan", tone: "cancelled" },
};

const EVENT_META = {
  created: { title: "Shipment dibuat", icon: PackageOpen },
  scanned_by_origin_pic: { title: "Dipindai PIC asal", icon: ScanLine },
  added_to_box: { title: "Dimasukkan ke box", icon: Box },
  re_added_to_box: { title: "Dimasukkan kembali ke box", icon: Box },
  box_locked: { title: "Box dikunci", icon: LockKeyhole },
  pickup_scanned_by_driver: { title: "Dijemput driver", icon: Truck },
  driver_destination_set: { title: "Tujuan trip ditetapkan", icon: Route },
  departed: { title: "Mulai diberangkatkan", icon: Truck },
  arrived_at_location: { title: "Tiba di lokasi", icon: MapPin },
  scanned_by_pic_at_location: { title: "Dipindai PIC lokasi", icon: ScanLine },
  sorted_at_location: { title: "Disortir di lokasi", icon: PackageCheck },
  forwarded_to_next_box: { title: "Diteruskan ke box berikutnya", icon: Box },
  arrived_at_destination: { title: "Tiba di tujuan", icon: MapPin },
  handed_to_recipient: { title: "Diserahkan ke penerima", icon: UserRound },
  confirmed_by_recipient: { title: "Dikonfirmasi penerima", icon: CheckCircle2 },
  return_requested: { title: "Pengembalian diajukan", icon: Route },
  return_shipment_created: { title: "Shipment pengembalian dibuat", icon: PackageOpen },
  complaint_created: { title: "Komplain dibuat", icon: AlertCircle },
  status_changed: { title: "Status diperbarui", icon: RefreshCcw },
  cancelled: { title: "Shipment dibatalkan", icon: X },
};

const EMPTY_ARRAY = [];

function formatDateTime(value) {
  if (!value) return "-";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";

  return `${new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Jakarta",
  }).format(date)} WIB`;
}

function getStatusMeta(collection, status, fallback = "Status diperbarui") {
  return collection[status] || { label: fallback, tone: "pending" };
}

function formatRoute(from, to) {
  const fromLabel = from?.code || from?.name || "-";
  const toLabel = to?.code || to?.name || "-";
  return `${fromLabel} → ${toLabel}`;
}

function formatTimelineLocation(event) {
  if (event.from && event.to) return formatRoute(event.from, event.to);

  const currentLocation = event.location || event.to || event.from;
  if (!currentLocation) return "Lokasi belum tersedia";
  if (currentLocation.name && currentLocation.code) {
    return `${currentLocation.name} (${currentLocation.code})`;
  }

  return currentLocation.name || currentLocation.code || "Lokasi belum tersedia";
}

function ShipmentMeta({ icon: Icon, label, value, code }) {
  return (
    <div className={styles.shipmentMeta}>
      <span className={styles.shipmentMetaIcon}><Icon size={16} /></span>
      <span>
        <small>{label}</small>
        <strong title={value}>{value || "-"}</strong>
        {code && <em>{code}</em>}
      </span>
    </div>
  );
}

function HistoryStatus({ statusKey, children }) {
  return (
    <span className={`${styles.historyStatus} ${styles[`historyStatus_${statusKey}`] || ""}`}>
      {children}
    </span>
  );
}

function EmptyState({ children }) {
  return <div className={styles.emptyState}>{children}</div>;
}

export default function PublicTrackingPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const shipmentCode = searchParams.get("code")?.trim().toUpperCase() || "";
  const [trackingCode, setTrackingCode] = useState(shipmentCode);
  const [selectedProof, setSelectedProof] = useState(null);
  const trackingQuery = usePublicTrackingQuery(shipmentCode);
  const tracking = trackingQuery.data;
  const shipment = tracking?.shipment;
  const items = tracking?.items || EMPTY_ARRAY;
  const deliveryProofs = tracking?.delivery_proofs || EMPTY_ARRAY;
  const boxes = tracking?.box_history || EMPTY_ARRAY;
  const trips = tracking?.driver_trips || EMPTY_ARRAY;
  const timeline = tracking?.timeline || EMPTY_ARRAY;
  const shipmentStatus = getStatusMeta(SHIPMENT_STATUS_META, shipment?.status);
  const latestProof = deliveryProofs[0] || null;
  const latestProofUrl = resolveAssetUrl(latestProof?.file_url);
  const isNotFound = trackingQuery.error?.response?.status === 404;

  function closeTracking() {
    navigate(location.state?.trackingReturnTo || "/login", { replace: true });
  }

  function handleSearch(event) {
    event.preventDefault();
    const cleanCode = trackingCode.trim().toUpperCase();
    if (!cleanCode) return;

    if (cleanCode === shipmentCode) {
      trackingQuery.refetch();
      return;
    }

    setSearchParams(
      { code: cleanCode },
      { replace: true, state: location.state },
    );
  }

  return (
    <main className={styles.blankPage}>
      <ModalShell maxWidth={960} maxHeight="94vh" onClose={closeTracking}>
        <div className={styles.modal}>
          <header className={styles.modalHeader}>
            <div className={styles.modalTitle}>
              <span><PackageSearch size={21} /></span>
              <div>
                <p>PELACAKAN PUBLIK</p>
                <h1>Tracking Pengiriman</h1>
              </div>
            </div>
            <button type="button" onClick={closeTracking} aria-label="Tutup tracking">
              <X size={19} />
            </button>
          </header>

          <div className={styles.modalBody}>
            <form className={styles.searchForm} onSubmit={handleSearch}>
              <label htmlFor="public-tracking-code">
                <Search size={18} />
                <input
                  id="public-tracking-code"
                  value={trackingCode}
                  onChange={(event) => setTrackingCode(event.target.value.toUpperCase())}
                  placeholder="Masukkan kode pengiriman"
                  autoComplete="off"
                  maxLength={80}
                  required
                />
              </label>
              <button type="submit" disabled={trackingQuery.isFetching}>
                {trackingQuery.isFetching ? <Loader2 className="spin" size={16} /> : <Search size={16} />}
                <span>Lacak Pengiriman</span>
              </button>
            </form>

            {!shipmentCode && (
              <div className={styles.queryState}>
                <PackageSearch size={30} />
                <strong>Masukkan kode pengiriman</strong>
                <p>Status dan perjalanan shipment akan ditampilkan di sini.</p>
              </div>
            )}

            {shipmentCode && trackingQuery.isPending && (
              <div className={styles.queryState}>
                <Loader2 className="spin" size={30} />
                <strong>Mencari pengiriman...</strong>
                <p>Mohon tunggu, data tracking sedang dimuat.</p>
              </div>
            )}

            {shipmentCode && trackingQuery.isError && (
              <div className={`${styles.queryState} ${styles.queryStateError}`} role="alert">
                <AlertCircle size={30} />
                <strong>{isNotFound ? "Pengiriman tidak ditemukan" : "Tracking gagal dimuat"}</strong>
                <p>{getApiErrorMessage(trackingQuery.error, "Data tracking gagal dimuat.")}</p>
                <button type="button" onClick={() => trackingQuery.refetch()}>
                  <RefreshCcw size={15} /> Coba lagi
                </button>
              </div>
            )}

            {shipment && (
              <>
                <section className={styles.shipmentHero}>
                  <div className={styles.shipmentHeroTop}>
                    <div>
                      <span className={styles.shipmentCode}>{shipment.code}</span>
                      <h2>{shipment.shipment_name || shipment.category || "Pengiriman"}</h2>
                      <p>Terakhir diperbarui {formatDateTime(shipment.updated_at)}</p>
                    </div>
                    <span className={styles.currentStatus}>
                      <Truck size={14} /> {shipmentStatus.label}
                    </span>
                  </div>

                  <div className={styles.shipmentMetaGrid}>
                    <ShipmentMeta icon={UserRound} label="PENERIMA" value={shipment.recipient_name} />
                    <ShipmentMeta
                      icon={MapPin}
                      label="ASAL PENGIRIMAN"
                      value={shipment.origin?.name}
                      code={shipment.origin?.code}
                    />
                    <ShipmentMeta
                      icon={Route}
                      label="TUJUAN PENGIRIMAN"
                      value={shipment.destination?.name}
                      code={shipment.destination?.code}
                    />
                  </div>
                </section>

                <div className={styles.supportGrid}>
                  <section className={styles.supportCard}>
                    <div className={styles.sectionHeading}>
                      <span><ImageIcon size={17} /></span>
                      <div>
                        <h3>Bukti delivery</h3>
                        <p>{latestProof ? "Bukti terakhir yang diunggah" : "Belum ada bukti pengiriman"}</p>
                      </div>
                    </div>
                    {latestProof ? (
                      <button
                        type="button"
                        className={`${styles.proofPreview} ${styles.proofPreviewAvailable}`}
                        onClick={() => setSelectedProof(latestProofUrl)}
                      >
                        <img src={latestProofUrl} alt="Bukti pengiriman terbaru" />
                        <span><ImageIcon size={27} /></span>
                        <strong>Lihat bukti pengiriman</strong>
                        <small>{formatDateTime(latestProof.uploaded_at)}</small>
                      </button>
                    ) : (
                      <div className={styles.proofPreview}>
                        <span><ImageIcon size={27} /></span>
                        <strong>Belum ada bukti pengiriman</strong>
                      </div>
                    )}
                  </section>

                  <section className={styles.supportCard}>
                    <div className={styles.sectionHeading}>
                      <span><PackageOpen size={17} /></span>
                      <div>
                        <h3>Daftar item</h3>
                        <p>{items.length} jenis item dalam pengiriman</p>
                      </div>
                    </div>
                    {items.length > 0 ? (
                      <div className={styles.itemList}>
                        {items.map((item, index) => (
                          <div key={`${item.name}-${index}`}>
                            <span>{String(index + 1).padStart(2, "0")}</span>
                            <strong>{item.name}</strong>
                            <small>{item.quantity} item</small>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <EmptyState>Belum ada item pada shipment ini.</EmptyState>
                    )}
                  </section>
                </div>

                <details className={styles.detailAccordion} open>
                  <summary>
                    <span>
                      <Box size={18} />
                      <span>
                        <strong>Detail shipment</strong>
                        <small>Riwayat box dan perjalanan driver</small>
                      </span>
                    </span>
                    <ChevronDown className={styles.accordionChevron} size={19} />
                  </summary>

                  <div className={styles.accordionContent}>
                    <section>
                      <div className={styles.subsectionHeading}>
                        <h4>Riwayat box</h4>
                        <span>{boxes.length} box</span>
                      </div>
                      {boxes.length > 0 ? (
                        <div className={styles.historyGrid}>
                          {boxes.map((box, index) => {
                            const status = getStatusMeta(BOX_STATUS_META, box.status);

                            return (
                              <article key={`${box.code}-${box.added_at || index}`} className={styles.historyCard}>
                                <div>
                                  <span className={styles.historyIcon}><Box size={18} /></span>
                                  <HistoryStatus statusKey={status.tone}>{status.label}</HistoryStatus>
                                </div>
                                <strong title={box.name || box.code}>{box.name || box.code}</strong>
                                <small>{box.code}</small>
                                <footer>
                                  <Clock3 size={13} />
                                  <span>{status.timestampLabel} {formatDateTime(box.status_at)}</span>
                                </footer>
                              </article>
                            );
                          })}
                        </div>
                      ) : (
                        <EmptyState>Shipment belum pernah dimasukkan ke box.</EmptyState>
                      )}
                    </section>

                    <section>
                      <div className={styles.subsectionHeading}>
                        <h4>Trip driver</h4>
                        <span>{trips.length} trip</span>
                      </div>
                      {trips.length > 0 ? (
                        <div className={styles.tripList}>
                          {trips.map((trip) => {
                            const status = getStatusMeta(TRIP_STATUS_META, trip.status);

                            return (
                              <article key={trip.code}>
                                <span className={styles.tripIcon}><Truck size={18} /></span>
                                <div className={styles.tripIdentity}>
                                  <strong>{trip.code}</strong>
                                  <small>{formatRoute(trip.from, trip.to)}</small>
                                </div>
                                <div className={styles.tripDriver}>
                                  <small>DRIVER {trip.driver?.location_code || "-"}</small>
                                  <strong title={trip.driver?.name}>{trip.driver?.name || "Driver tidak tersedia"}</strong>
                                </div>
                                <div className={styles.tripState}>
                                  <HistoryStatus statusKey={status.tone}>{status.label}</HistoryStatus>
                                  <small>{formatDateTime(trip.status_at)}</small>
                                </div>
                              </article>
                            );
                          })}
                        </div>
                      ) : (
                        <EmptyState>Belum ada perjalanan driver untuk shipment ini.</EmptyState>
                      )}
                    </section>
                  </div>
                </details>

                <section className={styles.trackingSection}>
                  <div className={styles.trackingHeading}>
                    <div>
                      <span><Route size={18} /></span>
                      <div>
                        <h3>Tracking utama</h3>
                        <p>Perjalanan shipment dari awal sampai status terakhir.</p>
                      </div>
                    </div>
                    <span>{timeline.length} aktivitas</span>
                  </div>

                  {timeline.length > 0 ? (
                    <div className={styles.timeline}>
                      {timeline.map((event, index) => {
                        const eventMeta = EVENT_META[event.event_type] || {
                          title: "Status diperbarui",
                          icon: RefreshCcw,
                        };
                        const eventStatus = getStatusMeta(
                          SHIPMENT_STATUS_META,
                          event.shipment_status,
                        );
                        const EventIcon = eventMeta.icon;
                        const isLatest = index === timeline.length - 1;

                        return (
                          <article
                            key={`${event.event_type}-${event.occurred_at}-${index}`}
                            className={isLatest ? styles.timelineActive : ""}
                          >
                            <div className={styles.timelineRail}>
                              <span><EventIcon size={16} /></span>
                              {index < timeline.length - 1 && <i />}
                            </div>
                            <div className={styles.timelineContent}>
                              <div>
                                <strong>{eventMeta.title}</strong>
                                <span>{isLatest ? "Terbaru" : eventStatus.label}</span>
                              </div>
                              <p>{event.description || eventMeta.title}</p>
                              <small>
                                <MapPin size={12} />
                                {formatTimelineLocation(event)} · {formatDateTime(event.occurred_at)}
                              </small>
                            </div>
                          </article>
                        );
                      })}
                    </div>
                  ) : (
                    <EmptyState>Belum ada aktivitas tracking untuk shipment ini.</EmptyState>
                  )}
                </section>
              </>
            )}
          </div>

          <footer className={styles.modalFooter}>
            <span><CheckCircle2 size={15} /> Data tracking diambil langsung dari sistem.</span>
            <button type="button" onClick={closeTracking}>Tutup</button>
          </footer>
        </div>
      </ModalShell>

      {selectedProof && (
        <ProofImageModal
          src={selectedProof}
          alt="Bukti pengiriman"
          onClose={() => setSelectedProof(null)}
        />
      )}
    </main>
  );
}
