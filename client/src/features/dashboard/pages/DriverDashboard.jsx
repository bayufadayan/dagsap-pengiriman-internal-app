import "./DriverDashboard.css";

import { Box, CheckCircle2, MapPin, PackageSearch, Truck, X } from "lucide-react";
import { useMemo, useState } from "react";

import PageHeader from "@/components/shared/page-header/PageHeader";
import TrackingSearchModal from "@/components/shared/tracking/TrackingSearchModal";
import DriverActiveTrip from "@/features/dashboard/components/driver/DriverActiveTrip";
import DriverBoxDetailsModal from "@/features/dashboard/components/driver/DriverBoxDetailsModal";
import DriverBoxSection from "@/features/dashboard/components/driver/DriverBoxSection";
import DriverDashboardToolbar from "@/features/dashboard/components/driver/DriverDashboardToolbar";
import DriverStatsRow from "@/features/dashboard/components/driver/DriverStatsRow";
import { DRIVER_DASHBOARD_DUMMY_DATA } from "@/features/dashboard/helper/driverDashboardDummy";

const TODAY = "2026-10-08";

export default function DriverDashboardPage() {
  const [boxes, setBoxes] = useState(DRIVER_DASHBOARD_DUMMY_DATA.boxes);
  const [query, setQuery] = useState("");
  const [dateFilter, setDateFilter] = useState("all");
  const [isTrackingOpen, setIsTrackingOpen] = useState(false);
  const [details, setDetails] = useState(null);
  const [notice, setNotice] = useState("");

  const visibleBoxes = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return boxes.filter((boxItem) => {
      const matchesQuery =
        !normalizedQuery ||
        boxItem.code.toLowerCase().includes(normalizedQuery) ||
        boxItem.name.toLowerCase().includes(normalizedQuery) ||
        boxItem.destination.name.toLowerCase().includes(normalizedQuery);
      const matchesDate =
        dateFilter === "all" ||
        (dateFilter === "today" && boxItem.date === TODAY) ||
        (dateFilter === "previous" && boxItem.date < TODAY);

      return matchesQuery && matchesDate;
    });
  }, [boxes, dateFilter, query]);

  const assignedBoxes = visibleBoxes.filter((boxItem) => boxItem.status === "assigned");
  const carriedBoxes = visibleBoxes.filter((boxItem) => boxItem.status === "carried");
  const completedBoxes = visibleBoxes.filter((boxItem) => boxItem.status === "completed");
  const activeTrip = boxes.find((boxItem) => boxItem.status === "carried") ?? null;
  const todayBoxes = boxes.filter((boxItem) => boxItem.date === TODAY);
  const todayCompleted = todayBoxes.filter(
    (boxItem) => boxItem.status === "completed",
  ).length;

  function updateBoxStatus(boxItem, status, message) {
    setBoxes((current) =>
      current.map((item) => (item.id === boxItem.id ? { ...item, status } : item)),
    );
    setNotice(message);
  }

  function handlePickup(boxItem) {
    updateBoxStatus(
      boxItem,
      "carried",
      boxItem.name + " dipindahkan ke bagian Box Dibawa pada data simulasi.",
    );
  }

  function handleComplete(boxItem) {
    updateBoxStatus(
      boxItem,
      "completed",
      boxItem.name + " ditandai selesai pada data simulasi.",
    );
  }

  function handleCancel(boxItem) {
    updateBoxStatus(
      boxItem,
      "assigned",
      "Pembatalan simulasi diproses. " + boxItem.name + " kembali ke Box Ditugaskan.",
    );
  }

  function handleManualPickup() {
    const nextBox = boxes.find((boxItem) => boxItem.status === "assigned");

    if (!nextBox) {
      setNotice("Tidak ada box simulasi yang siap dipickup.");
      return;
    }

    handlePickup(nextBox);
  }

  function handleViewShipments(boxItem) {
    setDetails({ box: boxItem, mode: "shipments" });
  }

  function handleViewProof(boxItem) {
    setDetails({ box: boxItem, mode: "proof" });
  }

  const sectionProps = {
    onPickup: handlePickup,
    onComplete: handleComplete,
    onCancel: handleCancel,
    onViewShipments: handleViewShipments,
    onViewProof: handleViewProof,
  };

  return (
    <div className="driver-dashboard">
      <PageHeader
        title="Dashboard Driver"
        description={
          <span className="driver-dashboard__header-description">
            <span>
              <MapPin size={15} aria-hidden="true" />
              {DRIVER_DASHBOARD_DUMMY_DATA.location.name}
            </span>
            <span className="driver-dashboard__simulation-label">Data simulasi</span>
          </span>
        }
        action={
          <button
            type="button"
            className="driver-dashboard__track-button"
            onClick={() => setIsTrackingOpen(true)}
          >
            <PackageSearch size={18} aria-hidden="true" />
            Cari / Track kiriman
          </button>
        }
      />

      <DriverStatsRow
        todayTotal={todayBoxes.length}
        carriedTotal={boxes.filter((boxItem) => boxItem.status === "carried").length}
        completedTotal={todayCompleted}
      />

      <DriverActiveTrip
        box={activeTrip}
        onViewShipments={handleViewShipments}
        onComplete={handleComplete}
      />

      <DriverDashboardToolbar
        query={query}
        dateFilter={dateFilter}
        onQueryChange={setQuery}
        onDateFilterChange={setDateFilter}
        onManualPickup={handleManualPickup}
      />

      {notice && (
        <div className="driver-dashboard__notice" role="status" aria-live="polite">
          <span>{notice}</span>
          <button type="button" aria-label="Tutup pemberitahuan" onClick={() => setNotice("")}>
            <X size={16} aria-hidden="true" />
          </button>
        </div>
      )}

      <div className="driver-dashboard__sections">
        <DriverBoxSection
          {...sectionProps}
          id="driver-assigned-title"
          icon={Box}
          title="Box Ditugaskan"
          description="Box dari PIC yang siap kamu pickup."
          boxes={assignedBoxes}
          emptyMessage="Box baru dari PIC akan muncul di sini."
        />
        <DriverBoxSection
          {...sectionProps}
          id="driver-carried-title"
          icon={Truck}
          title="Box Dibawa"
          description="Box yang sedang dalam perjalanan atau sudah sampai tujuan."
          boxes={carriedBoxes}
          emptyMessage="Box yang sudah dipickup akan muncul di sini."
        />
        <DriverBoxSection
          {...sectionProps}
          id="driver-completed-title"
          icon={CheckCircle2}
          title="Box Selesai"
          description="Box dengan trip yang sudah selesai diproses."
          boxes={completedBoxes}
          emptyMessage="Box yang sudah selesai akan muncul di sini."
        />
      </div>

      {details && (
        <DriverBoxDetailsModal
          box={details.box}
          mode={details.mode}
          onClose={() => setDetails(null)}
        />
      )}

      {isTrackingOpen && (
        <TrackingSearchModal initialCode="" onClose={() => setIsTrackingOpen(false)} />
      )}
    </div>
  );
}
