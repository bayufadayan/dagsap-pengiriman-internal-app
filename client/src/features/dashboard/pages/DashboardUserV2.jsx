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
import { useUserDashboardQuery } from "../hooks/useDashboardQueries";
import MainLayout from "@/layouts/MainLayout";
import { NAV_ITEMS_USER } from "@/lib/constants/navUser";
import {
  useIncomingShipmentsQuery,
  useMyShipmentsQuery,
  useShipmentDetailQuery,
  useShipmentTrackingQuery,
} from "@/features/shipments/hooks/useShipmentQueries";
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
  },
];

const ACTIVE_LIST_PARAMS = { page: 1, limit: 20 };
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

function StatisticCard({ icon: Icon, label, value, tone, isLoading }) {
  return (
    <article className={`${styles.statCard} ${styles[`statCard_${tone}`]}`}>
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
    <aside className={styles.trackingAside} aria-label="Tracking shipment aktif">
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
    </aside>
  );
}

export default function DashboardUserV2() {
  const navigate = useNavigate();
  const [requestedTab, setRequestedTab] = useState(null);
  const [selectedShipmentIds, setSelectedShipmentIds] = useState({});
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const dashboardQuery = useUserDashboardQuery({ retry: false });
  const mineShipmentsQuery = useMyShipmentsQuery(ACTIVE_LIST_PARAMS, { retry: false });
  const incomingShipmentsQuery = useIncomingShipmentsQuery(ACTIVE_LIST_PARAMS, { retry: false });
  const dashboard = resolveDashboard(dashboardQuery.data);
  const stats = dashboard?.stats || {};
  const mineShipments = getActiveShipments(mineShipmentsQuery.data);
  const incomingShipments = getActiveShipments(incomingShipmentsQuery.data);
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

  function handleTabChange(tab) {
    setRequestedTab(tab);
    setIsPickerOpen(false);
  }

  function handleShipmentSelect(shipmentId) {
    setSelectedShipmentIds((current) => ({ ...current, [activeTab]: shipmentId }));
    setIsPickerOpen(false);
  }

  return (
    <MainLayout navItems={NAV_ITEMS_USER} greeting={<Greeting />}>
      <div className="min-vh-100 min-vh-md-auto pb-5 pb-md-0">
        <div className="airmail-stripe airmail-stripe--top d-md-none mb-3" />

        <div className="px-md-0">
          <header className={styles.pageHeader}>
            <div>
              <h1>Dashboard</h1>
              <p>Ringkasan pengiriman dan aktivitas terbaru Anda.</p>
            </div>
          </header>

          <StatisticsGrid stats={stats} isLoading={dashboardQuery.isPending} />

          <ShipmentToolbar onCreateShipment={() => navigate("/user/shipments/new")} />

          {!dashboardQuery.isPending && dashboardQuery.error && (
            <div className={styles.errorMessage} role="alert">
              <span>{getErrorMessage(dashboardQuery.error)}</span>
              <button type="button" onClick={() => dashboardQuery.refetch()}>
                <RefreshCcw size={15} />
                Coba lagi
              </button>
            </div>
          )}

          {hasActiveShipment && activeTab && selectedShipment && (
            <div className={styles.dashboardContent}>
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
            </div>
          )}
        </div>
      </div>
    </MainLayout>
  );
}
