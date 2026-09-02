import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowDownUp,
  ArrowRight,
  Box,
  CalendarDays,
  Check,
  CheckCircle2,
  Clock3,
  FileText,
  Inbox,
  ListFilter,
  Loader2,
  Package,
  PackagePlus,
  RefreshCcw,
  Search,
  Truck,
  XCircle,
} from "lucide-react";
import { useNavigate, useSearchParams } from "react-router-dom";

import Greeting from "@/features/dashboard/components/Greeting";
import DashboardCreateShipmentModal from "@/features/dashboard/components/DashboardCreateShipmentModal";
import MainLayout from "@/layouts/MainLayout";
import { NAV_ITEMS_USER } from "@/lib/constants/navUser";
import useAuthStore from "@/stores/authStore";
import { resolveAssetUrl } from "@/utils/assetHelpers";
import { formatDate, getErrorMessage } from "@/utils/formatters";
import { FINISHED_SHIPMENT_STATUSES } from "../constants/shipmentConstants";
import {
  useIncomingShipmentsQuery,
  useMyShipmentsQuery,
} from "../hooks/useShipmentQueries";
import useUserShipmentNavCounts from "../hooks/useUserShipmentNavCounts";
import { getLocationName } from "../utils/locationHelpers";
import { getStatusMeta } from "../utils/shipmentMeta";
import { resolveShipmentListResponse } from "../utils/shipmentResponse";
import styles from "./UserShipmentsPageV2.module.css";

const PAGE_LIMIT = 12;
const INCOMING_TAB = "incoming";
const FINISHED_STATUS_SET = new Set(FINISHED_SHIPMENT_STATUSES);

const STATUS_FILTERS = [
  { value: "all", label: "Semua" },
  { value: "pending", label: "Pending" },
  { value: "at_origin", label: "Di Asal" },
  { value: "boxed", label: "Boxed" },
  { value: "ready_for_pickup", label: "Siap Pickup" },
  { value: "picked_up", label: "Dipickup" },
  { value: "in_transit", label: "Berjalan" },
  { value: "at_location", label: "Tiba" },
  { value: "completed", label: "Selesai" },
  { value: "cancelled", label: "Batal" },
];

function ShipmentTabs({ activeTab, counts, onChange }) {
  const tabs = [
    { id: "mine", label: "Kiriman Saya", icon: Package },
    { id: INCOMING_TAB, label: "Kiriman Datang", icon: Inbox },
  ];

  return (
    <div className={styles.tabs} role="tablist" aria-label="Jenis pengiriman">
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = activeTab === tab.id;

        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            className={isActive ? styles.tabActive : ""}
            onClick={() => onChange(tab.id)}
          >
            <Icon size={17} />
            <span>{tab.label}</span>
            {counts?.[tab.id] > 0 && <em>{counts[tab.id] > 99 ? "99+" : counts[tab.id]}</em>}
          </button>
        );
      })}
    </div>
  );
}

function ShipmentVisual({ shipment }) {
  const firstItem = Array.isArray(shipment?.items) ? shipment.items[0] : null;
  const imageUrl = resolveAssetUrl(
    firstItem?.img_item_url || firstItem?.image_url || shipment?.img_item_url,
  );
  const category = String(
    shipment?.shipment_category || shipment?.category || firstItem?.category || "",
  ).toLowerCase();
  const isDocument = category.includes("document") || category.includes("dokumen");
  const FallbackIcon = isDocument ? FileText : Box;

  return (
    <span className={styles.cardVisual}>
      {imageUrl ? (
        <img src={imageUrl} alt={firstItem?.item_name || "Item pengiriman"} />
      ) : (
        <FallbackIcon size={24} strokeWidth={1.8} />
      )}
    </span>
  );
}

