import { CheckCircle2, Clock3, MapPin, PackageSearch } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

import Greeting from "@/features/dashboard/components/Greeting";
import MainLayout from "@/layouts/MainLayout";
import { NAV_ITEMS_PIC } from "@/lib/constants/navPic";

import DriverRoster from "./components/DriverRoster";
import ManageBoxTabs from "./components/ManageBoxTabs";
import { BoxSummaryModal, DriverAssignmentModal } from "./components/ManageBoxModals";
import { IncomingPanel, LocationPanel, PlottingPanel } from "./components/ManageBoxPanels";
import PlottingSidebar from "./components/PlottingSidebar";
import ShipmentDrawer from "./components/ShipmentDrawer";
import {
  DRIVERS,
  INCOMING_BOXES,
  INITIAL_PLOTTING,
  LOCATION_BOXES,
  PLOTTING_BOXES,
  READY_BOX_SHIPMENTS,
  READY_RECEIVE_SHIPMENTS,
} from "./manageBoxData";
import styles from "./PicManageBoxPage.module.css";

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
  const [activeTab, setActiveTab] = useState("location");
  const [locationSearch, setLocationSearch] = useState("");
  const [locationBoxes, setLocationBoxes] = useState(() => ({
    ...LOCATION_BOXES,
    active: [...LOCATION_BOXES.active],
  }));
  const [readyBoxShipments, setReadyBoxShipments] = useState(READY_BOX_SHIPMENTS);
  const [readyReceiveShipments, setReadyReceiveShipments] = useState(READY_RECEIVE_SHIPMENTS);
  const [selectedIncomingBox, setSelectedIncomingBox] = useState(null);
  const [shipmentDrawer, setShipmentDrawer] = useState({ open: false, targetBox: null });
  const [summaryBox, setSummaryBox] = useState(null);
  const [assignmentBox, setAssignmentBox] = useState(null);
  const [assignedDrivers, setAssignedDrivers] = useState({});
  const [plotting, setPlotting] = useState(INITIAL_PLOTTING);
  const [toast, setToast] = useState(null);

  const activeBoxes = locationBoxes.active.filter((item) => item.status === "open" || item.status === "locked");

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

  function handleRefreshLocationBoxes() {
    setLocationSearch("");
    showToast("Daftar box diperbarui", "Data box operasional terbaru sudah ditampilkan.");
  }

  function handleBoxMenuAction(action, box) {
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

  function handleViewBoxHistory() {
    navigate("/pic/boxes2/history");
  }

  function handleUnloadIncomingBox(box) {
    showToast("Keluarkan Shipment", `Shipment dari ${box.code} siap dikeluarkan. Aksi ini masih dummy.`);
  }

  function handleBatchAddShipments({ shipmentIds, targetBox }) {
    const selectedIds = new Set(shipmentIds);
    setReadyBoxShipments((current) => current.filter((item) => !selectedIds.has(item.id)));
    setReadyReceiveShipments((current) => current.filter((item) => !selectedIds.has(item.id)));
    setShipmentDrawer({ open: false, targetBox: null });
    showToast(
      "Shipment berhasil dimasukkan",
      `${shipmentIds.length} shipment telah dimasukkan ke ${targetBox.code}.`,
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
            <div><small>LOKASI AKTIF</small><strong>Jakarta Distribution Center</strong></div>
            <Clock3 size={15} />
          </div>
        </header>

        <ManageBoxTabs activeTab={activeTab} onChange={setActiveTab} />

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
                onBoxClick={setSummaryBox}
                onAssignDriver={setAssignmentBox}
                onOpenShipmentQueue={openShipmentDrawer}
                shipmentQueueCount={readyBoxShipments.length + readyReceiveShipments.length}
              />
            )}
            {activeTab === "incoming" && (
              <IncomingPanel
                boxes={INCOMING_BOXES}
                selectedBox={selectedIncomingBox}
                onSelectBox={setSelectedIncomingBox}
                onUnloadShipments={handleUnloadIncomingBox}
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
            readyBoxShipments={readyBoxShipments}
            readyReceiveShipments={readyReceiveShipments}
            onClose={() => setShipmentDrawer({ open: false, targetBox: null })}
            onConfirm={handleBatchAddShipments}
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

        <Toast toast={toast} onClose={() => setToast(null)} />
      </main>
    </MainLayout>
  );
}
