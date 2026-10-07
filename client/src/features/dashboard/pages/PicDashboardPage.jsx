import "./PicDashboardPage.css";

import {
  Box,
  Boxes,
  History,
  Inbox,
  MapPin,
  MapPinned,
  PackagePlus,
  Plus,
  Route,
  Settings,
  Truck,
  Unlock,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";

import PageHeader from "@/components/shared/page-header/PageHeader";
import TrackingSearchModal from "@/components/shared/tracking/TrackingSearchModal";
import MyButton from "@/components/ui/MyButton";
import MySearchField from "@/components/ui/MySearchField";
import MyStatsCard from "@/components/ui/MyStatsCard";
import DashboardSection from "@/features/dashboard/components/DashboardSection";
import { updateLocation } from "@/features/locations/api/locationApi";

import {
  getPicBoxShipments,
  getPicDriverMonitoring,
  getPicManageData,
  getPicShipmentQueue,
} from "../api/picDashboardApi";
import PicBoxCard from "../components/pic/PicBoxCard";
import PicBoxEmptyState from "../components/pic/PicBoxEmptyState";
import PicBoxShipmentsModal from "../components/pic/PicBoxShipmentsModal";
import PicCreateBoxModal from "../components/pic/PicCreateBoxModal";
import PicDashboardErrorState from "../components/pic/PicDashboardErrorState";
import PicDashboardLoadingSkeleton from "../components/pic/PicDashboardLoadingSkeleton";
import PicDashboardTabs from "../components/pic/PicDashboardTabs";
import PicDriverMonitoringPanel from "../components/pic/PicDriverMonitoringPanel";
import PicLocationSettingsModal from "../components/pic/PicLocationSettingsModal";
import PicSearchModal from "../components/pic/PicSearchModal";
import PicShipmentQueueDrawer from "../components/pic/PicShipmentQueueDrawer";

const PIC_DASHBOARD_TABS = new Set(["location", "incoming", "plotting"]);
const EMPTY_LIST = [];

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
  const [dashboardData, setDashboardData] = useState(null);
  const [dashboardError, setDashboardError] = useState("");
  const [dashboardRetryCount, setDashboardRetryCount] = useState(0);
  const [boxShipmentsRetryCount, setBoxShipmentsRetryCount] = useState(0);
  const [boxShipmentsState, setBoxShipmentsState] = useState({
    data: null,
    isLoading: false,
    errorMessage: "",
  });
  const requestedTab = searchParams.get("tab");
  const activeTab = PIC_DASHBOARD_TABS.has(requestedTab) ? requestedTab : "location";

  const manageData = dashboardData?.manage;
  const driverMonitoringData = dashboardData?.driverMonitoring;
  const shipmentQueueData = dashboardData?.shipmentQueue;
  const location = manageData?.location;
  const activeBoxes = manageData?.boxes.active ?? EMPTY_LIST;
  const pickedUpBoxes = manageData?.boxes.picked_up ?? EMPTY_LIST;
  const completedBoxes = manageData?.boxes.completed ?? EMPTY_LIST;
  const incomingBoxes = manageData?.incoming.active ?? EMPTY_LIST;
  const openBoxCount = activeBoxes.filter((boxItem) => boxItem.status === "open").length;

  const tabCounts = {
    location: activeBoxes.length + pickedUpBoxes.length,
    incoming: incomingBoxes.length,
    plotting: driverMonitoringData?.summary.active_trips.total ?? 0,
  };

  const allSearchableBoxes = useMemo(
    () => [...activeBoxes, ...pickedUpBoxes, ...completedBoxes],
    [activeBoxes, completedBoxes, pickedUpBoxes],
  );

  const destinationLocations = useMemo(() => {
    const locationsById = new Map();

    for (const boxItem of allSearchableBoxes) {
      const destination = boxItem.destination_location;

      if (destination?.id) {
        locationsById.set(destination.id, destination);
      }
    }

    return [...locationsById.values()];
  }, [allSearchableBoxes]);

  useEffect(() => {
    const controller = new AbortController();

    async function loadDashboard() {
      try {
        setIsLoading(true);
        setDashboardError("");

        const [manage, driverMonitoring, shipmentQueue] = await Promise.all([
          getPicManageData({ signal: controller.signal }),
          getPicDriverMonitoring({ signal: controller.signal }),
          getPicShipmentQueue({ signal: controller.signal }),
        ]);

        if (!controller.signal.aborted) {
          setDashboardData({ manage, driverMonitoring, shipmentQueue });
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          setDashboardError(
            error.response?.data?.message ??
              "Data dashboard PIC gagal dimuat. Periksa koneksi Anda.",
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }

    loadDashboard();

    return () => controller.abort();
  }, [dashboardRetryCount]);

  useEffect(() => {
    if (!selectedBox) {
      return undefined;
    }

    const controller = new AbortController();

    async function loadBoxShipments() {
      try {
        setBoxShipmentsState({ data: null, isLoading: true, errorMessage: "" });

        const data = await getPicBoxShipments(selectedBox.id, selectedBox.status !== "completed", {
          signal: controller.signal,
        });

        if (!controller.signal.aborted) {
          setBoxShipmentsState({ data, isLoading: false, errorMessage: "" });
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          setBoxShipmentsState({
            data: null,
            isLoading: false,
            errorMessage:
              error.response?.data?.message ?? "Daftar shipment box gagal dimuat. Coba lagi.",
          });
        }
      }
    }

    loadBoxShipments();

    return () => controller.abort();
  }, [boxShipmentsRetryCount, selectedBox]);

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
    setOpenMenuBoxId(null);
    setBoxShipmentsState({ data: null, isLoading: true, errorMessage: "" });
    setSelectedBox(boxItem);
  }

  function handleCloseBoxShipments() {
    setSelectedBox(null);
    setBoxShipmentsState({ data: null, isLoading: false, errorMessage: "" });
  }

  async function handleUpdateLocation(payload) {
    const updatedLocation = await updateLocation(location.id, payload);

    try {
      const [manage, driverMonitoring, shipmentQueue] = await Promise.all([
        getPicManageData(),
        getPicDriverMonitoring(),
        getPicShipmentQueue(),
      ]);

      setDashboardData({ manage, driverMonitoring, shipmentQueue });
    } catch {
      setDashboardData((current) => ({
        ...current,
        manage: {
          ...current.manage,
          location: {
            ...current.manage.location,
            ...updatedLocation,
          },
        },
        driverMonitoring: {
          ...current.driverMonitoring,
          location: {
            ...current.driverMonitoring.location,
            id: updatedLocation.id,
            code: updatedLocation.code,
            name: updatedLocation.name,
          },
        },
        shipmentQueue: {
          ...current.shipmentQueue,
          location: {
            ...current.shipmentQueue.location,
            id: updatedLocation.id,
            code: updatedLocation.code,
            name: updatedLocation.name,
          },
        },
      }));

      throw new Error(
        "Lokasi sudah tersimpan, tetapi data dashboard gagal dimuat ulang. Coba muat ulang halaman.",
      );
    }

    setIsLocationSettingsOpen(false);
  }

  return (
    <div className="pic-dashboard">
      <PageHeader
        title="Dashboard Kelola Box"
        description={
          <span className="pic-dashboard__header-description">
            <MapPin size={15} aria-hidden="true" />
            <strong>
              {location?.name ?? (dashboardError ? "Lokasi tidak tersedia" : "Memuat lokasi...")}
            </strong>
            {location && (
              <button
                type="button"
                className="pic-dashboard__header-settings-button"
                aria-label="Buka informasi lokasi"
                aria-haspopup="dialog"
                onClick={() => setIsLocationSettingsOpen(true)}
              >
                <Settings size={14} aria-hidden="true" />
              </button>
            )}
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
      ) : dashboardError ? (
        <PicDashboardErrorState
          message={dashboardError}
          onRetry={() => setDashboardRetryCount((current) => current + 1)}
        />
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
                            <span>{shipmentQueueData.summary.total}</span>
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
                          description="Tidak ada box aktif."
                        >
                          <button
                            className="pic-dashboard__cta"
                            onClick={() => setIsCreateBoxOpen(true)}
                          >
                            <Plus size={14} strokeWidth={3} />
                            Buat Box Baru
                          </button>
                        </PicBoxEmptyState>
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
                          description={
                            "Untuk melihat riwayat box hari sebelumnya, silakan kunjungi menu " +
                            "Riwayat Box"
                          }
                        >
                          <Link
                            className="pic-dashboard__cta pic-dashboard__cta--completed"
                            onClick={() => setIsCreateBoxOpen(true)}
                            to={"/boxes/history"}
                          >
                            <History size={14} strokeWidth={3} />
                            Riwayat Box
                          </Link>
                        </PicBoxEmptyState>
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
                    {driverMonitoringData.drivers.length > 0 ? (
                      <div className="pic-dashboard__plotting">
                        {driverMonitoringData.drivers.map((driver) => (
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
                                className={
                                  "pic-dashboard__driver-status " +
                                  `pic-dashboard__driver-status--${driver.status}`
                                }
                              >
                                {driver.status === "available" ? "Tersedia" : "Bertugas"}
                              </span>
                            </header>

                            {driver.active_trips.length > 0 ? (
                              driver.active_trips.map((trip) => (
                                <div key={trip.id} className="pic-dashboard__plotting-box">
                                  <Box size={17} aria-hidden="true" />
                                  <div>
                                    <strong>{trip.box?.code ?? "Box tidak tersedia"}</strong>
                                    <span>{trip.to_location?.name ?? "Tujuan tidak tersedia"}</span>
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
                    ) : (
                      <PicBoxEmptyState
                        title="Belum ada driver aktif"
                        description="Driver aktif di lokasi Anda akan tampil di bagian ini."
                      />
                    )}
                  </DashboardSection>
                </div>
              )}
            </div>

            {activeTab !== "plotting" && (
              <aside
                className="pic-dashboard__aside"
                aria-label={`Monitoring driver ${location?.code ?? "lokasi"}`}
              >
                <DashboardSection
                  id="pic-driver-monitoring-title"
                  title={`Monitoring driver (${location?.code ?? "-"})`}
                >
                  <PicDriverMonitoringPanel data={driverMonitoringData} onViewBox={handleOpenBox} />
                </DashboardSection>
              </aside>
            )}
          </div>
        </>
      )}

      {isSearchOpen && (
        <PicSearchModal
          boxes={allSearchableBoxes}
          queue={shipmentQueueData}
          onClose={() => setIsSearchOpen(false)}
        />
      )}
      {isLocationSettingsOpen && location && (
        <PicLocationSettingsModal
          location={location}
          onSubmit={handleUpdateLocation}
          onClose={() => setIsLocationSettingsOpen(false)}
        />
      )}
      {isCreateBoxOpen && (
        <PicCreateBoxModal
          locations={destinationLocations}
          onClose={() => setIsCreateBoxOpen(false)}
          onSubmit={() => setIsCreateBoxOpen(false)}
        />
      )}
      {isTrackingOpen && (
        <TrackingSearchModal initialCode="" onClose={() => setIsTrackingOpen(false)} />
      )}
      {isQueueOpen && (
        <PicShipmentQueueDrawer
          queue={shipmentQueueData}
          boxes={activeBoxes}
          onClose={() => setIsQueueOpen(false)}
        />
      )}
      {selectedBox && (
        <PicBoxShipmentsModal
          box={selectedBox}
          data={boxShipmentsState.data}
          isLoading={boxShipmentsState.isLoading}
          errorMessage={boxShipmentsState.errorMessage}
          onRetry={() => setBoxShipmentsRetryCount((current) => current + 1)}
          onClose={handleCloseBoxShipments}
        />
      )}
    </div>
  );
}