function ShipmentCard({ shipment, direction, onOpen }) {
  const statusMeta = getStatusMeta(shipment?.status);
  const StatusIcon = statusMeta.icon;
  const isCompleted = statusMeta.variant === "done";
  const originName = getLocationName(shipment?.origin_location || shipment?.originLocation);
  const destinationName = getLocationName(
    shipment?.destination_location || shipment?.destinationLocation,
  );
  const personLabel = direction === INCOMING_TAB ? "Dari" : "Kepada";
  const personName = direction === INCOMING_TAB
    ? shipment?.sender_name
    : shipment?.recipient_name;

  return (
    <button
      type="button"
      className={`${styles.shipmentCard} ${isCompleted ? styles.shipmentCardCompleted : ""}`}
      onClick={onOpen}
    >
      <span className={styles.cardTop}>
        <ShipmentVisual shipment={shipment} />
        <span className={styles.cardIdentity}>
          <small>Kode shipment</small>
          <strong>{shipment?.code || "-"}</strong>
        </span>
        <ArrowRight className={styles.cardArrow} size={17} />
      </span>

      <span className={styles.cardPerson}>
        <small>{personLabel}</small>
        <strong>{personName || "-"}</strong>
      </span>

      <span className={styles.cardRoute}>
        <span>{originName}</span>
        <ArrowRight size={13} />
        <span>{destinationName}</span>
      </span>

      <span className={styles.cardFooter}>
        <span className={`${styles.statusBadge} ${styles[`status_${statusMeta.variant}`]}`}>
          <StatusIcon size={14} />
          {statusMeta.label}
        </span>
        <time>
          <CalendarDays size={13} />
          {formatDate(shipment?.created_at)}
        </time>
      </span>
    </button>
  );
}

function SummaryCard({ shipments, total, isLoading }) {
  const summary = useMemo(() => {
    const active = shipments.filter((shipment) => {
      const status = String(shipment?.status || "").toLowerCase();
      return !FINISHED_STATUS_SET.has(status);
    }).length;
    const done = shipments.filter((shipment) => {
      const status = String(shipment?.status || "").toLowerCase();
      return ["completed", "confirmed", "delivered"].includes(status);
    }).length;
    const cancelled = shipments.filter(
      (shipment) => String(shipment?.status || "").toLowerCase() === "cancelled",
    ).length;

    return [
      { label: "Total", value: total, icon: Package, tone: "blue" },
      { label: "Aktif", value: active, icon: Truck, tone: "indigo" },
      { label: "Selesai", value: done, icon: CheckCircle2, tone: "green" },
      { label: "Batal", value: cancelled, icon: XCircle, tone: "red" },
    ];
  }, [shipments, total]);

  return (
    <aside className={styles.summaryCard} aria-label="Ringkasan pengiriman">
      <div className={styles.summaryHeader}>
        <span><Package size={18} /></span>
        <div>
          <h2>Ringkasan</h2>
          <p>Berdasarkan data yang sedang tampil.</p>
        </div>
      </div>

      <div className={styles.summaryGrid}>
        {summary.map((item) => {
          const Icon = item.icon;
          return (
            <article key={item.label} className={`${styles.summaryStat} ${styles[`summary_${item.tone}`]}`}>
              <span><Icon size={17} /></span>
              <small>{item.label}</small>
              <strong>{isLoading ? "-" : item.value}</strong>
            </article>
          );
        })}
      </div>
    </aside>
  );
}

