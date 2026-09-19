import { useState } from "react";
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  FileText,
  Inbox,
  ListFilter,
  Loader2,
  Package,
  PackageCheck,
  PackagePlus,
  RefreshCcw,
  Search,
  Send,
  Truck,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

import Greeting from "../components/Greeting";
import DashboardCreateShipmentModal from "../components/DashboardCreateShipmentModal";
import { useUserDashboardQuery } from "../hooks/useDashboardQueries";
import MainLayout from "@/layouts/MainLayout";
import { NAV_ITEMS_USER } from "@/lib/constants/navUser";
import useAuthStore from "@/stores/authStore";
import {
  useIncomingShipmentsQuery,
  useMyShipmentsQuery,
  useShipmentDetailQuery,
  useShipmentTrackingQuery,
} from "@/features/shipments/hooks/useShipmentQueries";
import PublicTrackingSearchModal from "@/features/shipments/components/PublicTrackingSearchModal";
import PublicTrackingButton from "@/features/shipments/components/PublicTrackingButton";
import { FINISHED_SHIPMENT_STATUSES } from "@/features/shipments/constants/shipmentConstants";
import {
  resolveShipmentDetailResponse,
  resolveShipmentListResponse,
  resolveShipmentTrackingResponse,
} from "@/features/shipments/utils/shipmentResponse";
import { getEventMeta, getStatusMeta } from "@/features/shipments/utils/shipmentMeta";
import { resolveAssetUrl } from "@/utils/assetHelpers";
import styles from "./DashboardUserV2.module.css";

const STAT_ITEMS = [
  {
    key: "active_shipments",
    label: "Sedang Berlangsung",
    icon: Truck,
    tone: "blue",
  },
  {
    key: "incoming_shipments",
    label: "Kiriman Datang",
    icon: PackageCheck,
    tone: "pale",
  },
  {
    key: "complete_shipments",
    label: "Kiriman Selesai",
    icon: CheckCircle2,
    tone: "warm",
    hideOnMobile: true,
  },
];

const ACTIVE_LIST_PARAMS = { page: 1, limit: 20 };
const COMPLETED_LIST_PARAMS = { page: 1, limit: 3, status: "completed" };
const FINISHED_STATUS_SET = new Set(FINISHED_SHIPMENT_STATUSES);

function resolveDashboard(response) {
  return response?.data || response || null;
}

function getErrorMessage(error) {
  return (
    error?.response?.data?.message ||
    error?.message ||
    "Statistik dashboard gagal dimuat."
  );
}

