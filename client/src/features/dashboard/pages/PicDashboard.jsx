import "./PicDashboard.css";

import {
  Box,
  Boxes,
  CheckCircle2,
  Inbox,
  MapPin,
  MapPinned,
  PackageOpen,
  PackagePlus,
  Route,
  Settings,
  Truck,
  Unlock,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import PageHeader from "@/components/shared/page-header/PageHeader";
import TrackingSearchModal from "@/components/shared/tracking/TrackingSearchModal";
import MyButton from "@/components/ui/MyButton";
import MySearchField from "@/components/ui/MySearchField";
import MyStatsCard from "@/components/ui/MyStatsCard";
import DashboardSection from "@/features/dashboard/components/DashboardSection";

import PicBoxCard from "../components/pic/PicBoxCard";
import PicDashboardLoadingSkeleton from "../components/pic/PicDashboardLoadingSkeleton";
import { PicBoxShipmentsModal, PicSearchModal } from "../components/pic/PicDashboardModals";
import PicDashboardTabs from "../components/pic/PicDashboardTabs";
import PicDriverMonitoringPanel from "../components/pic/PicDriverMonitoringPanel";
import PicShipmentQueueDrawer from "../components/pic/PicShipmentQueueDrawer";
import {
  picBoxShipmentsDummy,
  picDriverMonitoringDummy,
  picManageDummy,
  picShipmentQueueDummy,
} from "../data/picDashboardDummy";

function PicBoxEmptyState({ title, description }) {
  return (
    <div className="pic-dashboard__empty" role="status">
      <span className="pic-dashboard__empty-icon" aria-hidden="true">
        <Box size={22} />
      </span>

      <div>
        <strong>{title}</strong>
        <span>{description}</span>
      </div>
    </div>
  );
}

function PicSectionCount({ count }) {
  return <span className="pic-dashboard__section-count">{count} box</span>;
}

export default function PicDashboardPage() {
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("location");
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isTrackingOpen, setIsTrackingOpen] = useState(false);
  const [isQueueOpen, setIsQueueOpen] = useState(false);
  const [selectedBox, setSelectedBox] = useState(null);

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

  function handleOpenBox(boxItem) {
    setSelectedBox(boxItem);
  }

  return (
    <div className="pic-dashboard">
      <PageHeader
        title="Kelola Box"
        description={
          <span className="pic-dashboard__header-description">
            <MapPin size={15} aria-hidden="true" />
            <strong>{picManageDummy.location.name}</strong>
            <button className="pic-dashboard__header-settings-button">
              <Settings size={16} />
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
        <PicDashboardLoadingSkeleton />
      ) : (
        <>
          <PicDashboardTabs activeTab={activeTab} onChange={setActiveTab} counts={tabCounts} />

          <div className="pic-dashboard__workspace">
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
                      onClick={() => {}}
                    >
                      <PackagePlus size={18} aria-hidden="true" />
                      Buat Box Baru
                    </MyButton>
                  </section>

                  <div className="pic-dashboard__sections">
                    <DashboardSection
                      id="pic-active-box-title"
                      title="Box Operasional"
                      action={
                        <div className="pic-dashboard__section-actions">
                          <button
                            type="button"
                            className="pic-dashboard__queue-button"
                            onClick={() => setIsQueueOpen(true)}
                          >
                            <Inbox size={16} aria-hidden="true" />
                            Antrean Shipment
                            <span>{picShipmentQueueDummy.summary.total}</span>
                          </button>
                          <PicSectionCount count={activeBoxes.length} />
                        </div>
                      }
                    >
                      {activeBoxes.length > 0 ? (
                        <div className="pic-dashboard__box-grid">
                          {activeBoxes.map((boxItem) => (
                            <PicBoxCard key={boxItem.id} box={boxItem} onClick={handleOpenBox} />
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
                      action={<PicSectionCount count={pickedUpBoxes.length} />}
                    >
                      {pickedUpBoxes.length > 0 ? (
                        <div className="pic-dashboard__box-grid">
                          {pickedUpBoxes.map((boxItem) => (
                            <PicBoxCard key={boxItem.id} box={boxItem} onClick={handleOpenBox} />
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
                      icon={CheckCircle2}
                      title="Box Selesai"
                      action={<PicSectionCount count={completedBoxes.length} />}
                    >
                      {completedBoxes.length > 0 ? (
                        <div className="pic-dashboard__box-grid">
                          {completedBoxes.map((boxItem) => (
                            <PicBoxCard key={boxItem.id} box={boxItem} onClick={handleOpenBox} />
                          ))}
                        </div>
                      ) : (
                        <PicBoxEmptyState
                          title="Belum ada box selesai"
                          description="Riwayat box yang telah selesai akan tampil di sini."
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
                    icon={PackageOpen}
                    title="Box Masuk"
                    action={<PicSectionCount count={incomingBoxes.length} />}
                  >
                    {incomingBoxes.length > 0 ? (
                      <div className="pic-dashboard__box-grid">
                        {incomingBoxes.map((trip) => (
                          <PicBoxCard key={trip.id} box={trip} incoming onClick={handleOpenBox} />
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

            <aside className="pic-dashboard__aside" aria-label="Monitoring driver">
              <DashboardSection id="pic-driver-monitoring-title" title="Monitoring Driver">
                <PicDriverMonitoringPanel data={picDriverMonitoringDummy} />
              </DashboardSection>
            </aside>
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
