import "./DriverDashboard.css";

import {
  Box,
  CheckCircle2,
  CircleAlert,
  LoaderCircle,
  PackageSearch,
  RefreshCw,
  Truck,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import PageHeader from "@/components/shared/page-header/PageHeader";
import TrackingSearchModal from "@/components/shared/tracking/TrackingSearchModal";
import { useAuth } from "@/features/auth/context/AuthContext";
import DriverActiveTrip from "@/features/dashboard/components/driver/DriverActiveTrip";
import DriverBoxDetailsModal from "@/features/dashboard/components/driver/DriverBoxDetailsModal";
import DriverBoxSection from "@/features/dashboard/components/driver/DriverBoxSection";
import DriverDashboardToolbar from "@/features/dashboard/components/driver/DriverDashboardToolbar";
import DriverDeliveryModal from "@/features/dashboard/components/driver/DriverDeliveryModal";
import DriverExecutiveDeliverModal from "@/features/dashboard/components/driver/DriverExecutiveDeliverModal";
import DriverExecutivePickupModal from "@/features/dashboard/components/driver/DriverExecutivePickupModal";
import DriverExecutiveSection from "@/features/dashboard/components/driver/DriverExecutiveSection";
import DriverManualPickupModal from "@/features/dashboard/components/driver/DriverManualPickupModal";
import DriverPickupVerifyModal from "@/features/dashboard/components/driver/DriverPickupVerifyModal";
import DriverStatsRow from "@/features/dashboard/components/driver/DriverStatsRow";

import { getDriverDashboard } from "../api/driverDashboardApi";
import {
  getStoredExecutiveTrips,
  mapExecutivePickupTrip,
  saveExecutiveTrips,
} from "../helper/driverExecutiveStorage";

export default function DriverDashboardPage() {
  const { user } = useAuth();
  const hasExecutiveAccess =
    user?.roles?.includes("driver") && user?.driver_access === "executive_driver";
  const [dashboardData, setDashboardData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [retryCount, setRetryCount] = useState(0);
  const [query, setQuery] = useState("");
  const [dateFilter, setDateFilter] = useState("all");
  const [isTrackingOpen, setIsTrackingOpen] = useState(false);
  const [details, setDetails] = useState(null);
  const [pickupFlow, setPickupFlow] = useState(null);
  const [deliveryBox, setDeliveryBox] = useState(null);
  const [deliveryNotice, setDeliveryNotice] = useState("");
  const [executiveModal, setExecutiveModal] = useState(null);
  const [executiveTrip, setExecutiveTrip] = useState(null);
  const [executiveTrips, setExecutiveTrips] = useState([]);

  const now = new Date();
  const today = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, "0"),
    String(now.getDate()).padStart(2, "0"),
  ].join("-");
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setExecutiveTrips(getStoredExecutiveTrips(user?.id));
  }, [user?.id]);

  function handleExecutivePickupSuccess(result) {
    const trip = mapExecutivePickupTrip(result);
    setExecutiveTrips((current) => {
      const next = [trip, ...current.filter((item) => item.id !== trip.id)];
      saveExecutiveTrips(user?.id, next);
      return next;
    });
    setExecutiveModal(null);
    setDeliveryNotice(
      `Pickup Executive berhasil. Shipment ${result.shipment?.code ?? ""} sedang dibawa.`,
    );
    setRetryCount((current) => current + 1);
  }

  function handleExecutiveDeliverSuccess(result) {
    setExecutiveTrips((current) => {
      const next = current.filter((item) => item.id !== result.trip?.id);
      saveExecutiveTrips(user?.id, next);
      return next;
    });
    setExecutiveTrip(null);
    setExecutiveModal(null);
    setDeliveryNotice(`Shipment ${result.shipment?.code ?? "Executive"} berhasil diserahkan.`);
    setRetryCount((current) => current + 1);
  }

  const carryingBoxes = dashboardData?.carrying_boxes ?? [];
  const counts = dashboardData?.counts;

  useEffect(() => {
    const controller = new AbortController();

    async function loadDashboard() {
      try {
        setIsLoading(true);
        setErrorMessage("");
        const data = await getDriverDashboard({ signal: controller.signal });

        if (!controller.signal.aborted) {
          setDashboardData(data);
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          setErrorMessage(
            error.response?.data?.message ?? "Dashboard driver gagal dimuat. Silakan coba lagi.",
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
  }, [retryCount]);

  const visibleBoxes = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    const boxes = [
      ...(dashboardData?.assigned_boxes ?? []),
      ...(dashboardData?.carrying_boxes ?? []),
      ...(dashboardData?.recent_completed_boxes ?? []),
    ];

    return boxes.filter((boxItem) => {
      const matchesQuery =
        !normalizedQuery ||
        (boxItem.code ?? "").toLowerCase().includes(normalizedQuery) ||
        (boxItem.name ?? "").toLowerCase().includes(normalizedQuery) ||
        (boxItem.destination_location?.name ?? "").toLowerCase().includes(normalizedQuery);
      const matchesDate =
        dateFilter === "all" ||
        (dateFilter === "today" && boxItem.box_date === today) ||
        (dateFilter === "previous" && boxItem.box_date < today);

      return matchesQuery && matchesDate;
    });
  }, [dashboardData, dateFilter, query, today]);

  const visibleAssignedBoxes = visibleBoxes.filter(
    (boxItem) => boxItem.dashboard_status === "assigned",
  );
  const visibleCarryingBoxes = visibleBoxes.filter(
    (boxItem) => boxItem.dashboard_status === "carrying",
  );
  const visibleCompletedBoxes = visibleBoxes.filter(
    (boxItem) => boxItem.dashboard_status === "completed",
  );

  function handleViewShipments(boxItem) {
    setDetails({ box: boxItem, mode: "shipments" });
  }

  function handleViewProof(boxItem) {
    setDetails({ box: boxItem, mode: "proof" });
  }

  function handlePickupSuccess() {
    setPickupFlow(null);
    setRetryCount((current) => current + 1);
  }

  function handleDeliverySuccess() {
    setDeliveryBox(null);
    setDeliveryNotice(
      "Kedatangan box berhasil dicatat. Box menunggu proses bongkar di lokasi tujuan.",
    );
    setRetryCount((current) => current + 1);
  }

  const sectionProps = {
    onViewShipments: handleViewShipments,
    onViewProof: handleViewProof,
    onPickup: (boxItem) => setPickupFlow({ type: "assigned", stage: "verify", box: boxItem }),
    onComplete: setDeliveryBox,
  };

  return (
    <div className="driver-dashboard">
      <PageHeader
        title="Dashboard Driver"
        description="Pantau box yang ditugaskan, sedang dibawa, dan sudah selesai."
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

      {deliveryNotice && (
        <div
          className="alert alert-success d-flex align-items-center justify-content-between gap-2"
          role="status"
        >
          <span>{deliveryNotice}</span>
          <button
            type="button"
            className="btn-close"
            aria-label="Tutup pemberitahuan"
            onClick={() => setDeliveryNotice("")}
          />
        </div>
      )}

      {isLoading ? (
        <div className="driver-dashboard__data-state" role="status" aria-live="polite">
          <LoaderCircle className="driver-dashboard__spinner" size={24} aria-hidden="true" />
          <strong>Memuat dashboard driver</strong>
          <span>Data penugasan dan perjalanan box sedang diambil.</span>
        </div>
      ) : errorMessage ? (
        <div
          className="driver-dashboard__data-state driver-dashboard__data-state--error"
          role="alert"
        >
          <CircleAlert size={24} aria-hidden="true" />
          <strong>Dashboard driver tidak dapat dimuat</strong>
          <span>{errorMessage}</span>
          <button type="button" onClick={() => setRetryCount((current) => current + 1)}>
            <RefreshCw size={16} aria-hidden="true" />
            Coba lagi
          </button>
        </div>
      ) : (
        <>
          <DriverStatsRow
            assignedTotal={counts?.assigned ?? 0}
            carryingTotal={counts?.carrying ?? 0}
            completedTotal={counts?.completed_total ?? 0}
          />

          {hasExecutiveAccess && (
            <DriverExecutiveSection
              onPickupExisting={() => setExecutiveModal("existing")}
              onPickupNew={() => setExecutiveModal("new")}
              activeTrips={executiveTrips}
              onDeliver={(trip) => {
                setExecutiveTrip(trip);
                setExecutiveModal("deliver");
              }}
            />
          )}

          <DriverActiveTrip
            boxes={carryingBoxes}
            onViewShipments={handleViewShipments}
            onComplete={setDeliveryBox}
          />

          <DriverDashboardToolbar
            query={query}
            dateFilter={dateFilter}
            onQueryChange={setQuery}
            onDateFilterChange={setDateFilter}
            onManualPickup={() => setPickupFlow({ type: "manual", stage: "choose" })}
          />

          <div className="driver-dashboard__sections">
            <DriverBoxSection
              {...sectionProps}
              id="driver-assigned-title"
              icon={Box}
              title="Box Ditugaskan"
              description="Box dari PIC yang siap kamu pickup."
              boxes={visibleAssignedBoxes}
              emptyMessage="Box baru dari PIC akan muncul di sini."
              hasFilters={Boolean(query.trim()) || dateFilter !== "all"}
            />
            <DriverBoxSection
              {...sectionProps}
              id="driver-carrying-title"
              icon={Truck}
              title="Box Dibawa"
              description="Box yang sedang dalam perjalanan atau sudah sampai tujuan."
              boxes={visibleCarryingBoxes}
              emptyMessage="Box yang sudah dipickup akan muncul di sini."
              hasFilters={Boolean(query.trim()) || dateFilter !== "all"}
            />
            <DriverBoxSection
              {...sectionProps}
              id="driver-completed-title"
              icon={CheckCircle2}
              title="Box Selesai"
              description="Hingga 6 box terakhir dengan trip yang sudah selesai."
              boxes={visibleCompletedBoxes}
              emptyMessage="Box yang sudah selesai akan muncul di sini."
              hasFilters={Boolean(query.trim()) || dateFilter !== "all"}
            />
          </div>
        </>
      )}

      {hasExecutiveAccess && (executiveModal === "existing" || executiveModal === "new") && (
        <DriverExecutivePickupModal
          key={executiveModal}
          type={executiveModal}
          onClose={() => setExecutiveModal(null)}
          onSuccess={handleExecutivePickupSuccess}
        />
      )}

      {hasExecutiveAccess && executiveModal === "deliver" && (
        <DriverExecutiveDeliverModal
          trip={executiveTrip}
          onClose={() => {
            setExecutiveModal(null);
            setExecutiveTrip(null);
          }}
          onSuccess={handleExecutiveDeliverSuccess}
        />
      )}

      {pickupFlow?.type === "manual" && pickupFlow.stage === "choose" && (
        <DriverManualPickupModal
          initialBox={pickupFlow.box ?? null}
          initialDestination={pickupFlow.destination ?? null}
          onContinue={(box, destination) =>
            setPickupFlow({ type: "manual", stage: "verify", box, destination })
          }
          onClose={() => setPickupFlow(null)}
        />
      )}

      {pickupFlow?.stage === "verify" && (
        <DriverPickupVerifyModal
          box={pickupFlow.box}
          type={pickupFlow.type}
          destination={pickupFlow.destination ?? null}
          onBack={
            pickupFlow.type === "manual"
              ? () => setPickupFlow((current) => ({ ...current, stage: "choose" }))
              : null
          }
          onClose={() => {
            setPickupFlow(null);
            setRetryCount((current) => current + 1);
          }}
          onTripCreated={() => setRetryCount((current) => current + 1)}
          onSuccess={handlePickupSuccess}
        />
      )}

      {deliveryBox && (
        <DriverDeliveryModal
          box={deliveryBox}
          onClose={() => setDeliveryBox(null)}
          onSuccess={handleDeliverySuccess}
        />
      )}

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
