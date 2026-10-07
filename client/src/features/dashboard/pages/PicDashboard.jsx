import "./PicDashboard.css";

import {
  Box,
  Boxes,
  Inbox,
  MapPin,
  MapPinned,
  PackagePlus,
  Route,
  Settings,
  Truck,
  Unlock,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";

import PageHeader from "@/components/shared/page-header/PageHeader";
import TrackingSearchModal from "@/components/shared/tracking/TrackingSearchModal";
import MyButton from "@/components/ui/MyButton";
import MySearchField from "@/components/ui/MySearchField";
import MyStatsCard from "@/components/ui/MyStatsCard";
import DashboardSection from "@/features/dashboard/components/DashboardSection";

import PicBoxCard from "../components/pic/PicBoxCard";
import PicBoxEmptyState from "../components/pic/PicBoxEmptyState";
import PicBoxShipmentsModal from "../components/pic/PicBoxShipmentsModal";
import PicCreateBoxModal from "../components/pic/PicCreateBoxModal";
import PicDashboardLoadingSkeleton from "../components/pic/PicDashboardLoadingSkeleton";
import PicDashboardTabs from "../components/pic/PicDashboardTabs";
import PicDriverMonitoringPanel from "../components/pic/PicDriverMonitoringPanel";
import PicLocationSettingsModal from "../components/pic/PicLocationSettingsModal";
import PicSearchModal from "../components/pic/PicSearchModal";
import PicShipmentQueueDrawer from "../components/pic/PicShipmentQueueDrawer";
import {
  picBoxShipmentsDummy,
  picDestinationLocationsDummy,
  picDriverMonitoringDummy,
  picManageDummy,
  picShipmentQueueDummy,
} from "../data/picDashboardDummy";

const PIC_DASHBOARD_TABS = new Set(["location", "incoming", "plotting"]);

export default function PicDashboardPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [isLoading, setIsLoading] = useState(true);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isTrackingOpen, setIsTrackingOpen] = useState(false);
  const [isLocationSettingsOpen, setIsLocationSettingsOpen] = useState(false);
  const [isCreateBoxOpen, setIsCreateBoxOpen] = useState(false);
  const [isQueueOpen, setIsQueueOpen] = useState(false);
  const [selectedBox, setSelectedBox] = useState(null);
  const [openMenuBoxId, setOpenMenuBoxId] = useState(null);
  const requestedTab = searchParams.get("tab");
  const activeTab = PIC_DASHBOARD_TABS.has(requestedTab) ? requestedTab : "location";

  const activeBoxes = picManageDummy.boxes.active;
  const pickedUpBoxes = picManageDummy.boxes.picked_up;
  const completedBoxes = picManageDummy.boxes.completed;
  const incomingBoxes = picManageDummy.incoming.active;
  const openBoxCount = activeBoxes.filter((boxItem) => boxItem.status === "open").length;

  const tabCounts = {
    location: activeBoxes.length + pickedUpBoxes.length,
    incoming: incomingBoxes.length,
    plotting: picDriverMonitoringDummy.summary.active_trips.total,
  };

  const allSearchableBoxes = useMemo(
    () => [...activeBoxes, ...pickedUpBoxes, ...completedBoxes],
    [activeBoxes, completedBoxes, pickedUpBoxes],
  );

  useEffect(() => {
    const animationFrame = window.requestAnimationFrame(() => setIsLoading(false));

    return () => window.cancelAnimationFrame(animationFrame);
  }, []);

  useEffect(() => {
    if (requestedTab === activeTab) {
      return;
    }

    const nextParams = new URLSearchParams(searchParams);
    nextParams.set("tab", activeTab);
    setSearchParams(nextParams, { replace: true });
  }, [activeTab, requestedTab, searchParams, setSearchParams]);

  function handleTabChange(nextTab) {
    setOpenMenuBoxId(null);
    const nextParams = new URLSearchParams(searchParams);
    nextParams.set("tab", nextTab);
    setSearchParams(nextParams);
  }

  function handleBoxMenuToggle(boxId, nextShow) {
    setOpenMenuBoxId((currentBoxId) => {
      if (nextShow) {
        return boxId;
      }

      return currentBoxId === boxId ? null : currentBoxId;
    });
  }

  function handleOpenBox(boxItem) {
    setSelectedBox(boxItem);
  }

  return (
    <div className="pic-dashboard">
      <PageHeader
        title="Dashboard Kelola Box"
        description={
          <span className="pic-dashboard__header-description">
            <MapPin size={15} aria-hidden="true" />
            <strong>{picManageDummy.location.name}</strong>
            <button
              type="button"
              className="pic-dashboard__header-settings-button"
              aria-label="Buka informasi lokasi"
              aria-haspopup="dialog"
              onClick={() => setIsLocationSettingsOpen(true)}
            >
              <Settings size={14} aria-hidden="true" />
            </button>
          </span>
        }
        action={
          <button
            className="pic-dashboard__track-button"
            type="button"
            onClick={() => setIsTrackingOpen(true)}
            aria-haspopup="dialog"
          >
            <MapPinned size={17} aria-hidden="true" />
            <span>Lacak pengiriman</span>
          </button>
        }
      />

      {isLoading ? (
        <PicDashboardLoadingSkeleton showMonitoring={activeTab !== "plotting"} />
      ) : (
        <>
          <PicDashboardTabs activeTab={activeTab} onChange={handleTabChange} counts={tabCounts} />

          <div
            className={`pic-dashboard__workspace${
              activeTab === "plotting" ? " pic-dashboard__workspace--full" : ""
            }`}
          >
            <div className="pic-dashboard__main">
              {activeTab === "location" && (
                <div
                  id="pic-panel-location"
                  className="pic-dashboard__tab-panel"
                  role="tabpanel"
                  aria-labelledby="pic-tab-location"
                >
                  <section className="pic-dashboard__stats" aria-label="Ringkasan box lokasi">
                    <MyStatsCard
                      label="Box Aktif"
                      count={activeBoxes.length}
                      icon={Boxes}
                      variant="primary"
                    />
                    <MyStatsCard
                      label="Box Terbuka"
                      count={openBoxCount}
                      icon={Unlock}
                      variant="info"
                    />
                    <MyStatsCard
                      label="Dalam Perjalanan"
                      count={pickedUpBoxes.length}
                      icon={Truck}
                      variant="warning"
                    />
                  </section>

                  <section className="pic-dashboard__toolbar" aria-label="Filter dan aksi box">
                    <MySearchField
                      className="pic-dashboard__search"
                      label="Cari box atau shipment"
                      showLabel={false}
                      placeholder="Cari kode box atau shipment"
                      value=""
                      readOnly
                      onFocus={() => setIsSearchOpen(true)}
                      aria-haspopup="dialog"
                    />

                    <MyButton
                      color="blue"
                      className="pic-dashboard__create-button"
                      onClick={() => setIsCreateBoxOpen(true)}
                    >
                      <PackagePlus size={21} strokeWidth={2.25} aria-hidden="true" />
                      Buat Box Baru
                    </MyButton>
                  </section>

                  <div className="pic-dashboard__sections">
                    <DashboardSection
                      id="pic-active-box-title"
                      title="Box Operasional"
                      action={
                        <>
                          <button
                            type="button"
                            className="pic-dashboard__queue-button"
                            onClick={() => setIsQueueOpen(true)}
                          >
                            <Inbox size={16} aria-hidden="true" />
                            Antrean Shipment
                            <span>{picShipmentQueueDummy.summary.total}</span>
                          </button>
                          <span className="pic-dashboard__section-count">
                            {activeBoxes.length} box
                          </span>
                        </>
                      }
                    >
                      {activeBoxes.length > 0 ? (
                        <div className="pic-dashboard__box-grid">
                          {activeBoxes.map((boxItem) => (
                            <PicBoxCard
                              key={boxItem.id}
                              box={boxItem}
                              onClick={handleOpenBox}
                              openMenuBoxId={openMenuBoxId}
                              onMenuToggle={handleBoxMenuToggle}
                            />
                          ))}
                        </div>
                      ) : (
                        <PicBoxEmptyState
                          title="Tidak ada box operasional"
                          description="Tidak ada box aktif pada tanggal yang dipilih."
                        />
                      )}
                    </DashboardSection>

                    <DashboardSection
                      id="pic-picked-up-box-title"
                      title="Dalam Perjalanan"
                      action={
                        <span className="pic-dashboard__section-count">
                          {pickedUpBoxes.length} box
                        </span>
                      }
                    >
                      {pickedUpBoxes.length > 0 ? (
                        <div className="pic-dashboard__box-grid">
                          {pickedUpBoxes.map((boxItem) => (
                            <PicBoxCard
                              key={boxItem.id}
                              box={boxItem}
                              onClick={handleOpenBox}
                              openMenuBoxId={openMenuBoxId}
                              onMenuToggle={handleBoxMenuToggle}
                            />
                          ))}
                        </div>
                      ) : (
                        <PicBoxEmptyState
                          title="Belum ada box dalam perjalanan"
                          description="Box yang sudah dibawa driver akan muncul di bagian ini."
                        />
                      )}
                    </DashboardSection>

                    <DashboardSection
                      id="pic-completed-box-title"
                      title="Box Selesai"
                      action={
                        <span className="pic-dashboard__section-count">
                          {completedBoxes.length} box
                        </span>
                      }
                    >
                      {completedBoxes.length > 0 ? (
                        <div className="pic-dashboard__box-grid">
                          {completedBoxes.map((boxItem) => (
                            <PicBoxCard
                              key={boxItem.id}
                              box={boxItem}
                              onClick={handleOpenBox}
                              openMenuBoxId={openMenuBoxId}
                              onMenuToggle={handleBoxMenuToggle}
                            />
                          ))}
                        </div>
                      ) : (
                        <PicBoxEmptyState
                          title="Belum ada box selesai hari ini"
                          description="Untuk melihat riwayat box hari sebelumnya, silakan kunjungi menu Riwayat Box"
                        />
                      )}
                    </DashboardSection>
                  </div>
                </div>
              )}

              {activeTab === "incoming" && (
                <div
                  id="pic-panel-incoming"
                  className="pic-dashboard__tab-panel"
                  role="tabpanel"
                  aria-labelledby="pic-tab-incoming"
                >
                  <DashboardSection
                    id="pic-incoming-box-title"
                    title="Box Masuk"
                    action={
                      <span className="pic-dashboard__section-count">
                        {incomingBoxes.length} box
                      </span>
                    }
                  >
                    {incomingBoxes.length > 0 ? (
                      <div className="pic-dashboard__box-grid">
                        {incomingBoxes.map((trip) => (
                          <PicBoxCard
                            key={trip.id}
                            box={trip}
                            incoming
                            onClick={handleOpenBox}
                            openMenuBoxId={openMenuBoxId}
                            onMenuToggle={handleBoxMenuToggle}
                          />
                        ))}
                      </div>
                    ) : (
                      <PicBoxEmptyState
                        title="Belum ada box masuk"
                        description="Box yang menuju lokasi Anda akan tampil di bagian ini."
                      />
                    )}
                  </DashboardSection>
                </div>
              )}

              {activeTab === "plotting" && (
                <div
                  id="pic-panel-plotting"
                  className="pic-dashboard__tab-panel"
                  role="tabpanel"
                  aria-labelledby="pic-tab-plotting"
                >
                  <DashboardSection id="pic-plotting-title" icon={Route} title="Plotting Driver">
                    <div className="pic-dashboard__plotting">
                      {picDriverMonitoringDummy.drivers.map((driver) => (
                        <article key={driver.id} className="pic-dashboard__plotting-driver">
                          <header>
                            <div>
                              <strong>{driver.name}</strong>
                              <span>
                                {driver.status === "available"
                                  ? "Belum memiliki trip aktif"
                                  : `${driver.active_trip_count} trip aktif`}
                              </span>
                            </div>
                            <span
                              className={`pic-dashboard__driver-status pic-dashboard__driver-status--${driver.status}`}
                            >
                              {driver.status === "available" ? "Tersedia" : "Bertugas"}
                            </span>
                          </header>

                          {driver.active_trips.length > 0 ? (
                            driver.active_trips.map((trip) => (
                              <div key={trip.id} className="pic-dashboard__plotting-box">
                                <Box size={17} aria-hidden="true" />
                                <div>
                                  <strong>{trip.box.code}</strong>
                                  <span>{trip.to_location.name}</span>
                                </div>
                              </div>
                            ))
                          ) : (
                            <button type="button" className="pic-dashboard__plotting-empty">
                              <PackagePlus size={16} aria-hidden="true" />
                              Tempatkan Box
                            </button>
                          )}
                        </article>
                      ))}
                    </div>
                  </DashboardSection>
                </div>
              )}
            </div>

            {activeTab !== "plotting" && (
              <aside
                className="pic-dashboard__aside"
                aria-label={`Monitoring drivers ${picManageDummy.location.code}`}
              >
                <DashboardSection
                  id="pic-driver-monitoring-title"
                  title={`Monitoring driver (${picManageDummy.location.code}L)`}
                >
                  <PicDriverMonitoringPanel
                    data={picDriverMonitoringDummy}
                    onViewBox={handleOpenBox}
                  />
                </DashboardSection>
              </aside>
            )}
          </div>
        </>
      )}

      {isSearchOpen && (
        <PicSearchModal
          boxes={allSearchableBoxes}
          queue={picShipmentQueueDummy}
          onClose={() => setIsSearchOpen(false)}
        />
      )}
      {isLocationSettingsOpen && (
        <PicLocationSettingsModal
          location={picManageDummy.location}
          onClose={() => setIsLocationSettingsOpen(false)}
        />
      )}
      {isCreateBoxOpen && (
        <PicCreateBoxModal
          locations={picDestinationLocationsDummy}
          onClose={() => setIsCreateBoxOpen(false)}
          onSubmit={() => setIsCreateBoxOpen(false)}
        />
      )}
      {isTrackingOpen && (
        <TrackingSearchModal initialCode="" onClose={() => setIsTrackingOpen(false)} />
      )}
      {isQueueOpen && (
        <PicShipmentQueueDrawer
          queue={picShipmentQueueDummy}
          boxes={activeBoxes}
          onClose={() => setIsQueueOpen(false)}
        />
      )}
      {selectedBox && (
        <PicBoxShipmentsModal
          data={{
            ...picBoxShipmentsDummy,
            box: {
              ...picBoxShipmentsDummy.box,
              ...selectedBox,
            },
          }}
          onClose={() => setSelectedBox(null)}
        />
      )}
    </div>
  );
}
