import {
  ArrowLeft,
  Boxes,
  CalendarRange,
  ChevronDown,
  PackageOpen,
  Search,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

import Greeting from "@/features/dashboard/components/Greeting";
import MainLayout from "@/layouts/MainLayout";
import { NAV_ITEMS_PIC } from "@/lib/constants/navPic";
import useAuthStore from "@/stores/authStore";

import BoxCard from "./components/BoxCard";
import { BoxShipmentListModal } from "./components/ManageBoxModals";
import { getActiveBoxShipmentsRequest } from "./api/manageBoxApi";
import { getCompletedIncomingBoxes } from "./manageIncomingBoxesApi";
import { getCompletedLocationBoxes, resolvePicLocationId } from "./manageLocationBoxesApi";
import { normalizeBoxShipmentEntries } from "./utils/boxShipments";
import styles from "./PicManageBoxPage.module.css";

const HISTORY_TABS = [
  { id: "local", label: "Dibuat di Lokasi Ini", icon: Boxes },
  { id: "incoming", label: "Diterima dari Lokasi Lain", icon: PackageOpen },
];

const TAB_CONTENT = {
  local: {
    title: "Box yang dibuat di lokasi ini",
    description: "Riwayat box yang disiapkan dan diberangkatkan dari lokasi ini.",
  },
  incoming: {
    title: "Box yang diterima dari lokasi lain",
    description: "Riwayat box kiriman yang telah diterima dan selesai diproses di lokasi ini.",
  },
};

function getDateFromCode(dateCode) {
  if (!dateCode || dateCode.length !== 6) return null;
  return new Date(
    2000 + Number(dateCode.slice(0, 2)),
    Number(dateCode.slice(2, 4)) - 1,
    Number(dateCode.slice(4, 6)),
  );
}

function formatHistoryDate(value) {
  if (!value) return "";
  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

function getTodayInputDate() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function getCompletedDate(box) {
  const value = box.completed_at || box.driverTrip?.completed_at;
  if (value) {
    const date = new Date(value);
    if (!Number.isNaN(date.getTime())) return date;
  }

  return getDateFromCode(box.dateCode);
}

export default function PicCompletedBoxHistoryPage() {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const locationId = resolvePicLocationId(user);
  const [activeTab, setActiveTab] = useState("local");
  const [searchValue, setSearchValue] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [completedBoxes, setCompletedBoxes] = useState({ local: [], incoming: [] });
  const [shipmentListBox, setShipmentListBox] = useState(null);
  const [isShipmentListLoading, setIsShipmentListLoading] = useState(false);
  const [shipmentListError, setShipmentListError] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const shipmentListRequestRef = useRef(0);

  function closeShipmentList() {
    shipmentListRequestRef.current += 1;
    setShipmentListBox(null);
    setIsShipmentListLoading(false);
    setShipmentListError("");
  }

  async function handleOpenShipmentList(box) {
    if (!box?.id) return;
    const requestId = shipmentListRequestRef.current + 1;
    shipmentListRequestRef.current = requestId;
    setShipmentListBox({ ...box, shipments: [] });
    setIsShipmentListLoading(true);
    setShipmentListError("");

    try {
      const entries = await getActiveBoxShipmentsRequest(box.id, { activeOnly: false });
      if (shipmentListRequestRef.current !== requestId) return;
      const shipments = normalizeBoxShipmentEntries(entries);
      setShipmentListBox({ ...box, shipments, shipmentCount: shipments.length });
    } catch (error) {
      if (shipmentListRequestRef.current !== requestId) return;
      setShipmentListError(
        error?.response?.data?.message || error?.message || "Daftar pengiriman belum dapat ditampilkan.",
      );
    } finally {
      if (shipmentListRequestRef.current === requestId) setIsShipmentListLoading(false);
    }
  }

  const fetchCompletedBoxes = useCallback(async () => {
    if (!locationId) {
      setCompletedBoxes({ local: [], incoming: [] });
      setErrorMessage("Lokasi akun PIC belum tersedia.");
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setErrorMessage("");

    try {
      const [local, incoming] = await Promise.all([
        getCompletedLocationBoxes(locationId),
        getCompletedIncomingBoxes(locationId),
      ]);
      setCompletedBoxes({ local, incoming });
    } catch (error) {
      setCompletedBoxes({ local: [], incoming: [] });
      setErrorMessage(
        error?.response?.data?.message || error?.message || "Gagal mengambil riwayat box selesai.",
      );
    } finally {
      setIsLoading(false);
    }
  }, [locationId]);

  useEffect(() => {
    // Sinkronkan riwayat saat lokasi akun PIC tersedia atau berubah.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchCompletedBoxes();
  }, [fetchCompletedBoxes]);

  const normalizedSearch = searchValue.trim().toLowerCase();
  const activeBoxes = useMemo(() => completedBoxes[activeTab].filter((box) => {
    const matchesSearch = !normalizedSearch || [
      box.code,
      box.name,
      box.origin,
      box.destination,
      box.driverName,
    ].some((value) => String(value || "").toLowerCase().includes(normalizedSearch));

    if (!matchesSearch || (!dateFrom && !dateTo)) return matchesSearch;

    const completedDate = getCompletedDate(box);
    if (!completedDate) return false;
    const rangeStart = dateFrom ? new Date(`${dateFrom}T00:00:00`) : null;
    const rangeEnd = dateTo ? new Date(`${dateTo}T23:59:59.999`) : null;
    if (rangeStart && completedDate < rangeStart) return false;
    if (rangeEnd && completedDate > rangeEnd) return false;
    return true;
  }), [activeTab, completedBoxes, dateFrom, dateTo, normalizedSearch]);
  const content = TAB_CONTENT[activeTab];
  const today = getTodayInputDate();
  const dateRangeLabel = dateFrom || dateTo
    ? `${formatHistoryDate(dateFrom) || "Awal"} - ${formatHistoryDate(dateTo) || "Sekarang"}`
    : "Semua tanggal";

  return (
    <MainLayout navItems={NAV_ITEMS_PIC} greeting={<Greeting />}>
      <main className={`${styles.page} ${styles.historyPage}`}>
        <div className="airmail-stripe airmail-stripe--top d-md-none" />

        <button type="button" className={styles.historyBackLink} onClick={() => navigate("/pic/boxes")}>
          <ArrowLeft size={16} /> Kembali ke Kelola Box
        </button>

        <header className={styles.historyHeader}>
          <h1>Riwayat Box Selesai</h1>
        </header>

        <div className={styles.historyTabs} role="tablist" aria-label="Jenis riwayat box selesai">
          {HISTORY_TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;

            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                className={`${styles.historyTabButton} ${isActive ? styles.historyTabButtonActive : ""}`}
                onClick={() => setActiveTab(tab.id)}
              >
                <Icon size={17} />
                <span>{tab.label}</span>
                <strong>{completedBoxes[tab.id].length}</strong>
              </button>
            );
          })}
        </div>

        <div className={styles.historyToolbar}>
          <label className={styles.historySearch}>
            <Search size={16} />
            <input
              type="search"
              value={searchValue}
              onChange={(event) => setSearchValue(event.target.value)}
              placeholder="Cari kode atau nama box..."
              aria-label="Cari riwayat box"
            />
          </label>

          <details className={styles.historyTimeFilter}>
            <summary>
              <CalendarRange size={16} />
              <span>{dateRangeLabel}</span>
              <ChevronDown size={15} />
            </summary>
            <div className={`${styles.dateRangePopover} ${styles.historyDateRangePopover}`}>
              <div className={styles.dateRangeInputs}>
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
              <div className={styles.dateRangeQuickActions}>
                <button type="button" onClick={() => { setDateFrom(""); setDateTo(""); }}>
                  Semua tanggal
                </button>
                <button type="button" onClick={() => { setDateFrom(today); setDateTo(today); }}>
                  Hari ini
                </button>
              </div>
            </div>
          </details>
        </div>

        <section className={styles.historySection} role="tabpanel">
          <div className={styles.historySectionHeader}>
            <div>
              <h2>{content.title}</h2>
              <p>{content.description}</p>
            </div>
            <span>{activeBoxes.length} box</span>
          </div>

          <div className={styles.historyList}>
            {activeBoxes.map((box) => (
              <BoxCard key={box.id} box={box} compact onClick={handleOpenShipmentList} />
            ))}
          </div>
          {isLoading && (
            <div className={styles.historyEmptyState}>Memuat riwayat box selesai...</div>
          )}
          {!isLoading && errorMessage && (
            <div className={styles.historyEmptyState}>{errorMessage}</div>
          )}
          {!isLoading && !errorMessage && activeBoxes.length === 0 && (
            <div className={styles.historyEmptyState}>
              Tidak ada riwayat box yang sesuai dengan pencarian atau filter waktu.
            </div>
          )}
        </section>

        {shipmentListBox && (
          <BoxShipmentListModal
            box={shipmentListBox}
            isLoading={isShipmentListLoading}
            errorMessage={shipmentListError}
            onClose={closeShipmentList}
            onViewDetail={(box) => {
              closeShipmentList();
              navigate(`/pic/boxes/${box.id}`);
            }}
          />
        )}
      </main>
    </MainLayout>
  );
}
