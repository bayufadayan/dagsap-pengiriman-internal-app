import { CheckCircle2, Clock3, MapPin, PackageSearch } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import Greeting from "@/features/dashboard/components/Greeting";
import MainLayout from "@/layouts/MainLayout";
import { NAV_ITEMS_PIC } from "@/lib/constants/navPic";
import useAuthStore from "@/stores/authStore";

import {
  addShipmentToBoxRequest,
  getShipmentBoxQueueRequest,
  updateBoxNameRequest,
} from "./api/manageBoxApi";
import DriverRoster from "./components/DriverRoster";
import ManageBoxTabs from "./components/ManageBoxTabs";
import {
  BoxShipmentListModal,
  BoxSummaryModal,
  DriverAssignmentModal,
  RenameBoxModal,
} from "./components/ManageBoxModals";
import { IncomingPanel, LocationPanel, PlottingPanel } from "./components/ManageBoxPanels";
import PlottingSidebar from "./components/PlottingSidebar";
import ShipmentDrawer from "./components/ShipmentDrawer";
import {
  DRIVERS,
  INITIAL_PLOTTING,
  PLOTTING_BOXES,
} from "./manageBoxData";
import {
  getLocationBoxGroups,
  resolvePicLocationId,
  resolvePicLocationName,
} from "./manageLocationBoxesApi";
import { getIncomingBoxGroups } from "./manageIncomingBoxesApi";
import { normalizeShipmentQueue } from "./utils/shipmentQueue";
import styles from "./PicManageBoxPage.module.css";

const EMPTY_LOCATION_BOXES = { active: [], pickedUp: [], completed: [] };
const EMPTY_INCOMING_BOXES = { arriving: [], completed: [] };
const EMPTY_SHIPMENT_QUEUE = { readyForBox: [], readyToReceive: [] };

function Toast({ toast, onClose }) {
  if (!toast) return null;

  return (
    <div className={styles.toast} role="status">
      <span><CheckCircle2 size={18} /></span>
      <div><strong>{toast.title}</strong><p>{toast.message}</p></div>
      <button type="button" onClick={onClose} aria-label="Tutup notifikasi">×</button>
    </div>
  );
}

