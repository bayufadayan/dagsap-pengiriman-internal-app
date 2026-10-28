import "./PicDashboardPage.css";

import { MapPin, MapPinned, Settings } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";

import PageHeader from "@/components/shared/page-header/PageHeader";
import TrackingSearchModal from "@/components/shared/tracking/TrackingSearchModal";
import DashboardSection from "@/features/dashboard/components/DashboardSection";
import { updateLocation } from "@/features/locations/api/locationApi";

import {
  addPicBoxShipments,
  assignPicBoxDriver,
  cancelPicBoxDriverAssignment,
  createPicBox,
  deletePicBox,
  emptyPicBox,
  getPicBoxShipments,
  getPicDriverMonitoring,
  getPicManageData,
  getPicShipmentQueue,
  lockPicBox,
  removePicBoxShipments,
  unlockPicBox,
  updatePicBoxDetails,
} from "../api/picDashboardApi";
import PicAssignDriverModal from "../components/pic/PicAssignDriverModal";
import PicBoxActionConfirmModal from "../components/pic/PicBoxActionConfirmModal";
import PicBoxShipmentsModal from "../components/pic/PicBoxShipmentsModal";
import PicCreateBoxModal from "../components/pic/PicCreateBoxModal";
import PicDashboardErrorState from "../components/pic/PicDashboardErrorState";
import PicDashboardLoadingSkeleton from "../components/pic/PicDashboardLoadingSkeleton";
import PicDashboardTabs from "../components/pic/PicDashboardTabs";
import PicDriverMonitoringPanel from "../components/pic/PicDriverMonitoringPanel";
import PicEditBoxDestinationModal from "../components/pic/PicEditBoxDestinationModal";
import PicEditBoxNameModal from "../components/pic/PicEditBoxNameModal";
import PicIncomingTab from "../components/pic/PicIncomingTab";
import PicIncomingWorkflowModal from "../components/pic/PicIncomingWorkflowModal";
import PicLocationSettingsModal from "../components/pic/PicLocationSettingsModal";
import PicLocationTab from "../components/pic/PicLocationTab";
import PicPlottingTab from "../components/pic/PicPlottingTab";
import PicSearchModal from "../components/pic/PicSearchModal";
import PicShipmentQueueDrawer from "../components/pic/PicShipmentQueueDrawer";
import { fetchPicDashboardData } from "../service/picDashboardService";

const PIC_DASHBOARD_TABS = new Set(["location", "incoming", "plotting"]);

