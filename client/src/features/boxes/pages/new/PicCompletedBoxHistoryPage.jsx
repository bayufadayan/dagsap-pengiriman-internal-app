import {
  ArrowLeft,
  Boxes,
  CalendarRange,
  CheckCircle2,
  ChevronDown,
  PackageOpen,
  Search,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import Greeting from "@/features/dashboard/components/Greeting";
import MainLayout from "@/layouts/MainLayout";
import { NAV_ITEMS_PIC } from "@/lib/constants/navPic";
import useAuthStore from "@/stores/authStore";

import BoxCard from "./components/BoxCard";
import { BoxShipmentListModal } from "./components/ManageBoxModals";
import { getCompletedIncomingBoxes } from "./manageIncomingBoxesApi";
import { getCompletedLocationBoxes, resolvePicLocationId } from "./manageLocationBoxesApi";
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

const TIME_FILTERS = [
  { id: "all", label: "Semua waktu", days: null },
  { id: "7days", label: "7 hari terakhir", days: 7 },
  { id: "30days", label: "30 hari terakhir", days: 30 },
  { id: "3months", label: "3 bulan terakhir", days: 90 },
];

function getDateFromCode(dateCode) {
  if (!dateCode || dateCode.length !== 6) return null;
  return new Date(
    2000 + Number(dateCode.slice(0, 2)),
    Number(dateCode.slice(2, 4)) - 1,
    Number(dateCode.slice(4, 6)),
  );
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
  const [timeFilter, setTimeFilter] = useState("all");
  const [completedBoxes, setCompletedBoxes] = useState({ local: [], incoming: [] });
  const [shipmentListBox, setShipmentListBox] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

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

  const selectedTimeFilter = TIME_FILTERS.find((item) => item.id === timeFilter) || TIME_FILTERS[0];
  const normalizedSearch = searchValue.trim().toLowerCase();
  const activeBoxes = useMemo(() => completedBoxes[activeTab].filter((box) => {
    const matchesSearch = !normalizedSearch || [
      box.code,
      box.name,
      box.origin,
      box.destination,
      box.driverName,
    ].some((value) => String(value || "").toLowerCase().includes(normalizedSearch));

    if (!matchesSearch || selectedTimeFilter.days === null) return matchesSearch;

    const completedDate = getCompletedDate(box);
    if (!completedDate) return false;

    const threshold = new Date();
    threshold.setHours(0, 0, 0, 0);
    threshold.setDate(threshold.getDate() - selectedTimeFilter.days);
    return completedDate >= threshold;
  }), [activeTab, completedBoxes, normalizedSearch, selectedTimeFilter.days]);
  const content = TAB_CONTENT[activeTab];

  return (
    <MainLayout navItems={NAV_ITEMS_PIC} greeting={<Greeting />}>
      <main className={`${styles.page} ${styles.historyPage}`}>
        <div className="airmail-stripe airmail-stripe--top d-md-none" />

        <Link to="/pic/boxes2" className={styles.historyBackLink}>
          <ArrowLeft size={16} /> Kembali ke Kelola Box
        </Link>

        <header className={styles.historyHeader}>
          <div className={styles.eyebrow}><CheckCircle2 size={14} /> ARSIP OPERASIONAL</div>
          <h1>Riwayat Box Selesai</h1>
          <p>
            Tinjau box yang prosesnya telah selesai berdasarkan asal pembuatannya.
          </p>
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
              <span>{selectedTimeFilter.label}</span>
              <ChevronDown size={15} />
            </summary>
            <div className={styles.historyTimeMenu}>
              {TIME_FILTERS.map((filter) => (
                <button
                  key={filter.id}
                  type="button"
                  className={timeFilter === filter.id ? styles.historyTimeOptionActive : ""}
                  onClick={(event) => {
                    setTimeFilter(filter.id);
                    event.currentTarget.closest("details")?.removeAttribute("open");
                  }}
                >
                  {filter.label}
                  {timeFilter === filter.id && <CheckCircle2 size={14} />}
                </button>
              ))}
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
              <BoxCard key={box.id} box={box} onClick={setShipmentListBox} />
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
            onClose={() => setShipmentListBox(null)}
            onViewDetail={(box) => {
              setShipmentListBox(null);
              navigate(`/pic/boxes2/${box.id}`);
            }}
          />
        )}
      </main>
    </MainLayout>
  );
}