export default function PicManageBoxPage() {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const locationId = resolvePicLocationId(user);
  const locationName = resolvePicLocationName(user);
  const [activeTab, setActiveTab] = useState("location");
  const [locationSearch, setLocationSearch] = useState("");
  const [locationBoxes, setLocationBoxes] = useState(EMPTY_LOCATION_BOXES);
  const [isLocationLoading, setIsLocationLoading] = useState(true);
  const [isLocationFetching, setIsLocationFetching] = useState(false);
  const [locationError, setLocationError] = useState("");
  const [incomingBoxes, setIncomingBoxes] = useState(EMPTY_INCOMING_BOXES);
  const [isIncomingLoading, setIsIncomingLoading] = useState(true);
  const [incomingError, setIncomingError] = useState("");
  const [shipmentQueue, setShipmentQueue] = useState(EMPTY_SHIPMENT_QUEUE);
  const [isShipmentQueueLoading, setIsShipmentQueueLoading] = useState(true);
  const [shipmentQueueError, setShipmentQueueError] = useState("");
  const [isAddingShipments, setIsAddingShipments] = useState(false);
  const [selectedIncomingBox, setSelectedIncomingBox] = useState(null);
  const [shipmentDrawer, setShipmentDrawer] = useState({ open: false, targetBox: null });
  const [shipmentListBox, setShipmentListBox] = useState(null);
  const [summaryBox, setSummaryBox] = useState(null);
  const [assignmentBox, setAssignmentBox] = useState(null);
  const [renameBox, setRenameBox] = useState(null);
  const [isRenameSubmitting, setIsRenameSubmitting] = useState(false);
  const [assignedDrivers, setAssignedDrivers] = useState({});
  const [plotting, setPlotting] = useState(INITIAL_PLOTTING);
  const [toast, setToast] = useState(null);

  const activeBoxes = locationBoxes.active.filter((item) => item.status === "open");
  const manageTabCounts = useMemo(
    () => ({
      location: locationBoxes.active.length + locationBoxes.pickedUp.length + locationBoxes.completed.length,
      incoming: incomingBoxes.arriving.length + incomingBoxes.completed.length,
    }),
    [incomingBoxes, locationBoxes],
  );

  const fetchLocationBoxes = useCallback(async ({ silent = false } = {}) => {
    if (!locationId) {
      setLocationBoxes(EMPTY_LOCATION_BOXES);
      setLocationError("Lokasi akun PIC belum tersedia.");
      setIsLocationLoading(false);
      return false;
    }

    if (silent) setIsLocationFetching(true);
    else setIsLocationLoading(true);
    setLocationError("");

    try {
      const groups = await getLocationBoxGroups(locationId);
      setLocationBoxes(groups);
      return true;
    } catch (error) {
      setLocationBoxes(EMPTY_LOCATION_BOXES);
      setLocationError(error?.response?.data?.message || error?.message || "Gagal mengambil daftar box.");
      return false;
    } finally {
      setIsLocationLoading(false);
      setIsLocationFetching(false);
    }
  }, [locationId]);

  const fetchIncomingBoxes = useCallback(async () => {
    if (!locationId) {
      setIncomingBoxes(EMPTY_INCOMING_BOXES);
      setIncomingError("Lokasi akun PIC belum tersedia.");
      setIsIncomingLoading(false);
      return;
    }

    setIsIncomingLoading(true);
    setIncomingError("");

    try {
      const groups = await getIncomingBoxGroups(locationId);
      setIncomingBoxes(groups);
      setSelectedIncomingBox(null);
    } catch (error) {
      setIncomingBoxes(EMPTY_INCOMING_BOXES);
      setIncomingError(error?.response?.data?.message || error?.message || "Gagal mengambil daftar box masuk.");
    } finally {
      setIsIncomingLoading(false);
    }
  }, [locationId]);

  const fetchShipmentQueue = useCallback(async () => {
    if (!locationId) {
      setShipmentQueue(EMPTY_SHIPMENT_QUEUE);
      setShipmentQueueError("Lokasi akun PIC belum tersedia.");
      setIsShipmentQueueLoading(false);
      return;
    }

    setIsShipmentQueueLoading(true);
    setShipmentQueueError("");

    try {
      const payload = await getShipmentBoxQueueRequest();
      setShipmentQueue(normalizeShipmentQueue(payload));
    } catch (error) {
      setShipmentQueue(EMPTY_SHIPMENT_QUEUE);
      setShipmentQueueError(error?.response?.data?.message || error?.message || "Gagal mengambil antrean shipment.");
    } finally {
      setIsShipmentQueueLoading(false);
    }
  }, [locationId]);

  useEffect(() => {
    // Sinkronkan daftar saat lokasi akun PIC tersedia atau berubah.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchLocationBoxes();
  }, [fetchLocationBoxes]);

  useEffect(() => {
    // Sinkronkan daftar incoming saat lokasi akun PIC tersedia atau berubah.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchIncomingBoxes();
  }, [fetchIncomingBoxes]);

  useEffect(() => {
    // Sinkronkan antrean shipment saat lokasi akun PIC tersedia atau berubah.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchShipmentQueue();
  }, [fetchShipmentQueue]);

  function showToast(title, message) {
    setToast({ title, message });
    window.setTimeout(() => setToast(null), 3200);
  }

  function openShipmentDrawer(targetBox = null) {
    setShipmentDrawer({ open: true, targetBox });
  }

  function handleCreateBox() {
    const now = new Date();
    const sequence = locationBoxes.active.length + 1;
    const sequenceText = String(sequence).padStart(2, "0");
    const dateCode = [
      String(now.getFullYear()).slice(-2),
      String(now.getMonth() + 1).padStart(2, "0"),
      String(now.getDate()).padStart(2, "0"),
    ].join("");

    const newBox = {
      id: `loc-dummy-${Date.now()}`,
      code: `BOX-JKT-${dateCode.slice(2)}-${sequenceText}`,
      name: `Box Operasional ${sequenceText}`,
      status: "open",
      shipmentCount: 0,
      date: new Intl.DateTimeFormat("id-ID", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }).format(now),
      dateCode,
      destination: "Gateway Jakarta",
      updatedAt: `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")} WIB`,
      shipments: [],
    };

    setLocationBoxes((current) => ({
      ...current,
      active: [...current.active, newBox],
    }));
    showToast("Box baru berhasil dibuat", `${newBox.code} ditambahkan ke box operasional hari ini.`);
  }

  async function handleRefreshLocationBoxes() {
    setLocationSearch("");
    const isSuccess = await fetchLocationBoxes({ silent: true });
    if (isSuccess) showToast("Daftar box diperbarui", "Data box operasional terbaru sudah ditampilkan.");
  }

  function handleBoxMenuAction(action, box) {
    if (action === "rename") {
      setRenameBox(box);
      return;
    }

    const actionLabels = {
      qr: "Lihat QR Code",
      downloadQr: "Download QR Code",
      printQr: "Print QR",
      empty: "Kosongkan Shipment",
      toggleLock: box.status === "locked" ? "Buka Box" : "Kunci Box",
      delete: "Hapus Box",
    };

    showToast(actionLabels[action], `${box.code} dipilih. Aksi ini masih menggunakan data dummy.`);
  }

  async function handleRenameBox(name) {
    if (!renameBox?.id) return;

    setIsRenameSubmitting(true);
    try {
      const response = await updateBoxNameRequest(renameBox.id, name);
      const savedName = response?.data?.name ?? name ?? "";
      const updateGroup = (group) => group.map((box) => (
        box.id === renameBox.id ? { ...box, name: savedName || "" } : box
      ));

      setLocationBoxes((current) => ({
        active: updateGroup(current.active),
        pickedUp: updateGroup(current.pickedUp),
        completed: updateGroup(current.completed),
      }));
      setRenameBox(null);
      showToast("Nama box berhasil disimpan", savedName || "Nama box dikosongkan.");
    } catch (error) {
      showToast(
        "Gagal mengubah nama box",
        error?.response?.data?.message || error?.message || "Silakan coba kembali.",
      );
    } finally {
      setIsRenameSubmitting(false);
    }
  }

  function handleViewBoxHistory() {
    navigate("/pic/boxes2/history");
  }

  function handleUnloadIncomingBox(box) {
    showToast("Keluarkan Shipment", `Shipment dari ${box.code} siap dikeluarkan. Aksi ini masih dummy.`);
  }

  async function handleBatchAddShipments({ shipmentIds, targetBox }) {
    if (!targetBox?.id || shipmentIds.length === 0) return;

    setIsAddingShipments(true);
    const results = await Promise.allSettled(
      shipmentIds.map((shipmentId) => addShipmentToBoxRequest(targetBox.id, shipmentId)),
    );
    const successCount = results.filter((result) => result.status === "fulfilled").length;
    const failedCount = results.length - successCount;

    await Promise.all([
      fetchShipmentQueue(),
      fetchLocationBoxes({ silent: true }),
    ]);
    setIsAddingShipments(false);

    if (failedCount === 0) {
      setShipmentDrawer({ open: false, targetBox: null });
      showToast("Shipment berhasil dimasukkan", `${successCount} shipment dimasukkan ke ${targetBox.code}.`);
      return;
    }

    showToast(
      "Sebagian shipment gagal diproses",
      `${successCount} berhasil dan ${failedCount} gagal dimasukkan ke box.`,
    );
  }

  function handleAssignDriver(box, driver) {
    setAssignedDrivers((current) => ({ ...current, [box.id]: driver }));
    setSummaryBox(null);
    setAssignmentBox(null);
    showToast("Penugasan driver tersimpan", `${driver.name} bertanggung jawab membawa ${box.code}.`);
  }

  function handleAddPlottingDriver(driverId) {
    const driver = DRIVERS.find((item) => item.id === driverId);
    setPlotting((current) => (Object.hasOwn(current, driverId) ? current : { [driverId]: [], ...current }));
    showToast("Area penugasan siap", `Sekarang Anda dapat menempatkan box untuk ${driver?.name}.`);
  }

  function handleRemovePlottingDriver(driverId) {
    const driver = DRIVERS.find((item) => item.id === driverId);

    setPlotting((current) => {
      if ((current[driverId] || []).length > 0) return current;

      return Object.fromEntries(Object.entries(current).filter(([currentDriverId]) => currentDriverId !== driverId));
    });
    showToast("Area penugasan ditutup", `${driver?.name} dikembalikan ke daftar driver tersedia.`);
  }

  function handleDragStart(event, boxId) {
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", boxId);
  }

  function handleDropBox(boxId, driverId) {
    if (!boxId || !PLOTTING_BOXES.some((item) => item.id === boxId)) return;

    setPlotting((current) => {
      const nextPlotting = Object.fromEntries(
        Object.entries(current).map(([currentDriverId, boxIds]) => [
          currentDriverId,
          boxIds.filter((item) => item !== boxId),
        ]),
      );
      nextPlotting[driverId] = [...(nextPlotting[driverId] || []), boxId];
      return nextPlotting;
    });

    const box = PLOTTING_BOXES.find((item) => item.id === boxId);
    const driver = DRIVERS.find((item) => item.id === driverId);
    showToast("Box berhasil ditugaskan", `${box?.code} akan dibawa oleh ${driver?.name}.`);
  }

  function handleRemovePlottedBox(boxId) {
    setPlotting((current) =>
      Object.fromEntries(
        Object.entries(current).map(([driverId, boxIds]) => [driverId, boxIds.filter((item) => item !== boxId)]),
      ),
    );
    const box = PLOTTING_BOXES.find((item) => item.id === boxId);
    showToast("Penugasan box dibatalkan", `${box?.code} kembali ke daftar box yang tersedia.`);
  }

  return (
    <MainLayout navItems={NAV_ITEMS_PIC} greeting={<Greeting />}>
      <main className={styles.page}>
        <div className="airmail-stripe airmail-stripe--top d-md-none" />

        <header className={styles.pageHeader}>
          <div>
            <div className={styles.eyebrow}><PackageSearch size={14} /> OPERASIONAL PIC</div>
            <h1>Kelola Box</h1>
            <p>Pantau kesiapan box, proses box yang tiba, dan atur penugasan driver dari satu ruang kerja.</p>
          </div>
          <div className={styles.locationBadge}>
            <span><MapPin size={17} /></span>
            <div><small>LOKASI AKTIF</small><strong>{locationName}</strong></div>
            <Clock3 size={15} />
          </div>
        </header>

        <ManageBoxTabs activeTab={activeTab} onChange={setActiveTab} counts={manageTabCounts} />

        <div className={`${styles.pageGrid} ${activeTab !== "plotting" ? styles.pageGridBoxFocus : ""}`}>
          <div className={styles.mainPanel} role="tabpanel">
            {activeTab === "location" && (
              <LocationPanel
                boxes={locationBoxes}
                onCreateBox={handleCreateBox}
                onRefresh={handleRefreshLocationBoxes}
                searchValue={locationSearch}
                onSearchChange={setLocationSearch}
                onBoxAction={handleBoxMenuAction}
                onViewBoxHistory={handleViewBoxHistory}
                onBoxClick={setShipmentListBox}
                onAssignDriver={setAssignmentBox}
                onOpenShipmentQueue={openShipmentDrawer}
                shipmentQueueCount={shipmentQueue.readyForBox.length + shipmentQueue.readyToReceive.length}
                isLoading={isLocationLoading}
                isFetching={isLocationFetching}
                errorMessage={locationError}
              />
            )}
            {activeTab === "incoming" && (
              <IncomingPanel
                boxes={incomingBoxes}
                selectedBox={selectedIncomingBox}
                onSelectBox={setSelectedIncomingBox}
                onUnloadShipments={handleUnloadIncomingBox}
                isLoading={isIncomingLoading}
                errorMessage={incomingError}
                onRefresh={fetchIncomingBoxes}
              />
            )}
            {activeTab === "plotting" && (
              <PlottingPanel
                drivers={DRIVERS}
                boxes={PLOTTING_BOXES}
                plotting={plotting}
                onAddDriver={handleAddPlottingDriver}
                onDropBox={handleDropBox}
                onRemoveBox={handleRemovePlottedBox}
                onRemoveDriver={handleRemovePlottingDriver}
                onBoxClick={setSummaryBox}
                onDragStart={handleDragStart}
              />
            )}
          </div>

          <div className={styles.asideColumn}>
            {activeTab === "plotting" ? (
              <PlottingSidebar
                boxes={PLOTTING_BOXES}
                plotting={plotting}
                onBoxClick={setSummaryBox}
                onDragStart={handleDragStart}
              />
            ) : null}
            {activeTab !== "plotting" && <DriverRoster drivers={DRIVERS} />}
          </div>
        </div>

        {shipmentDrawer.open && (
          <ShipmentDrawer
            targetBox={shipmentDrawer.targetBox}
            boxes={activeBoxes}
            readyBoxShipments={shipmentQueue.readyForBox}
            readyReceiveShipments={shipmentQueue.readyToReceive}
            isLoading={isShipmentQueueLoading}
            errorMessage={shipmentQueueError}
            isSubmitting={isAddingShipments}
            onRefresh={fetchShipmentQueue}
            onClose={() => setShipmentDrawer({ open: false, targetBox: null })}
            onConfirm={handleBatchAddShipments}
          />
        )}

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

        {summaryBox && (
          <BoxSummaryModal
            box={summaryBox}
            drivers={DRIVERS}
            assignedDriver={assignedDrivers[summaryBox.id]}
            onClose={() => setSummaryBox(null)}
            onAssignDriver={handleAssignDriver}
          />
        )}

        {assignmentBox && (
          <DriverAssignmentModal
            box={assignmentBox}
            drivers={DRIVERS}
            assignedDriver={assignedDrivers[assignmentBox.id]}
            onClose={() => setAssignmentBox(null)}
            onAssignDriver={handleAssignDriver}
          />
        )}

        {renameBox && (
          <RenameBoxModal
            box={renameBox}
            isSubmitting={isRenameSubmitting}
            onClose={() => setRenameBox(null)}
            onSave={handleRenameBox}
          />
        )}

        <Toast toast={toast} onClose={() => setToast(null)} />
      </main>
    </MainLayout>
  );
}