export default function PicDashboardPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [isLoading, setIsLoading] = useState(true);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isTrackingOpen, setIsTrackingOpen] = useState(false);
  const [isLocationSettingsOpen, setIsLocationSettingsOpen] = useState(false);
  const [isCreateBoxOpen, setIsCreateBoxOpen] = useState(false);
  const [isQueueOpen, setIsQueueOpen] = useState(false);
  const [queueTargetBoxId, setQueueTargetBoxId] = useState("");
  const [selectedBox, setSelectedBox] = useState(null);
  const [incomingSelectedTrip, setIncomingSelectedTrip] = useState(null);
  const [workflowIncomingTrip, setWorkflowIncomingTrip] = useState(null);
  const [boxAction, setBoxAction] = useState(null);
  const [assignmentBox, setAssignmentBox] = useState(null);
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
  const shipmentQueueData = useMemo(() => {
    const queue = dashboardData?.shipmentQueue;
    if (!queue) return queue;

    return {
      ...queue,
      ready_for_box: [...(queue.ready_for_box ?? [])].sort(
        (a, b) => new Date(b.updated_at || b.created_at) - new Date(a.updated_at || a.created_at),
      ),
      ready_to_receive: [...(queue.ready_to_receive ?? [])].sort(
        (a, b) => new Date(b.updated_at || b.created_at) - new Date(a.updated_at || a.created_at),
      ),
    };
  }, [dashboardData?.shipmentQueue]);
  console.log(shipmentQueueData);
  const location = manageData?.location;
  const activeBoxes = manageData?.boxes.active;
  const pickedUpBoxes = manageData?.boxes.picked_up;
  const arrivedBoxes = manageData?.boxes.arrived;
  const completedBoxes = useMemo(
    () =>
      [...(manageData?.boxes.completed ?? [])].sort(
        (a, b) => new Date(b.updated_at) - new Date(a.updated_at),
      ),
    [manageData?.boxes.completed],
  );
  const incomingBoxes = manageData?.incoming.active;
  const completedIncomingBoxes = manageData?.incoming.completed;
  const openBoxes = useMemo(
    () => activeBoxes?.filter((boxItem) => boxItem.status === "open") ?? [],
    [activeBoxes],
  );

  const tabCounts = {
    location: (activeBoxes?.length ?? 0) + (pickedUpBoxes?.length ?? 0),
    incoming: incomingBoxes?.length ?? 0,
    plotting: driverMonitoringData?.summary?.active_trips?.total ?? 0,
  };

  const allSearchableBoxes = useMemo(
    () =>
      [
        ...(activeBoxes ?? []),
        ...(pickedUpBoxes ?? []),
        ...(arrivedBoxes ?? []),
        ...(completedBoxes ?? []),
      ].sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at)),
    [activeBoxes, pickedUpBoxes, arrivedBoxes, completedBoxes],
  );

  useEffect(() => {
    const controller = new AbortController();

    async function loadDashboard() {
      try {
        setIsLoading(true);
        setDashboardError("");

        const data = await fetchPicDashboardData({ signal: controller.signal });

        if (!controller.signal.aborted) {
          setDashboardData(data);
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
    setIncomingSelectedTrip(null);
    setOpenMenuBoxId(null);
    setBoxShipmentsState({ data: null, isLoading: true, errorMessage: "" });
    setSelectedBox(boxItem);
  }

  function handleOpenIncomingBox(trip, boxItem) {
    handleOpenBox(boxItem);
    setIncomingSelectedTrip(trip);
  }

  function handleCloseBoxShipments() {
    setIncomingSelectedTrip(null);
    setSelectedBox(null);
    setBoxShipmentsState({ data: null, isLoading: false, errorMessage: "" });
  }

  function handleEditBoxDestination(boxItem) {
    setOpenMenuBoxId(null);
    setBoxAction({ type: "destination", box: boxItem });
  }

  function handleOpenQueue(boxItem) {
    setOpenMenuBoxId(null);
    setQueueTargetBoxId(boxItem?.id ?? "");
    setIsQueueOpen(true);
  }

  function handleCloseQueue() {
    setIsQueueOpen(false);
    setQueueTargetBoxId("");
  }

  function handleBoxAction(type, boxItem) {
    setOpenMenuBoxId(null);
    setBoxAction({ type, box: boxItem });
  }

  function handleOpenDriverAssignment(boxItem) {
    setOpenMenuBoxId(null);
    setAssignmentBox(boxItem);
  }

  async function refreshDashboardAfterBoxMutation(request) {
    await request();
    setBoxAction(null);

    try {
      const data = await fetchPicDashboardData();
      setDashboardData(data);
    } catch {
      setDashboardRetryCount((current) => current + 1);
    }
  }

  async function handleUpdateBoxDetails(boxId, payload) {
    await refreshDashboardAfterBoxMutation(() => updatePicBoxDetails(boxId, payload));
  }

  async function handleConfirmBoxAction(action, boxItem) {
    const actionRequests = {
      lock: () => lockPicBox(boxItem.id),
      unlock: () => unlockPicBox(boxItem.id),
      empty: () => emptyPicBox(boxItem.id),
      delete: () => deletePicBox(boxItem.id),
      cancel_assignment: () => cancelPicBoxDriverAssignment(boxItem.id),
    };
    const request = actionRequests[action];

    if (!request) {
      throw new Error("Aksi box tidak dikenali.");
    }

    await refreshDashboardAfterBoxMutation(request);
  }

  async function handleAssignDriver({ boxId, driverId, kenekId, toLocationId }) {
    await assignPicBoxDriver(boxId, {
      driverId,
      kenekId,
      toLocationId,
    });
    setAssignmentBox(null);

    try {
      const data = await fetchPicDashboardData();
      setDashboardData(data);
    } catch {
      setDashboardRetryCount((current) => current + 1);
    }
  }

  async function handleAddShipmentsToBox({ boxId, shipmentIds }) {
    await addPicBoxShipments(boxId, shipmentIds);
    handleCloseQueue();

    try {
      const data = await fetchPicDashboardData();
      setDashboardData(data);
    } catch {
      setDashboardRetryCount((current) => current + 1);
    }
  }

  async function handleCreateBox(payload) {
    const createdBox = await createPicBox(payload);

    try {
      const manage = await getPicManageData();

      setDashboardData((current) => ({ ...current, manage }));
    } catch {
      setDashboardData((current) => ({
        ...current,
        manage: {
          ...current.manage,
          boxes: {
            ...current.manage.boxes,
            active: [...current.manage.boxes.active, createdBox],
          },
        },
      }));
    }

    setIsCreateBoxOpen(false);
  }

  async function handleRemoveShipmentFromBox({ boxId, shipmentId }) {
    await removePicBoxShipments(boxId, [shipmentId]);

    setBoxShipmentsState((current) => ({
      ...current,
      data: current.data
        ? {
            ...current.data,
            shipments: current.data.shipments.filter((shipment) => shipment.id !== shipmentId),
          }
        : current.data,
    }));

    try {
      const data = await fetchPicDashboardData();
      setDashboardData(data);
    } catch {
      setDashboardRetryCount((current) => current + 1);
    }
  }

  function handleManageIncoming(trip) {
    if (trip.trip_state !== "arrived") {
      return;
    }

    setOpenMenuBoxId(null);
    setWorkflowIncomingTrip(trip);
  }

  async function handleIncomingMutationSuccess() {
    try {
      const data = await fetchPicDashboardData();
      setDashboardData(data);
      if (
        data.manage.incoming.completed.some((trip) => trip.box.id === workflowIncomingTrip?.box.id)
      ) {
        setWorkflowIncomingTrip(null);
      }
    } catch {
      setDashboardRetryCount((current) => current + 1);
    }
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
                <PicLocationTab
                  activeBoxes={activeBoxes}
                  pickedUpBoxes={pickedUpBoxes}
                  arrivedBoxes={arrivedBoxes}
                  completedBoxes={completedBoxes}
                  shipmentQueueTotal={shipmentQueueData.summary.total}
                  openMenuBoxId={openMenuBoxId}
                  onMenuToggle={handleBoxMenuToggle}
                  onOpenBox={handleOpenBox}
                  onOpenSearch={() => setIsSearchOpen(true)}
                  onCreateBox={() => setIsCreateBoxOpen(true)}
                  onOpenQueue={handleOpenQueue}
                  onEditDestination={handleEditBoxDestination}
                  onBoxAction={handleBoxAction}
                  onAddShipment={handleOpenQueue}
                  onAssignDriver={handleOpenDriverAssignment}
                  canEditDestination={location.pickup_method === "pic_assigned"}
                  canManageDriverAssignment={location.pickup_method === "pic_assigned"}
                />
              )}

              {activeTab === "incoming" && (
                <PicIncomingTab
                  incomingBoxes={incomingBoxes}
                  completedIncomingBoxes={completedIncomingBoxes}
                  openMenuBoxId={openMenuBoxId}
                  onMenuToggle={handleBoxMenuToggle}
                  onOpenBox={handleOpenIncomingBox}
                  onManageIncoming={handleManageIncoming}
                />
              )}

              {activeTab === "plotting" && (
                <PicPlottingTab driverMonitoring={driverMonitoringData} />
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
          originLocationId={location.id}
          pickupMethod={location.pickup_method}
          onClose={() => setIsCreateBoxOpen(false)}
          onSubmit={handleCreateBox}
        />
      )}
      {boxAction?.type === "rename" && (
        <PicEditBoxNameModal
          box={boxAction.box}
          onClose={() => setBoxAction(null)}
          onSubmit={handleUpdateBoxDetails}
        />
      )}
      {boxAction?.type === "destination" && location && (
        <PicEditBoxDestinationModal
          box={boxAction.box}
          originLocationId={location.id}
          onClose={() => setBoxAction(null)}
          onSubmit={handleUpdateBoxDetails}
        />
      )}
      {["lock", "unlock", "empty", "delete", "cancel_assignment"].includes(boxAction?.type) && (
        <PicBoxActionConfirmModal
          action={boxAction.type}
          box={boxAction.box}
          onClose={() => setBoxAction(null)}
          onConfirm={handleConfirmBoxAction}
        />
      )}
      {assignmentBox && (
        <PicAssignDriverModal
          box={assignmentBox}
          monitoredDrivers={driverMonitoringData?.drivers ?? []}
          onClose={() => setAssignmentBox(null)}
          onSubmit={handleAssignDriver}
        />
      )}
      {isTrackingOpen && (
        <TrackingSearchModal initialCode="" onClose={() => setIsTrackingOpen(false)} />
      )}
      {isQueueOpen && (
        <PicShipmentQueueDrawer
          queue={shipmentQueueData}
          boxes={openBoxes}
          initialTargetBoxId={queueTargetBoxId}
          onClose={handleCloseQueue}
          onSubmit={handleAddShipmentsToBox}
        />
      )}
      {selectedBox && (
        <PicBoxShipmentsModal
          box={selectedBox}
          data={boxShipmentsState.data}
          isLoading={boxShipmentsState.isLoading}
          errorMessage={boxShipmentsState.errorMessage}
          onRemoveShipment={handleRemoveShipmentFromBox}
          onRetry={() => setBoxShipmentsRetryCount((current) => current + 1)}
          onClose={handleCloseBoxShipments}
          incomingTrip={incomingSelectedTrip}
        />
      )}
      {workflowIncomingTrip && location && (
        <PicIncomingWorkflowModal
          box={workflowIncomingTrip.box}
          location={location}
          onSuccess={handleIncomingMutationSuccess}
          onClose={() => setWorkflowIncomingTrip(null)}
        />
      )}
    </div>
  );
}