function formatDateTime(value) {
  if (!value) return "-";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";

  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function getActiveShipments(response) {
  const { rows } = resolveShipmentListResponse(response, {
    fallbackPage: 1,
    fallbackLimit: ACTIVE_LIST_PARAMS.limit,
  });

  return rows.filter((shipment) => {
    const status = String(shipment?.status || "").toLowerCase();
    return !FINISHED_STATUS_SET.has(status);
  });
}

function StatisticCard({ icon: Icon, label, value, tone, isLoading, hideOnMobile = false }) {
  return (
    <article
      className={`${styles.statCard} ${styles[`statCard_${tone}`]} ${hideOnMobile ? styles.statCardMobileHidden : ""}`}
    >
      <div className={styles.statIcon}>
        {isLoading ? <Loader2 className="spin" size={20} /> : <Icon size={20} />}
      </div>

      <div className={styles.statContent}>
        <span>{label}</span>
        <strong>{isLoading ? "-" : (value ?? 0)}</strong>
      </div>
    </article>
  );
}

function StatisticsGrid({ stats, isLoading }) {
  return (
    <section className={styles.statsGrid} aria-label="Statistik pengiriman">
      {STAT_ITEMS.map((item) => (
        <StatisticCard
          key={item.key}
          icon={item.icon}
          label={item.label}
          value={stats?.[item.key]}
          tone={item.tone}
          isLoading={isLoading}
          hideOnMobile={item.hideOnMobile}
        />
      ))}
    </section>
  );
}

function ShipmentToolbar({ onCreateShipment }) {
  return (
    <section className={styles.shipmentToolbar} aria-label="Pencarian dan filter pengiriman">
      <label className={styles.toolbarField}>
        <Search size={17} aria-hidden="true" />
        <span className="visually-hidden">Cari pengiriman</span>
        <input type="search" placeholder="Cari kode atau nama penerima" />
      </label>

      <label className={styles.toolbarField}>
        <CalendarDays size={17} aria-hidden="true" />
        <span className="visually-hidden">Filter tanggal pengiriman</span>
        <select defaultValue="all">
          <option value="all">Semua tanggal</option>
          <option value="today">Hari ini</option>
          <option value="7-days">7 hari terakhir</option>
          <option value="30-days">30 hari terakhir</option>
        </select>
        <ChevronDown className={styles.selectChevron} size={16} aria-hidden="true" />
      </label>

      <button type="button" className={styles.createShipmentButton} onClick={onCreateShipment}>
        <PackagePlus size={18} />
        Buat Pengiriman
      </button>
    </section>
  );
}

function ShipmentVisual({ item }) {
  const imageUrl = resolveAssetUrl(item?.img_item_url);
  const itemName = String(item?.item_name || "");
  const isDocument = /dokumen|surat|berkas|file/i.test(itemName);
  const FallbackIcon = isDocument ? FileText : Package;

  return (
    <div className={styles.trackingVisual}>
      {imageUrl ? (
        <img src={imageUrl} alt={itemName || "Barang kiriman"} />
      ) : (
        <FallbackIcon size={25} strokeWidth={1.8} />
      )}
    </div>
  );
}

function ShipmentPicker({ shipments, selectedId, onSelect }) {
  return (
    <div className={styles.shipmentPicker} role="menu">
      <div className={styles.shipmentPickerTitle}>Pilih tracking aktif</div>
      {shipments.map((shipment) => {
        const statusMeta = getStatusMeta(shipment?.status);

        return (
          <button
            key={shipment.id}
            type="button"
            role="menuitem"
            className={selectedId === shipment.id ? styles.shipmentPickerActive : ""}
            onClick={() => onSelect(shipment.id)}
          >
            <span>
              <strong>{shipment?.code || "-"}</strong>
              <small>{shipment?.recipient_name || shipment?.sender_name || "-"}</small>
            </span>
            <em>{statusMeta.label}</em>
          </button>
        );
      })}
    </div>
  );
}

function TrackingTimeline({ shipment, timeline }) {
  const visibleEvents = timeline.slice(-2).reverse();

  if (visibleEvents.length === 0) {
    const statusMeta = getStatusMeta(shipment?.status);
    const StatusIcon = statusMeta.icon;

    return (
      <div className={styles.trackingTimeline}>
        <div className={styles.timelineRow}>
          <div className={styles.timelineRail}>
            <span><StatusIcon size={14} /></span>
          </div>
          <div className={styles.timelineContent}>
            <div><strong>{formatDateTime(shipment?.created_at)}</strong><em>{statusMeta.label}</em></div>
            <p>{statusMeta.description}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.trackingTimeline}>
      {visibleEvents.map((event, index) => {
        const eventMeta = getEventMeta(event?.event_type);
        const eventStatus = getStatusMeta(event?.shipment_status || shipment?.status);
        const EventIcon = eventMeta.icon;

        return (
          <div className={styles.timelineRow} key={event?.id || `${event?.event_type}-${index}`}>
            <div className={styles.timelineRail}>
              <span><EventIcon size={14} /></span>
              {index < visibleEvents.length - 1 && <i />}
            </div>
            <div className={styles.timelineContent}>
              <div>
                <strong>{formatDateTime(event?.created_at)}</strong>
                <em>{eventStatus.label}</em>
              </div>
              <p>{event?.notes || event?.location?.name || eventMeta.description}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function ActiveTrackingAside({
  activeTab,
  onTabChange,
  mineShipments,
  incomingShipments,
  selectedShipment,
  selectedDetail,
  trackingTimeline,
  isDetailLoading,
  isPickerOpen,
  onPickerToggle,
  onShipmentSelect,
  onOpenDetail,
}) {
  const currentShipments = activeTab === "mine" ? mineShipments : incomingShipments;
  const shipment = selectedDetail || selectedShipment;
  const statusMeta = getStatusMeta(shipment?.status);
  const items = Array.isArray(selectedDetail?.items) ? selectedDetail.items : [];
  const firstItem = items[0] || null;
  const remainingItems = Math.max(items.length - 1, 0);
  const isIncoming = activeTab === "incoming";

  return (
    <section className={styles.activeTrackingSection} aria-label="Tracking shipment aktif">
      <div className={styles.trackingSectionHeader}>
        <div>
          <h2>Tracking Shipment</h2>
        </div>
      </div>

      <div className={styles.trackingTabs} role="tablist" aria-label="Jenis shipment aktif">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "mine"}
          disabled={mineShipments.length === 0}
          className={activeTab === "mine" ? styles.trackingTabActive : ""}
          onClick={() => onTabChange("mine")}
        >
          <Send size={14} />
          Kiriman Saya
          <span>{mineShipments.length}</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "incoming"}
          disabled={incomingShipments.length === 0}
          className={activeTab === "incoming" ? styles.trackingTabActive : ""}
          onClick={() => onTabChange("incoming")}
        >
          <Inbox size={14} />
          Kiriman Masuk
          <span>{incomingShipments.length}</span>
        </button>
      </div>

      <article className={`${styles.trackingCard} ${isIncoming ? styles.trackingCardIncoming : ""}`}>
        <div className={styles.trackingCardTop}>
          <div className={styles.trackingIdentity}>
            <ShipmentVisual item={firstItem} />
            <div>
              <span>Kode paket</span>
              <h3>{selectedShipment?.code || "-"}</h3>
              <p>
                {isDetailLoading
                  ? "Memuat informasi paket..."
                  : `${firstItem?.item_name || "Paket"}${remainingItems ? ` +${remainingItems} item` : ""}`}
              </p>
            </div>
          </div>

          <div className={styles.pickerWrapper}>
            <button
              type="button"
              className={styles.pickerButton}
              aria-label="Pilih shipment aktif"
              aria-expanded={isPickerOpen}
              onClick={onPickerToggle}
            >
              <ListFilter size={17} />
              <span>{currentShipments.length}</span>
            </button>

            {isPickerOpen && (
              <ShipmentPicker
                shipments={currentShipments}
                selectedId={selectedShipment?.id}
                onSelect={onShipmentSelect}
              />
            )}
          </div>
        </div>

        <dl className={styles.participantList}>
          <div><dt>Dari</dt><dd>{shipment?.sender_name || "-"}</dd></div>
          <div><dt>Kepada</dt><dd>{shipment?.recipient_name || "-"}</dd></div>
        </dl>

        <div className={styles.trackingStatusHeader}>
          <span>Status kiriman</span>
          <strong className={styles[`status_${statusMeta.variant}`]}>{statusMeta.label}</strong>
        </div>

        {isDetailLoading ? (
          <div className={styles.trackingLoading}><Loader2 className="spin" size={18} /> Memuat tracking...</div>
        ) : (
          <TrackingTimeline shipment={shipment} timeline={trackingTimeline} />
        )}

        <button type="button" className={styles.trackingDetailButton} onClick={onOpenDetail}>
          Lihat detail
          <ArrowRight size={15} />
        </button>
      </article>
    </section>
  );
}

function CompletedShipmentRow({ shipment, direction, onOpen }) {
  const detailQuery = useShipmentDetailQuery(shipment?.id, {
    enabled: Boolean(shipment?.id),
  });
  const detail = detailQuery.data ? resolveShipmentDetailResponse(detailQuery.data) : null;
  const items = Array.isArray(detail?.items) ? detail.items : [];
  const firstItem = items[0] || null;
  const isIncoming = direction === "incoming";

  return (
    <button type="button" className={styles.completedShipmentRow} onClick={onOpen}>
      <ShipmentVisual item={firstItem} />
      <span className={styles.completedShipmentCopy}>
        <strong>{shipment?.code || "-"}</strong>
        <small>
          {isIncoming
            ? `Dari: ${shipment?.sender_name || "-"}`
            : `Kepada: ${shipment?.recipient_name || "-"}`}
        </small>
      </span>
      <ArrowRight size={16} />
    </button>
  );
}

function CompletedShipmentSection({
  activeTab,
  onTabChange,
  mineShipments,
  incomingShipments,
  isLoading,
  onOpenShipment,
}) {
  const currentShipments = activeTab === "incoming" ? incomingShipments : mineShipments;

  return (
    <section className={styles.completedSection} aria-label="Daftar paket selesai">
      <div className={styles.completedSectionHeader}>
        <h2>Daftar Paket Selesai Terbaru</h2>
      </div>

      <div className={styles.completedTabs} role="tablist" aria-label="Jenis paket selesai">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "mine"}
          className={activeTab === "mine" ? styles.completedTabActive : ""}
          onClick={() => onTabChange("mine")}
        >
          Kiriman Saya
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "incoming"}
          className={activeTab === "incoming" ? styles.completedTabActive : ""}
          onClick={() => onTabChange("incoming")}
        >
          Kiriman Datang
        </button>
      </div>

      <div className={styles.completedShipmentList} role="tabpanel">
        {isLoading && (
          <div className={styles.completedLoading}>
            <Loader2 className="spin" size={18} />
            Memuat paket selesai...
          </div>
        )}

        {!isLoading && currentShipments.length === 0 && (
          <div className={styles.completedEmpty}>
            <CheckCircle2 size={22} />
            <span>Belum ada paket selesai.</span>
          </div>
        )}

        {!isLoading && currentShipments.slice(0, 3).map((shipment) => (
          <CompletedShipmentRow
            key={shipment.id}
            shipment={shipment}
            direction={activeTab === "incoming" ? "incoming" : "mine"}
            onOpen={() => onOpenShipment(shipment, activeTab)}
          />
        ))}
      </div>
    </section>
  );
}

function IncomingShipmentCard({ shipment, onOpenDetail }) {
  const detailQuery = useShipmentDetailQuery(shipment?.id, {
    enabled: Boolean(shipment?.id),
  });
  const detail = detailQuery.data ? resolveShipmentDetailResponse(detailQuery.data) : null;
  const items = Array.isArray(detail?.items) ? detail.items : [];
  const firstItem = items[0] || null;
  const statusMeta = getStatusMeta(shipment?.status);
  const originName = shipment?.origin_location?.name || shipment?.origin_location || "Lokasi asal belum tersedia";

  return (
    <article className={styles.incomingShipmentCard}>
      <div className={styles.incomingShipmentBody}>
        <div className={styles.incomingShipmentTop}>
          <ShipmentVisual item={firstItem} />
          <div>
            <span>Kode shipment</span>
            <h3>{shipment?.code || "-"}</h3>
          </div>
        </div>

        <div className={styles.incomingShipmentMeta}>
          <div>
            <span>Dari:</span>
            <strong>{shipment?.sender_name || "-"}</strong>
            <small>{originName}</small>
          </div>
          <button type="button" onClick={onOpenDetail}>
            Lihat Detail
          </button>
        </div>
      </div>

      <div className={`${styles.incomingShipmentStatus} ${styles[`incomingStatus_${statusMeta.variant}`]}`}>
        <Truck size={15} />
        <span>{statusMeta.label}</span>
      </div>
    </article>
  );
}

function IncomingShipmentsSection({ shipments, onViewAll, onOpenDetail }) {
  return (
    <section className={styles.incomingSection} aria-label="Kiriman datang aktif">
      <div className={styles.incomingSectionHeader}>
        <div>
          <span className={styles.incomingSectionIcon}><PackageCheck size={17} /></span>
          <div>
            <h2>Kiriman Datang</h2>
          </div>
        </div>
        <button type="button" onClick={onViewAll}>
          Lihat Semua
          <ArrowRight size={15} />
        </button>
      </div>

      {shipments.length === 0 ? (
        <div className={styles.incomingEmpty}>
          <PackageCheck size={24} />
          <span>Belum ada kiriman yang sedang menuju Anda.</span>
        </div>
      ) : (
        <div className={styles.incomingScroller}>
          {shipments.map((shipment) => (
            <IncomingShipmentCard
              key={shipment.id}
              shipment={shipment}
              onOpenDetail={() => onOpenDetail(shipment)}
            />
          ))}
        </div>
      )}
    </section>
  );
}

function RecentMineShipmentRow({ shipment, onOpen }) {
  const detailQuery = useShipmentDetailQuery(shipment?.id, {
    enabled: Boolean(shipment?.id),
  });
  const detail = detailQuery.data ? resolveShipmentDetailResponse(detailQuery.data) : null;
  const items = Array.isArray(detail?.items) ? detail.items : [];
  const statusMeta = getStatusMeta(shipment?.status);

  return (
    <button type="button" className={styles.recentMineRow} onClick={onOpen}>
      <ShipmentVisual item={items[0] || null} />

      <span className={styles.recentMineCopy}>
        <strong>{shipment?.code || "-"}</strong>
        <small><b>Dari</b> {shipment?.sender_name || "-"}</small>
        <small><b>Ke</b> {shipment?.recipient_name || "-"}</small>
      </span>

      <span className={styles.recentMineMeta}>
        <time>{formatDateTime(shipment?.created_at)}</time>
        <em className={styles[`status_${statusMeta.variant}`]}>{statusMeta.label}</em>
      </span>

      <ArrowRight className={styles.recentMineArrow} size={17} />
    </button>
  );
}

function RecentMineShipmentsSection({ shipments, onViewAll, onOpenShipment }) {
  return (
    <section className={styles.recentMineSection} aria-label="Kiriman saya terbaru">
      <div className={styles.recentMineHeader}>
        <div>
          <span><Send size={17} /></span>
          <h2>Kiriman Saya</h2>
        </div>
        <button type="button" onClick={onViewAll}>
          Lihat Semua
          <ArrowRight size={15} />
        </button>
      </div>

      {shipments.length === 0 ? (
        <div className={styles.recentMineEmpty}>
          <Package size={24} />
          <span>Belum ada riwayat kiriman.</span>
        </div>
      ) : (
        <div className={styles.recentMineList}>
          {shipments.slice(0, 5).map((shipment) => (
            <RecentMineShipmentRow
              key={shipment.id}
              shipment={shipment}
              onOpen={() => onOpenShipment(shipment)}
            />
          ))}
        </div>
      )}
    </section>
  );
}

export default function DashboardUserV2() {
  const navigate = useNavigate();
  const currentUser = useAuthStore((state) => state.user);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isPublicTrackingModalOpen, setIsPublicTrackingModalOpen] = useState(false);
  const [requestedTab, setRequestedTab] = useState(null);
  const [requestedCompletedTab, setRequestedCompletedTab] = useState(null);
  const [selectedShipmentIds, setSelectedShipmentIds] = useState({});
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const dashboardQuery = useUserDashboardQuery({ retry: false });
  const mineShipmentsQuery = useMyShipmentsQuery(ACTIVE_LIST_PARAMS, { retry: false });
  const incomingShipmentsQuery = useIncomingShipmentsQuery(ACTIVE_LIST_PARAMS, { retry: false });
  const completedMineQuery = useMyShipmentsQuery(COMPLETED_LIST_PARAMS, { retry: false });
  const completedIncomingQuery = useIncomingShipmentsQuery(COMPLETED_LIST_PARAMS, { retry: false });
  const dashboard = resolveDashboard(dashboardQuery.data);
  const stats = dashboard?.stats || {};
  const mineShipments = getActiveShipments(mineShipmentsQuery.data);
  const incomingShipments = getActiveShipments(incomingShipmentsQuery.data);
  const { rows: recentMineShipments } = resolveShipmentListResponse(mineShipmentsQuery.data, {
    fallbackPage: 1,
    fallbackLimit: ACTIVE_LIST_PARAMS.limit,
  });
  const defaultTab = mineShipments.length > 0 ? "mine" : incomingShipments.length > 0 ? "incoming" : null;
  const activeTab = requestedTab === "mine" && mineShipments.length > 0
    ? "mine"
    : requestedTab === "incoming" && incomingShipments.length > 0
      ? "incoming"
      : defaultTab;
  const currentShipments = activeTab === "mine" ? mineShipments : incomingShipments;
  const requestedShipmentId = activeTab ? selectedShipmentIds[activeTab] : null;
  const selectedShipment = currentShipments.find((shipment) => shipment.id === requestedShipmentId)
    || currentShipments[0]
    || null;
  const detailQuery = useShipmentDetailQuery(selectedShipment?.id, {
    enabled: Boolean(selectedShipment?.id),
  });
  const trackingQuery = useShipmentTrackingQuery(selectedShipment?.id, {
    enabled: Boolean(selectedShipment?.id),
  });
  const selectedDetail = detailQuery.data ? resolveShipmentDetailResponse(detailQuery.data) : null;
  const trackingData = trackingQuery.data
    ? resolveShipmentTrackingResponse(trackingQuery.data)
    : { shipment: null, timeline: [] };
  const isTrackingLoading = detailQuery.isPending || trackingQuery.isPending;
  const hasActiveShipment = mineShipments.length > 0 || incomingShipments.length > 0;
  const { rows: completedMineShipments } = resolveShipmentListResponse(completedMineQuery.data, {
    fallbackPage: 1,
    fallbackLimit: COMPLETED_LIST_PARAMS.limit,
  });
  const { rows: completedIncomingShipments } = resolveShipmentListResponse(completedIncomingQuery.data, {
    fallbackPage: 1,
    fallbackLimit: COMPLETED_LIST_PARAMS.limit,
  });
  const defaultCompletedTab = completedMineShipments.length > 0
    ? "mine"
    : completedIncomingShipments.length > 0
      ? "incoming"
      : "mine";
  const completedTab = requestedCompletedTab || defaultCompletedTab;
  const isCompletedLoading = completedTab === "mine"
    ? completedMineQuery.isPending
    : completedIncomingQuery.isPending;

  function handleTabChange(tab) {
    setRequestedTab(tab);
    setIsPickerOpen(false);
  }

  function handleShipmentSelect(shipmentId) {
    setSelectedShipmentIds((current) => ({ ...current, [activeTab]: shipmentId }));
    setIsPickerOpen(false);
  }

  return (
    <MainLayout
      navItems={NAV_ITEMS_USER}
      greeting={<Greeting />}
      onMainNavClick={() => setIsCreateModalOpen(true)}
    >
      <div className="min-vh-100 min-vh-md-auto pb-5 pb-md-0">
        <div className="airmail-stripe airmail-stripe--top d-md-none mb-3" />

        <div className="px-md-0">
          <header className={styles.pageHeader}>
            <div>
              <h1>Dashboard</h1>
              <p>Ringkasan pengiriman dan aktivitas terbaru Anda.</p>
            </div>

            <PublicTrackingButton
              onClick={() => setIsPublicTrackingModalOpen(true)}
            />
          </header>

          <StatisticsGrid stats={stats} isLoading={dashboardQuery.isPending} />

          <ShipmentToolbar onCreateShipment={() => setIsCreateModalOpen(true)} />

          {!dashboardQuery.isPending && dashboardQuery.error && (
            <div className={styles.errorMessage} role="alert">
              <span>{getErrorMessage(dashboardQuery.error)}</span>
              <button type="button" onClick={() => dashboardQuery.refetch()}>
                <RefreshCcw size={15} />
                Coba lagi
              </button>
            </div>
          )}

          <div className={styles.dashboardContent}>
            <div className={styles.mainContent}>
              <IncomingShipmentsSection
                shipments={incomingShipments}
                onViewAll={() => navigate("/user/shipments?tab=incoming")}
                onOpenDetail={(shipment) => navigate(`/user/shipments/incoming/${shipment.id}`)}
              />

              <RecentMineShipmentsSection
                shipments={recentMineShipments}
                onViewAll={() => navigate("/user/shipments")}
                onOpenShipment={(shipment) => navigate(`/user/shipments/${shipment.id}`)}
              />
            </div>

            <aside className={styles.trackingAside}>
              {hasActiveShipment && activeTab && selectedShipment && (
                <ActiveTrackingAside
                  activeTab={activeTab}
                  onTabChange={handleTabChange}
                  mineShipments={mineShipments}
                  incomingShipments={incomingShipments}
                  selectedShipment={selectedShipment}
                  selectedDetail={selectedDetail}
                  trackingTimeline={trackingData.timeline}
                  isDetailLoading={isTrackingLoading}
                  isPickerOpen={isPickerOpen}
                  onPickerToggle={() => setIsPickerOpen((current) => !current)}
                  onShipmentSelect={handleShipmentSelect}
                  onOpenDetail={() => navigate(
                    activeTab === "incoming"
                      ? `/user/shipments/incoming/${selectedShipment.id}`
                      : `/user/shipments/${selectedShipment.id}`,
                  )}
                />
              )}

              <CompletedShipmentSection
                activeTab={completedTab}
                onTabChange={setRequestedCompletedTab}
                mineShipments={completedMineShipments}
                incomingShipments={completedIncomingShipments}
                isLoading={isCompletedLoading}
                onOpenShipment={(shipment, tab) => navigate(
                  tab === "incoming"
                    ? `/user/shipments/incoming/${shipment.id}`
                    : `/user/shipments/${shipment.id}`,
                )}
              />
            </aside>
          </div>
        </div>
      </div>

      {isCreateModalOpen && (
        <DashboardCreateShipmentModal
          currentUser={currentUser}
          onClose={() => setIsCreateModalOpen(false)}
          onCreated={() => {
            dashboardQuery.refetch();
            mineShipmentsQuery.refetch();
            incomingShipmentsQuery.refetch();
          }}
          onOpenDetail={(shipment) => {
            const shipmentId = shipment?.id || shipment?.data?.id;
            setIsCreateModalOpen(false);
            if (shipmentId) navigate(`/user/shipments/${shipmentId}`);
          }}
        />
      )}

      {isPublicTrackingModalOpen && (
        <PublicTrackingSearchModal
          onClose={() => setIsPublicTrackingModalOpen(false)}
        />
      )}
    </MainLayout>
  );
}