export default function UserShipmentsPageV2() {
  const navigate = useNavigate();
  const currentUser = useAuthStore((state) => state.user);
  const [searchParams, setSearchParams] = useSearchParams();
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [searchInput, setSearchInput] = useState("");
  const [searchKeyword, setSearchKeyword] = useState("");
  const [activeFilter, setActiveFilter] = useState("all");
  const [sortDirection, setSortDirection] = useState("newest");
  const [isFilterMenuOpen, setIsFilterMenuOpen] = useState(false);
  const [page, setPage] = useState(1);
  const filterMenuRef = useRef(null);
  const { counts, refreshCounts } = useUserShipmentNavCounts();
  const activeTab = searchParams.get("tab") === INCOMING_TAB ? INCOMING_TAB : "mine";

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setSearchKeyword(searchInput.trim());
      setPage(1);
    }, 350);

    return () => window.clearTimeout(timeout);
  }, [searchInput]);

  useEffect(() => {
    function handlePointerDown(event) {
      if (!filterMenuRef.current?.contains(event.target)) setIsFilterMenuOpen(false);
    }

    document.addEventListener("mousedown", handlePointerDown);
    return () => document.removeEventListener("mousedown", handlePointerDown);
  }, []);

  const queryParams = useMemo(() => ({
    page,
    limit: PAGE_LIMIT,
    ...(activeFilter !== "all" ? { status: activeFilter } : {}),
    ...(searchKeyword ? { q: searchKeyword } : {}),
  }), [activeFilter, page, searchKeyword]);

  const mineQuery = useMyShipmentsQuery(queryParams, { enabled: activeTab === "mine" });
  const incomingQuery = useIncomingShipmentsQuery(queryParams, { enabled: activeTab === INCOMING_TAB });
  const currentQuery = activeTab === INCOMING_TAB ? incomingQuery : mineQuery;
  const { rows, pagination } = resolveShipmentListResponse(currentQuery.data, {
    fallbackPage: page,
    fallbackLimit: PAGE_LIMIT,
  });
  const shipments = useMemo(() => [...rows].sort((first, second) => {
    const firstDate = new Date(first?.created_at || 0).getTime();
    const secondDate = new Date(second?.created_at || 0).getTime();
    return sortDirection === "newest" ? secondDate - firstDate : firstDate - secondDate;
  }), [rows, sortDirection]);
  const isLoading = currentQuery.isPending;
  const isFetching = currentQuery.isFetching;
  const errorMessage = currentQuery.error
    ? getErrorMessage(currentQuery.error, "Gagal memuat daftar pengiriman.")
    : "";
  const hasFilters = Boolean(searchInput) || activeFilter !== "all" || sortDirection !== "newest";

  function changeTab(tab) {
    const nextParams = new URLSearchParams(searchParams);
    if (tab === INCOMING_TAB) nextParams.set("tab", INCOMING_TAB);
    else nextParams.delete("tab");
    setSearchParams(nextParams);
    setPage(1);
  }

  function resetFilters() {
    setSearchInput("");
    setSearchKeyword("");
    setActiveFilter("all");
    setSortDirection("newest");
    setIsFilterMenuOpen(false);
    setPage(1);
  }

  function openShipment(shipment) {
    navigate(
      activeTab === INCOMING_TAB
        ? `/user/shipments/incoming/${shipment.id}`
        : `/user/shipments/${shipment.id}`,
    );
  }

  return (
    <MainLayout
      navItems={NAV_ITEMS_USER}
      greeting={<Greeting />}
      onMainNavClick={() => setIsCreateModalOpen(true)}
    >
      <main className={styles.page}>
        <header className={styles.pageHeader}>
          <div>
            <p>Pantau kiriman yang Anda buat maupun yang datang</p>
            <h1>Pengiriman</h1>
          </div>
          <button type="button" onClick={() => setIsCreateModalOpen(true)}>
            <PackagePlus size={17} />
            Buat Pengiriman
          </button>
        </header>

        <ShipmentTabs activeTab={activeTab} counts={counts} onChange={changeTab} />

        <div className={styles.contentLayout}>
          <section className={styles.listColumn} aria-live="polite">
            <div className={styles.searchRow}>
              <label className={styles.searchField}>
                <Search size={18} />
                <span className="visually-hidden">Cari pengiriman</span>
                <input
                  type="search"
                  value={searchInput}
                  onChange={(event) => setSearchInput(event.target.value)}
                  placeholder="Cari kode, penerima, atau lokasi..."
                />
                {isFetching && <Loader2 className="spin" size={17} />}
              </label>

              <div className={styles.filterControl} ref={filterMenuRef}>
                <button
                  type="button"
                  className={`${styles.iconButton} ${activeFilter !== "all" ? styles.iconButtonActive : ""}`}
                  onClick={() => setIsFilterMenuOpen((current) => !current)}
                  title="Filter status"
                  aria-label="Filter status pengiriman"
                  aria-expanded={isFilterMenuOpen}
                >
                  <ListFilter size={18} />
                  {activeFilter !== "all" && <span className={styles.filterIndicator} />}
                </button>

                {isFilterMenuOpen && (
                  <div className={styles.filterPopover} role="menu">
                    <div className={styles.filterPopoverHeader}>
                      <span>Filter status</span>
                      <small>{STATUS_FILTERS.find((filter) => filter.value === activeFilter)?.label}</small>
                    </div>

                    <div className={styles.filterOptions}>
                      {STATUS_FILTERS.map((filter) => (
                        <button
                          key={filter.value}
                          type="button"
                          role="menuitemradio"
                          aria-checked={activeFilter === filter.value}
                          className={activeFilter === filter.value ? styles.filterOptionActive : ""}
                          onClick={() => {
                            setActiveFilter(filter.value);
                            setPage(1);
                            setIsFilterMenuOpen(false);
                          }}
                        >
                          <span>{filter.label}</span>
                          {activeFilter === filter.value && <Check size={15} />}
                        </button>
                      ))}
                    </div>

                    {hasFilters && (
                      <button type="button" className={styles.resetFilterButton} onClick={resetFilters}>
                        <RefreshCcw size={14} />
                        Reset semua filter
                      </button>
                    )}
                  </div>
                )}
              </div>

              <button
                type="button"
                className={`${styles.iconButton} ${sortDirection !== "newest" ? styles.iconButtonActive : ""}`}
                onClick={() => setSortDirection((current) => current === "newest" ? "oldest" : "newest")}
                title={sortDirection === "newest" ? "Urutkan paling lama" : "Urutkan paling baru"}
                aria-label={sortDirection === "newest" ? "Urutkan paling lama" : "Urutkan paling baru"}
              >
                <ArrowDownUp size={18} />
              </button>
            </div>

            {isLoading && (
              <div className={styles.stateBox}>
                <Loader2 className="spin" size={24} />
                <span>Memuat pengiriman...</span>
              </div>
            )}

            {!isLoading && errorMessage && (
              <div className={`${styles.stateBox} ${styles.errorState}`} role="alert">
                <XCircle size={24} />
                <span>{errorMessage}</span>
                <button type="button" onClick={() => currentQuery.refetch()}>Coba lagi</button>
              </div>
            )}

            {!isLoading && !errorMessage && shipments.length === 0 && (
              <div className={styles.stateBox}>
                <Clock3 size={26} />
                <strong>Belum ada pengiriman</strong>
                <span>{hasFilters ? "Coba ubah kata kunci atau filter status." : "Data pengiriman akan tampil di sini."}</span>
              </div>
            )}

            {!isLoading && !errorMessage && shipments.length > 0 && (
              <div className={styles.shipmentGrid}>
                {shipments.map((shipment) => (
                  <ShipmentCard
                    key={shipment.id}
                    shipment={shipment}
                    direction={activeTab}
                    onOpen={() => openShipment(shipment)}
                  />
                ))}
              </div>
            )}

            {!isLoading && !errorMessage && pagination.totalPage > 1 && (
              <nav className={styles.pagination} aria-label="Navigasi halaman pengiriman">
                <button
                  type="button"
                  disabled={page <= 1 || isFetching}
                  onClick={() => setPage((current) => Math.max(1, current - 1))}
                >
                  Sebelumnya
                </button>
                <span>Halaman {pagination.page || page} dari {pagination.totalPage}</span>
                <button
                  type="button"
                  disabled={page >= pagination.totalPage || isFetching}
                  onClick={() => setPage((current) => current + 1)}
                >
                  Berikutnya
                </button>
              </nav>
            )}
          </section>

          <SummaryCard
            shipments={shipments}
            total={pagination.totalData || shipments.length}
            isLoading={isLoading}
          />
        </div>
      </main>

      {isCreateModalOpen && (
        <DashboardCreateShipmentModal
          currentUser={currentUser}
          onClose={() => setIsCreateModalOpen(false)}
          onCreated={() => {
            mineQuery.refetch();
            refreshCounts();
          }}
          onOpenDetail={(shipment) => {
            const shipmentId = shipment?.id || shipment?.data?.id;
            setIsCreateModalOpen(false);
            if (shipmentId) navigate(`/user/shipments/${shipmentId}`);
          }}
        />
      )}
    </MainLayout>
  );
}
