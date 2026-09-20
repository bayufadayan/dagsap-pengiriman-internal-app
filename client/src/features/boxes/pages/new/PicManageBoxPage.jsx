import { CheckCircle2, MapPin, Settings } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

import Greeting from "@/features/dashboard/components/Greeting";
import PublicTrackingButton from "@/features/shipments/components/PublicTrackingButton";
import PublicTrackingSearchModal from "@/features/shipments/components/PublicTrackingSearchModal";
import MainLayout from "@/layouts/MainLayout";
import { NAV_ITEMS_PIC } from "@/lib/constants/navPic";
import useAuthStore from "@/stores/authStore";
import usePicBoxNotificationStore, {
  EMPTY_PIC_BOX_NOTIFICATION,
  getPicBoxNotificationContextKey,
} from "@/features/boxes/stores/picBoxNotificationStore";

import {
  addShipmentToBoxRequest,
  assignDriverToBoxRequest,
  cancelDriverAssignmentRequest,
  createBoxRequest,
  deleteBoxRequest,
  getActiveBoxShipmentsRequest,
  getBoxDestinationLocationsRequest,
  getShipmentBoxQueueRequest,
  lockBoxRequest,
  removeShipmentFromBoxRequest,
  unlockBoxRequest,
  updateBoxDestinationRequest,
  updateBoxNameRequest,
} from "./api/manageBoxApi";
import { getDriverAssignmentOptionsRequest, getLocationDriversRequest } from "./api/manageDriverApi";
import { getCurrentPicLocationRequest, updateCurrentPicLocationRequest } from "./api/manageLocationApi";
import DriverRoster from "./components/DriverRoster";
import ManageBoxTabs from "./components/ManageBoxTabs";
import {
  BoxShipmentListModal,
  ChangeBoxDestinationModal,
  ConfirmUnloadIncomingBoxModal,
  CreateBoxModal,
  ConfirmBoxStatusModal,
  ConfirmCancelAssignmentModal,
  ConfirmDeleteBoxModal,
  ConfirmEmptyBoxModal,
  DriverAssignmentModal,
  EditPicLocationModal,
  LockBoxesBeforeLeaveModal,
  BoxQrModal,
  RenameBoxModal,
} from "./components/ManageBoxModals";
import { IncomingPanel, LocationPanel, PlottingPanel } from "./components/ManageBoxPanels";
import PickupCancellationPanel from "./components/PickupCancellationPanel";
import PlottingSidebar from "./components/PlottingSidebar";
import ShipmentDrawer from "./components/ShipmentDrawer";
import { getLocationBoxGroups, resolvePicLocationId, resolvePicLocationName } from "./manageLocationBoxesApi";
import {
  completeIncomingTripRequest,
  getIncomingBoxGroups,
  getIncomingBoxShipmentsRequest,
  unloadIncomingTripRequest,
} from "./manageIncomingBoxesApi";
import { normalizeShipmentQueue } from "./utils/shipmentQueue";
import { normalizeBoxShipmentEntries } from "./utils/boxShipments";
import { downloadBoxDocument, printBoxDocument } from "./utils/boxDocument";
import styles from "./PicManageBoxPage.module.css";

const EMPTY_LOCATION_BOXES = { active: [], pickedUp: [], completed: [] };
const EMPTY_INCOMING_BOXES = { arriving: [], completed: [] };
const EMPTY_SHIPMENT_QUEUE = { readyForBox: [], readyToReceive: [] };

function getTodayStorageDate() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function isLockReminderSnoozedToday(storageKey) {
  if (!storageKey) return false;

  try {
    return localStorage.getItem(storageKey) === getTodayStorageDate();
  } catch {
    return false;
  }
}

function snoozeLockReminderForToday(storageKey) {
  if (!storageKey) return;

  try {
    localStorage.setItem(storageKey, getTodayStorageDate());
  } catch {
    // Jika penyimpanan browser tidak tersedia, pengingat tetap bekerja tanpa snooze.
  }
}

function isBoxManagementPath(pathname = "") {
  return /^\/pic\/boxes(?:\/[^/]+)?\/?$/.test(pathname);
}

function Toast({ toast, onClose }) {
  if (!toast) return null;

  return (
    <div className={styles.toast} role="status">
      <span>
        <CheckCircle2 size={18} />
      </span>
      <div>
        <strong>{toast.title}</strong>
        <p>{toast.message}</p>
      </div>
      <button type="button" onClick={onClose} aria-label="Tutup notifikasi">
        ×
      </button>
    </div>
  );
}

function getPendingPickupCancellationRequests(drivers) {
  return drivers.flatMap((driver) => {
    const trip = driver.activeTrip;
    const requests = trip?.cancellationRequests || trip?.cancellation_requests || [];

    return requests
      .filter((request) => String(request.status || "pending").toLowerCase() === "pending")
      .map((request) => ({
        ...request,
        driver_trip_id: trip.id,
        trip_code: trip.code,
        driver,
        box: trip.box,
      }));
  });
}

export default function PicManageBoxPage() {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const updateAuthUser = useAuthStore((state) => state.updateUser);
  const locationId = resolvePicLocationId(user);
  const locationName = resolvePicLocationName(user);
  const notificationContextKey = getPicBoxNotificationContextKey(user);
  const lockReminderStorageKey = user?.id && locationId ? `pic_box_lock_reminder_snooze:${user.id}:${locationId}` : "";
  const boxNotifications = usePicBoxNotificationStore(
    (state) => state.contexts[notificationContextKey] || EMPTY_PIC_BOX_NOTIFICATION,
  );
  const markNotificationTabSeen = usePicBoxNotificationStore((state) => state.markTabSeen);
  const recordSeenNotificationAddition = usePicBoxNotificationStore((state) => state.recordSeenAddition);
  const [activeTab, setActiveTab] = useState("location");
  const [locationSearch, setLocationSearch] = useState("");
  const [locationBoxes, setLocationBoxes] = useState(EMPTY_LOCATION_BOXES);
  const [isLocationLoading, setIsLocationLoading] = useState(true);
  const [locationError, setLocationError] = useState("");
  const [isLocationSettingsOpen, setIsLocationSettingsOpen] = useState(false);
  const [picLocation, setPicLocation] = useState(null);
  const [isPicLocationLoading, setIsPicLocationLoading] = useState(false);
  const [isPicLocationSubmitting, setIsPicLocationSubmitting] = useState(false);
  const [picLocationSettingsError, setPicLocationSettingsError] = useState("");
  const [incomingBoxes, setIncomingBoxes] = useState(EMPTY_INCOMING_BOXES);
  const [isIncomingLoading, setIsIncomingLoading] = useState(true);
  const [incomingError, setIncomingError] = useState("");
  const [incomingUnloadBox, setIncomingUnloadBox] = useState(null);
  const [incomingUnloadShipments, setIncomingUnloadShipments] = useState([]);
  const [isIncomingUnloadLoading, setIsIncomingUnloadLoading] = useState(false);
  const [incomingUnloadError, setIncomingUnloadError] = useState("");
  const [isIncomingUnloadSubmitting, setIsIncomingUnloadSubmitting] = useState(false);
  const [shipmentQueue, setShipmentQueue] = useState(EMPTY_SHIPMENT_QUEUE);
  const [isShipmentQueueLoading, setIsShipmentQueueLoading] = useState(true);
  const [shipmentQueueError, setShipmentQueueError] = useState("");
  const [isAddingShipments, setIsAddingShipments] = useState(false);
  const [shipmentDrawer, setShipmentDrawer] = useState({ open: false, targetBox: null });
  const [shipmentListBox, setShipmentListBox] = useState(null);
  const [isShipmentListLoading, setIsShipmentListLoading] = useState(false);
  const [removingShipmentId, setRemovingShipmentId] = useState("");
  const [assignmentBox, setAssignmentBox] = useState(null);
  const [driverAssignmentOptions, setDriverAssignmentOptions] = useState([]);
  const [isDriverAssignmentOptionsLoading, setIsDriverAssignmentOptionsLoading] = useState(false);
  const [driverAssignmentOptionsError, setDriverAssignmentOptionsError] = useState("");
  const [cancelAssignmentBox, setCancelAssignmentBox] = useState(null);
  const [isDriverAssignmentSubmitting, setIsDriverAssignmentSubmitting] = useState(false);
  const [renameBox, setRenameBox] = useState(null);
  const [isRenameSubmitting, setIsRenameSubmitting] = useState(false);
  const [destinationBox, setDestinationBox] = useState(null);
  const [isDestinationSubmitting, setIsDestinationSubmitting] = useState(false);
  const [isCreateBoxOpen, setIsCreateBoxOpen] = useState(false);
  const [isPublicTrackingModalOpen, setIsPublicTrackingModalOpen] = useState(false);
  const [isCreateBoxSubmitting, setIsCreateBoxSubmitting] = useState(false);
  const [recentlyCreatedBoxId, setRecentlyCreatedBoxId] = useState("");
  const [boxDestinationLocations, setBoxDestinationLocations] = useState([]);
  const [isBoxDestinationsLoading, setIsBoxDestinationsLoading] = useState(false);
  const [boxDestinationsError, setBoxDestinationsError] = useState("");
  const [qrBox, setQrBox] = useState(null);
  const [emptyBox, setEmptyBox] = useState(null);
  const [statusBox, setStatusBox] = useState(null);
  const [deleteBox, setDeleteBox] = useState(null);
  const [isBoxActionSubmitting, setIsBoxActionSubmitting] = useState(false);
  const [locationDrivers, setLocationDrivers] = useState([]);
  const [isDriversLoading, setIsDriversLoading] = useState(true);
  const [driversError, setDriversError] = useState("");
  const [plotting, setPlotting] = useState({});
  const [toast, setToast] = useState(null);
  const [isLeavePromptOpen, setIsLeavePromptOpen] = useState(false);
  const [isLockingBeforeLeave, setIsLockingBeforeLeave] = useState(false);
  const [snoozeReminder, setSnoozeReminder] = useState(false);
  const pendingLeaveActionRef = useRef(null);
  const bypassLeaveGuardRef = useRef(false);
  const newBoxHighlightTimerRef = useRef(null);
  const shipmentListRequestRef = useRef(0);

  const activeBoxes = locationBoxes.active.filter((item) => item.status === "open");
  const boxesNeedingLockReminder = useMemo(
    () => locationBoxes.active.filter((box) => box.status === "open" && box.shipmentCount > 0),
    [locationBoxes.active],
  );
  const plottingBoxes = useMemo(
    () => locationBoxes.active.filter((box) => ["open", "locked"].includes(box.status)),
    [locationBoxes.active],
  );
  const pickupAssignmentMode = useMemo(() => {
    const userLocationMode =
      user?.defaultLocation?.pickup_assignment_mode ||
      user?.location?.pickup_assignment_mode ||
      user?.default_location?.pickup_assignment_mode;
    if (userLocationMode) return userLocationMode;

    const locationBox = [...locationBoxes.active, ...locationBoxes.pickedUp, ...locationBoxes.completed].find(
      (box) => box?.location?.pickup_assignment_mode,
    );

    return locationBox?.location?.pickup_assignment_mode || "";
  }, [locationBoxes, user]);
  const isPicAssignedLocation = pickupAssignmentMode === "pic_assigned";
  const manageTabCounts = useMemo(
    () => ({
      location: locationBoxes.active.length + locationBoxes.pickedUp.length + locationBoxes.completed.length,
      incoming: incomingBoxes.arriving.length,
    }),
    [incomingBoxes, locationBoxes],
  );
  const pickupCancellationRequests = useMemo(
    () => getPendingPickupCancellationRequests(locationDrivers),
    [locationDrivers],
  );

  const fetchLocationBoxes = useCallback(
    async ({ silent = false } = {}) => {
      if (!locationId) {
        setLocationBoxes(EMPTY_LOCATION_BOXES);
        setLocationError("Lokasi akun PIC belum tersedia.");
        setIsLocationLoading(false);
        return false;
      }

      if (!silent) setIsLocationLoading(true);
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
      }
    },
    [locationId],
  );

  const fetchIncomingBoxes = useCallback(async () => {
    if (!locationId) {
      setIncomingBoxes(EMPTY_INCOMING_BOXES);
      setIncomingError("Lokasi akun PIC belum tersedia.");
      setIsIncomingLoading(false);
      return false;
    }

    setIsIncomingLoading(true);
    setIncomingError("");

    try {
      const groups = await getIncomingBoxGroups(locationId);
      setIncomingBoxes(groups);
      return true;
    } catch (error) {
      setIncomingBoxes(EMPTY_INCOMING_BOXES);
      setIncomingError(error?.response?.data?.message || error?.message || "Gagal mengambil daftar box masuk.");
      return false;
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

  const fetchLocationDrivers = useCallback(async () => {
    if (!locationId) {
      setLocationDrivers([]);
      setDriversError("Lokasi akun PIC belum tersedia.");
      setIsDriversLoading(false);
      return;
    }

    setIsDriversLoading(true);
    setDriversError("");
    try {
      setLocationDrivers(await getLocationDriversRequest());
    } catch (error) {
      setLocationDrivers([]);
      setDriversError(error?.response?.data?.message || error?.message || "Gagal mengambil daftar driver.");
    } finally {
      setIsDriversLoading(false);
    }
  }, [locationId]);

  const fetchDriverAssignmentOptions = useCallback(async () => {
    setIsDriverAssignmentOptionsLoading(true);
    setDriverAssignmentOptionsError("");

    try {
      setDriverAssignmentOptions(await getDriverAssignmentOptionsRequest());
      return true;
    } catch (error) {
      setDriverAssignmentOptions([]);
      setDriverAssignmentOptionsError(
        error?.response?.data?.message || error?.message || "Gagal mengambil opsi driver.",
      );
      return false;
    } finally {
      setIsDriverAssignmentOptionsLoading(false);
    }
  }, []);

  useEffect(() => {
    // Sinkronkan daftar saat lokasi akun PIC tersedia atau berubah.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchLocationBoxes();
  }, [fetchLocationBoxes]);

  useEffect(() => {
    return () => {
      if (newBoxHighlightTimerRef.current) {
        window.clearTimeout(newBoxHighlightTimerRef.current);
      }
    };
  }, []);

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

  useEffect(() => {
    // Sinkronkan driver dan trip aktif pada lokasi PIC.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchLocationDrivers();
  }, [fetchLocationDrivers]);

  useEffect(() => {
    if (!boxNotifications.isInitialized) return;

    if (activeTab === "location" && !isLocationLoading) {
      markNotificationTabSeen(notificationContextKey, "location");
    }
  }, [activeTab, boxNotifications.isInitialized, isLocationLoading, markNotificationTabSeen, notificationContextKey]);

  useEffect(() => {
    if (!isPicAssignedLocation && activeTab === "plotting") {
      // Kembalikan tab aktif saat lokasi tidak menggunakan penugasan oleh PIC.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setActiveTab("location");
    }
  }, [activeTab, isPicAssignedLocation]);

  useEffect(() => {
    const validDriverIds = new Set(locationDrivers.map((driver) => driver.id));

    // Sinkronkan assignment aktif dari backend dan pertahankan area driver kosong yang dipilih PIC.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPlotting((current) => {
      const next = {};

      plottingBoxes.forEach((box) => {
        if (!box.driverTripId || !box.driverId || !validDriverIds.has(box.driverId)) return;
        next[box.driverId] = [...(next[box.driverId] || []), box.id];
      });

      Object.keys(current).forEach((driverId) => {
        if (!validDriverIds.has(driverId)) return;
        if (!next[driverId]) next[driverId] = [];
      });

      return next;
    });
  }, [locationDrivers, plottingBoxes]);

  useEffect(() => {
    if (boxesNeedingLockReminder.length === 0) return undefined;

    function handleBeforeUnload(event) {
      if (bypassLeaveGuardRef.current || isLockReminderSnoozedToday(lockReminderStorageKey)) return;
      event.preventDefault();
      event.returnValue = "";
    }

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [boxesNeedingLockReminder.length, lockReminderStorageKey]);

  useEffect(() => {
    if (boxesNeedingLockReminder.length === 0) return undefined;

    function handleGuardedClick(event) {
      if (
        bypassLeaveGuardRef.current ||
        isLeavePromptOpen ||
        isLockingBeforeLeave ||
        !(event.target instanceof Element)
      )
        return;

      if (isLockReminderSnoozedToday(lockReminderStorageKey)) return;

      const trigger = event.target.closest("button, a, [role='button']");
      if (!trigger || trigger.disabled) return;

      const label = [trigger.textContent, trigger.getAttribute("aria-label"), trigger.getAttribute("title")]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      const isOutsidePageContent = !trigger.closest(".main-layout__content");
      const isLogout = isOutsidePageContent && /\b(logout|log out|keluar)\b/i.test(label);
      const navItem = NAV_ITEMS_PIC.find((item) => label.includes(item.label.toLowerCase()));
      const isLayoutNavigation = isOutsidePageContent && Boolean(navItem) && !isBoxManagementPath(navItem.path);

      let isLeavingLink = false;
      if (trigger.matches("a[href]") && !trigger.hasAttribute("download") && trigger.target !== "_blank") {
        try {
          const nextUrl = new URL(trigger.href, window.location.href);
          isLeavingLink = !isBoxManagementPath(nextUrl.pathname);
        } catch {
          isLeavingLink = true;
        }
      }

      if (!isLogout && !isLayoutNavigation && !isLeavingLink) return;

      event.preventDefault();
      event.stopPropagation();
      event.stopImmediatePropagation();
      pendingLeaveActionRef.current = () => trigger.click();
      setSnoozeReminder(false);
      setIsLeavePromptOpen(true);
    }

    document.addEventListener("click", handleGuardedClick, true);
    return () => document.removeEventListener("click", handleGuardedClick, true);
  }, [boxesNeedingLockReminder.length, isLeavePromptOpen, isLockingBeforeLeave, lockReminderStorageKey]);

  function showToast(title, message) {
    setToast({ title, message });
    window.setTimeout(() => setToast(null), 3200);
  }

  async function handleOpenLocationSettings() {
    if (!locationId) return;

    setIsLocationSettingsOpen(true);
    setPicLocation(null);
    setPicLocationSettingsError("");
    setIsPicLocationLoading(true);

    try {
      setPicLocation(await getCurrentPicLocationRequest());
    } catch (error) {
      setPicLocationSettingsError(error?.response?.data?.message || error?.message || "Gagal mengambil data lokasi.");
    } finally {
      setIsPicLocationLoading(false);
    }
  }

  async function handleSavePicLocation(payload) {
    if (isPicLocationSubmitting) return;

    setIsPicLocationSubmitting(true);
    setPicLocationSettingsError("");

    try {
      const updatedLocation = await updateCurrentPicLocationRequest(payload);
      setPicLocation(updatedLocation);
      updateAuthUser({
        location: updatedLocation,
        defaultLocation: updatedLocation,
        default_location: updatedLocation,
      });
      setIsLocationSettingsOpen(false);
      showToast("Lokasi berhasil diperbarui", `${updatedLocation.name} sudah menggunakan data terbaru.`);
      await Promise.all([fetchLocationBoxes({ silent: true }), fetchLocationDrivers()]);
    } catch (error) {
      setPicLocationSettingsError(error?.response?.data?.message || error?.message || "Gagal menyimpan data lokasi.");
    } finally {
      setIsPicLocationSubmitting(false);
    }
  }

  function saveLockReminderSnooze() {
    if (snoozeReminder) snoozeLockReminderForToday(lockReminderStorageKey);
  }

  function handleStayOnBoxPage() {
    if (isLockingBeforeLeave) return;
    pendingLeaveActionRef.current = null;
    setSnoozeReminder(false);
    setIsLeavePromptOpen(false);
  }

  function continuePendingLeave() {
    const pendingAction = pendingLeaveActionRef.current;
    pendingLeaveActionRef.current = null;
    setIsLeavePromptOpen(false);

    if (!pendingAction) return;

    bypassLeaveGuardRef.current = true;
    pendingAction();
    window.setTimeout(() => {
      bypassLeaveGuardRef.current = false;
    }, 10_000);
  }

  function handleLeaveBoxPage() {
    saveLockReminderSnooze();
    continuePendingLeave();
  }

  async function handleLockBoxesAndLeave() {
    if (boxesNeedingLockReminder.length === 0) {
      saveLockReminderSnooze();
      continuePendingLeave();
      return;
    }

    setIsLockingBeforeLeave(true);
    const results = await Promise.allSettled(boxesNeedingLockReminder.map((box) => lockBoxRequest(box.id)));
    const failedCount = results.filter((result) => result.status === "rejected").length;

    await fetchLocationBoxes({ silent: true });
    setIsLockingBeforeLeave(false);

    if (failedCount > 0) {
      showToast(
        "Sebagian box belum berhasil dikunci",
        `${failedCount} box gagal dikunci. Periksa kembali box sebelum meninggalkan halaman.`,
      );
      return;
    }

    saveLockReminderSnooze();
    continuePendingLeave();
  }

  async function handleManageTabChange(nextTab) {
    setActiveTab(nextTab);

    if (!boxNotifications.unread[nextTab]) return;

    const refreshed = nextTab === "location" ? await fetchLocationBoxes({ silent: true }) : await fetchIncomingBoxes();

    if (refreshed) markNotificationTabSeen(notificationContextKey, nextTab);
  }

  function openShipmentDrawer(targetBox = null) {
    setShipmentDrawer({ open: true, targetBox });
  }

  function closeShipmentList() {
    shipmentListRequestRef.current += 1;
    setShipmentListBox(null);
    setIsShipmentListLoading(false);
    setRemovingShipmentId("");
  }

  async function handleOpenShipmentList(box) {
    if (!box?.id) return;
    const requestId = shipmentListRequestRef.current + 1;
    shipmentListRequestRef.current = requestId;
    setShipmentListBox({ ...box, shipments: [] });
    setIsShipmentListLoading(true);

    try {
      const entries = await getActiveBoxShipmentsRequest(box.id, {
        activeOnly: box.status !== "completed",
      });
      if (shipmentListRequestRef.current !== requestId) return;
      const shipments = normalizeBoxShipmentEntries(entries);
      setShipmentListBox({ ...box, shipments, shipmentCount: shipments.length });
    } catch (error) {
      if (shipmentListRequestRef.current !== requestId) return;
      showToast(
        "Gagal memuat isi box",
        error?.response?.data?.message || error?.message || "Daftar pengiriman belum dapat ditampilkan.",
      );
    } finally {
      if (shipmentListRequestRef.current === requestId) setIsShipmentListLoading(false);
    }
  }

  async function handleRemoveShipmentFromList(shipment) {
    const box = shipmentListBox;
    if (!box?.id || box.status !== "open" || !shipment?.id || removingShipmentId) return;

    setRemovingShipmentId(shipment.id);
    try {
      await removeShipmentFromBoxRequest(
        box.id,
        shipment.id,
        "Shipment dikeluarkan dari box melalui daftar pengiriman oleh PIC.",
      );
      setShipmentListBox((currentBox) => {
        if (currentBox?.id !== box.id) return currentBox;
        const shipments = currentBox.shipments.filter((item) => item.id !== shipment.id);
        return { ...currentBox, shipments, shipmentCount: shipments.length };
      });
      showToast("Shipment dikeluarkan", `${shipment.code} telah dikeluarkan dari ${box.code}.`);
      await Promise.all([fetchLocationBoxes({ silent: true }), fetchShipmentQueue()]);
    } catch (error) {
      showToast(
        "Gagal mengeluarkan shipment",
        error?.response?.data?.message || error?.message || "Silakan coba kembali.",
      );
    } finally {
      setRemovingShipmentId("");
    }
  }

  async function fetchBoxDestinationLocations() {
    setIsBoxDestinationsLoading(true);
    setBoxDestinationsError("");
    try {
      setBoxDestinationLocations(await getBoxDestinationLocationsRequest(locationId));
    } catch (error) {
      setBoxDestinationLocations([]);
      setBoxDestinationsError(
        error?.response?.data?.message || error?.message || "Gagal mengambil daftar lokasi tujuan.",
      );
    } finally {
      setIsBoxDestinationsLoading(false);
    }
  }

  function handleOpenCreateBox() {
    setIsCreateBoxOpen(true);
    if (isPicAssignedLocation) fetchBoxDestinationLocations();
  }

  async function handleCreateBox({ name, destinationLocationId }) {
    if (isCreateBoxSubmitting) return;
    if (!locationId) {
      showToast("Gagal membuat box", "Lokasi akun PIC belum tersedia.");
      return;
    }

    setIsCreateBoxSubmitting(true);
    try {
      const box = await createBoxRequest(locationId, name, destinationLocationId);
      setLocationSearch("");
      await fetchLocationBoxes({ silent: true });
      if (box?.id) {
        setRecentlyCreatedBoxId(box.id);
        if (newBoxHighlightTimerRef.current) {
          window.clearTimeout(newBoxHighlightTimerRef.current);
        }
        newBoxHighlightTimerRef.current = window.setTimeout(() => {
          setRecentlyCreatedBoxId("");
          newBoxHighlightTimerRef.current = null;
        }, 2800);
      }
      recordSeenNotificationAddition(notificationContextKey, "location");
      setIsCreateBoxOpen(false);
      showToast(
        "Box baru berhasil dibuat",
        `${box?.name || box?.code || "Box baru"} ditambahkan ke box operasional hari ini.`,
      );
    } catch (error) {
      showToast("Gagal membuat box", error?.response?.data?.message || error?.message || "Silakan coba kembali.");
    } finally {
      setIsCreateBoxSubmitting(false);
    }
  }

  async function handleRefreshLocationBoxes() {
    setLocationSearch("");
    const isSuccess = await fetchLocationBoxes({ silent: true });
    if (isSuccess) showToast("Daftar box diperbarui", "Data box operasional terbaru sudah ditampilkan.");
  }

  async function handleBoxMenuAction(action, box) {
    if (action === "rename") {
      setRenameBox(box);
      return;
    }
    if (action === "destination") {
      setDestinationBox(box);
      fetchBoxDestinationLocations();
      return;
    }
    if (action === "qr") {
      setQrBox(box);
      return;
    }
    if (action === "empty") {
      setEmptyBox(box);
      return;
    }
    if (action === "toggleLock") {
      if (box.driverTripId) {
        showToast("Box masih ditugaskan", "Batalkan penugasan driver sebelum membuka box.");
        return;
      }
      setStatusBox(box);
      return;
    }
    if (action === "delete") {
      setDeleteBox(box);
      return;
    }

    try {
      if (action === "downloadQr") {
        await downloadBoxDocument(box);
        showToast("PDF berhasil dibuat", `${box.code} sudah diunduh.`);
      }
      if (action === "printQr") {
        await printBoxDocument(box);
      }
    } catch (error) {
      showToast(
        action === "printQr" ? "Gagal membuka halaman print" : "Gagal membuat PDF",
        error?.message || "Silakan coba kembali.",
      );
    }
  }

  async function handleEmptyBox(reason) {
    if (!emptyBox?.id) return;

    setIsBoxActionSubmitting(true);
    try {
      const entries = await getActiveBoxShipmentsRequest(emptyBox.id);
      const shipmentIds = entries.map((entry) => entry?.shipment?.id || entry?.shipment_id).filter(Boolean);

      if (shipmentIds.length === 0) {
        showToast("Box sudah kosong", `${emptyBox.code} tidak memiliki shipment aktif.`);
      } else {
        const results = await Promise.allSettled(
          shipmentIds.map((shipmentId) => removeShipmentFromBoxRequest(emptyBox.id, shipmentId, reason)),
        );
        const failedCount = results.filter((result) => result.status === "rejected").length;
        if (failedCount > 0) throw new Error(`${failedCount} shipment gagal dikeluarkan dari box.`);
        showToast("Box berhasil dikosongkan", `${shipmentIds.length} shipment dikeluarkan dari ${emptyBox.code}.`);
      }

      setEmptyBox(null);
      closeShipmentList();
      await Promise.all([fetchLocationBoxes({ silent: true }), fetchShipmentQueue()]);
    } catch (error) {
      showToast("Gagal mengosongkan box", error?.response?.data?.message || error?.message || "Silakan coba kembali.");
      await fetchLocationBoxes({ silent: true });
    } finally {
      setIsBoxActionSubmitting(false);
    }
  }

  async function handleToggleBoxStatus() {
    if (!statusBox?.id) return;

    if (statusBox.driverTripId) {
      showToast("Box masih ditugaskan", "Batalkan penugasan driver sebelum membuka box.");
      setStatusBox(null);
      return;
    }

    setIsBoxActionSubmitting(true);
    const isLocked = statusBox.status === "locked";
    try {
      if (isLocked) await unlockBoxRequest(statusBox);
      else await lockBoxRequest(statusBox.id);
      showToast(isLocked ? "Box berhasil dibuka" : "Box berhasil dikunci", statusBox.code);
      setStatusBox(null);
      await fetchLocationBoxes({ silent: true });
    } catch (error) {
      showToast(
        isLocked ? "Gagal membuka box" : "Gagal mengunci box",
        error?.response?.data?.message || error?.message || "Silakan coba kembali.",
      );
    } finally {
      setIsBoxActionSubmitting(false);
    }
  }

  async function handleDeleteBox() {
    if (!deleteBox?.id) return;

    setIsBoxActionSubmitting(true);
    try {
      const activeShipments = await getActiveBoxShipmentsRequest(deleteBox.id);
      if (activeShipments.length > 0) {
        throw new Error(`Box masih memiliki ${activeShipments.length} shipment aktif.`);
      }

      await deleteBoxRequest(deleteBox.id);
      showToast("Box berhasil dihapus", deleteBox.code);
      setDeleteBox(null);
      await fetchLocationBoxes({ silent: true });
    } catch (error) {
      showToast("Gagal menghapus box", error?.response?.data?.message || error?.message || "Silakan coba kembali.");
    } finally {
      setIsBoxActionSubmitting(false);
    }
  }

  async function handleRenameBox(name) {
    if (!renameBox?.id) return;

    setIsRenameSubmitting(true);
    try {
      const response = await updateBoxNameRequest(renameBox.id, name);
      const savedName = response?.data?.name ?? name ?? "";
      const updateGroup = (group) =>
        group.map((box) => (box.id === renameBox.id ? { ...box, name: savedName || "" } : box));

      setLocationBoxes((current) => ({
        active: updateGroup(current.active),
        pickedUp: updateGroup(current.pickedUp),
        completed: updateGroup(current.completed),
      }));
      setRenameBox(null);
      showToast("Nama box berhasil disimpan", savedName || "Nama box dikosongkan.");
    } catch (error) {
      showToast("Gagal mengubah nama box", error?.response?.data?.message || error?.message || "Silakan coba kembali.");
    } finally {
      setIsRenameSubmitting(false);
    }
  }

  async function handleChangeBoxDestination(destinationLocationId) {
    if (!destinationBox?.id || isDestinationSubmitting) return;

    setIsDestinationSubmitting(true);
    try {
      await updateBoxDestinationRequest(destinationBox.id, destinationLocationId);
      showToast("Tujuan box berhasil diubah", `${destinationBox.code} telah menggunakan tujuan baru.`);
      setDestinationBox(null);
      await fetchLocationBoxes({ silent: true });
    } catch (error) {
      showToast(
        "Gagal mengubah tujuan box",
        error?.response?.data?.message || error?.message || "Silakan coba kembali.",
      );
    } finally {
      setIsDestinationSubmitting(false);
    }
  }

  function handleViewBoxHistory() {
    navigate("/pic/boxes/history");
  }

  async function loadIncomingUnloadShipments(box) {
    if (!box?.id) return;

    setIsIncomingUnloadLoading(true);
    setIncomingUnloadError("");
    try {
      setIncomingUnloadShipments(await getIncomingBoxShipmentsRequest(box.id));
    } catch (error) {
      setIncomingUnloadShipments([]);
      setIncomingUnloadError(error?.response?.data?.message || error?.message || "Gagal mengambil daftar shipment.");
    } finally {
      setIsIncomingUnloadLoading(false);
    }
  }

  function handleUnloadIncomingBox(box) {
    if (box.status !== "arrived") {
      showToast("Box belum sampai", "Shipment hanya dapat dikeluarkan setelah box tiba di lokasi.");
      return;
    }

    setIncomingUnloadBox(box);
    setIncomingUnloadShipments([]);
    setIncomingUnloadError("");
    loadIncomingUnloadShipments(box);
  }

  async function handleConfirmIncomingUnload() {
    const box = incomingUnloadBox;
    const tripId = box?.driverTrip?.id;
    if (isIncomingUnloadSubmitting) return;
    if (!tripId) {
      showToast("Trip tidak tersedia", "Data trip untuk box ini tidak ditemukan. Muat ulang daftar Box Masuk.");
      return;
    }

    setIsIncomingUnloadSubmitting(true);
    let unloadCompleted = incomingUnloadShipments.length === 0;

    try {
      let unloadedCount = 0;
      if (incomingUnloadShipments.length > 0) {
        const unloadResult = await unloadIncomingTripRequest(tripId, box.code);
        unloadedCount = Number(unloadResult?.unloaded_count || incomingUnloadShipments.length);
        unloadCompleted = true;
      }

      await completeIncomingTripRequest(tripId);
      setIncomingUnloadBox(null);
      setIncomingUnloadShipments([]);
      const processedCount = unloadedCount || incomingUnloadShipments.length;
      showToast(
        "Shipment berhasil dikeluarkan",
        processedCount > 0
          ? `${processedCount} shipment dari ${box.code} telah diproses dan trip selesai.`
          : `${box.code} tidak memiliki shipment aktif yang tersisa dan trip telah diselesaikan.`,
      );
      await Promise.all([fetchIncomingBoxes(), fetchShipmentQueue(), fetchLocationDrivers()]);
    } catch (error) {
      showToast(
        unloadCompleted ? "Trip belum berhasil diselesaikan" : "Gagal mengeluarkan shipment",
        error?.response?.data?.message || error?.message || "Silakan coba kembali.",
      );
      await Promise.allSettled([fetchIncomingBoxes(), fetchShipmentQueue(), fetchLocationDrivers()]);
      await loadIncomingUnloadShipments(box);
    } finally {
      setIsIncomingUnloadSubmitting(false);
    }
  }

  async function handleBatchAddShipments({ shipmentIds, targetBox }) {
    if (!targetBox?.id || shipmentIds.length === 0) return;

    setIsAddingShipments(true);
    const results = await Promise.allSettled(
      shipmentIds.map((shipmentId) => addShipmentToBoxRequest(targetBox.id, shipmentId)),
    );
    const successCount = results.filter((result) => result.status === "fulfilled").length;
    const failedCount = results.length - successCount;

    await Promise.all([fetchShipmentQueue(), fetchLocationBoxes({ silent: true })]);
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

  async function handleAssignLocationDriver(box, driver) {
    if (!box?.id || !driver?.id || isDriverAssignmentSubmitting) return;

    if (box.status !== "locked") {
      showToast("Box belum terkunci", "Kunci box sebelum menugaskan driver.");
      return;
    }

    if (box.hasMultipleDestinations) {
      showToast("Tujuan shipment berbeda", "Seluruh shipment dalam box harus memiliki satu lokasi tujuan.");
      return;
    }

    if (!box.destinationLocationId) {
      showToast("Tujuan belum tersedia", "Lokasi tujuan shipment pada box ini belum dapat ditentukan.");
      return;
    }

    setIsDriverAssignmentSubmitting(true);
    try {
      await assignDriverToBoxRequest(box.id, driver.id, box.destinationLocationId);
      setAssignmentBox(null);
      showToast("Driver berhasil ditugaskan", `${driver.name} akan membawa ${box.code}.`);
      await Promise.all([fetchLocationBoxes({ silent: true }), fetchLocationDrivers()]);
    } catch (error) {
      showToast("Gagal menugaskan driver", error?.response?.data?.message || error?.message || "Silakan coba kembali.");
      await fetchDriverAssignmentOptions();
    } finally {
      setIsDriverAssignmentSubmitting(false);
    }
  }

  function handleOpenDriverAssignment(box) {
    setAssignmentBox(box);
    setDriverAssignmentOptions([]);
    fetchDriverAssignmentOptions();
  }

  async function handleCancelDriverAssignment() {
    if (!cancelAssignmentBox?.id || isDriverAssignmentSubmitting) return;

    setIsDriverAssignmentSubmitting(true);
    try {
      await cancelDriverAssignmentRequest(cancelAssignmentBox.id);
      showToast("Penugasan dibatalkan", `${cancelAssignmentBox.code} dapat ditugaskan kembali.`);
      setCancelAssignmentBox(null);
      await Promise.all([fetchLocationBoxes({ silent: true }), fetchLocationDrivers()]);
    } catch (error) {
      showToast(
        "Gagal membatalkan penugasan",
        error?.response?.data?.message || error?.message || "Silakan coba kembali.",
      );
    } finally {
      setIsDriverAssignmentSubmitting(false);
    }
  }

  async function handlePickupCancellationReviewed(decision) {
    await Promise.all([fetchLocationBoxes({ silent: true }), fetchLocationDrivers()]);
    showToast(
      decision === "approved" ? "Pembatalan disetujui" : "Pembatalan ditolak",
      decision === "approved" ? "Box sudah dikembalikan untuk penugasan ulang." : "Driver dapat melanjutkan pickup.",
    );
  }

  function handleAddPlottingDriver(driverId) {
    const driver = locationDrivers.find((item) => item.id === driverId);
    setPlotting((current) => (Object.hasOwn(current, driverId) ? current : { [driverId]: [], ...current }));
    showToast("Area penugasan siap", `Sekarang Anda dapat menempatkan box untuk ${driver?.name}.`);
  }

  function handleRemovePlottingDriver(driverId) {
    const driver = locationDrivers.find((item) => item.id === driverId);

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

  async function handleDropBox(boxId, driverId) {
    const selectedBox = plottingBoxes.find((item) => item.id === boxId);
    const driver = locationDrivers.find((item) => item.id === driverId);
    if (!selectedBox || selectedBox.driverTripId || !driver || isDriverAssignmentSubmitting) return;

    if (selectedBox.status !== "locked") {
      showToast("Box belum terkunci", "Hanya box siap dijemput yang dapat ditugaskan.");
      return;
    }

    if (selectedBox.hasMultipleDestinations) {
      showToast("Tujuan shipment berbeda", "Seluruh shipment dalam box harus memiliki satu lokasi tujuan.");
      return;
    }

    if (!selectedBox.destinationLocationId) {
      showToast("Tujuan belum tersedia", "Lokasi tujuan shipment pada box ini belum dapat ditentukan.");
      return;
    }

    setIsDriverAssignmentSubmitting(true);
    try {
      await assignDriverToBoxRequest(selectedBox.id, driver.id, selectedBox.destinationLocationId);
      showToast("Driver berhasil ditugaskan", `${driver.name} akan membawa ${selectedBox.code}.`);
      await Promise.all([fetchLocationBoxes({ silent: true }), fetchLocationDrivers()]);
    } catch (error) {
      showToast("Gagal menugaskan driver", error?.response?.data?.message || error?.message || "Silakan coba kembali.");
    } finally {
      setIsDriverAssignmentSubmitting(false);
    }
  }

  function handleRemovePlottedBox(boxId) {
    setPlotting((current) =>
      Object.fromEntries(
        Object.entries(current).map(([driverId, boxIds]) => [driverId, boxIds.filter((item) => item !== boxId)]),
      ),
    );
    const box = plottingBoxes.find((item) => item.id === boxId);
    showToast("Penugasan box dibatalkan", `${box?.code} kembali ke daftar box yang tersedia.`);
  }

  return (
    <MainLayout navItems={NAV_ITEMS_PIC} greeting={<Greeting />}>
      <main className={styles.page}>
        <div className="airmail-stripe airmail-stripe--top d-md-none" />

        <header className={`${styles.pageHeader} ${styles.trackingPageHeader}`}>
          <div>
            <h1>Kelola Box</h1>
            <div className={styles.pageLocation}>
              <MapPin size={14} />
              <span>{locationName}</span>
              <button
                type="button"
                className={styles.locationSettingsButton}
                onClick={handleOpenLocationSettings}
                disabled={!locationId}
                aria-label="Buka pengaturan lokasi"
                title="Pengaturan lokasi"
              >
                <Settings size={14} />
              </button>
            </div>
          </div>

          <PublicTrackingButton
            onClick={() => setIsPublicTrackingModalOpen(true)}
          />
        </header>

        <ManageBoxTabs
          activeTab={activeTab}
          onChange={handleManageTabChange}
          counts={manageTabCounts}
          notifications={boxNotifications.unread}
          showPlotting={isPicAssignedLocation}
        />

        <div className={`${styles.pageGrid} ${activeTab !== "plotting" ? styles.pageGridBoxFocus : ""}`}>
          <div className={styles.mainPanel} role="tabpanel">
            {activeTab === "location" && (
              <LocationPanel
                boxes={locationBoxes}
                onCreateBox={handleOpenCreateBox}
                onRefresh={handleRefreshLocationBoxes}
                searchValue={locationSearch}
                onSearchChange={setLocationSearch}
                onBoxAction={handleBoxMenuAction}
                onViewBoxHistory={handleViewBoxHistory}
                onBoxClick={handleOpenShipmentList}
                onAssignDriver={handleOpenDriverAssignment}
                onAssignBlocked={(message) => showToast("Driver belum dapat ditugaskan", message)}
                onCancelAssignment={setCancelAssignmentBox}
                enableDriverAssignment={isPicAssignedLocation}
                onOpenShipmentQueue={openShipmentDrawer}
                shipmentQueueCount={shipmentQueue.readyForBox.length + shipmentQueue.readyToReceive.length}
                recentlyCreatedBoxId={recentlyCreatedBoxId}
                isLoading={isLocationLoading}
                errorMessage={locationError}
              />
            )}
            {activeTab === "incoming" && (
              <IncomingPanel
                boxes={incomingBoxes}
                onBoxClick={handleOpenShipmentList}
                onUnloadShipments={handleUnloadIncomingBox}
                isLoading={isIncomingLoading}
                errorMessage={incomingError}
                onRefresh={fetchIncomingBoxes}
              />
            )}
            {activeTab === "plotting" && (
              <PlottingPanel
                drivers={locationDrivers}
                boxes={plottingBoxes}
                plotting={plotting}
                onAddDriver={handleAddPlottingDriver}
                onDropBox={handleDropBox}
                onRemoveBox={handleRemovePlottedBox}
                onRemoveDriver={handleRemovePlottingDriver}
                onCancelAssignment={setCancelAssignmentBox}
                onBoxClick={handleOpenShipmentList}
                onDragStart={handleDragStart}
              />
            )}
          </div>

          <div className={styles.asideColumn}>
            {activeTab === "plotting" ? (
              <PlottingSidebar
                boxes={plottingBoxes}
                plotting={plotting}
                onBoxClick={handleOpenShipmentList}
                onDragStart={handleDragStart}
              />
            ) : null}
            {activeTab !== "plotting" && (
              <>
                <PickupCancellationPanel
                  requests={pickupCancellationRequests}
                  onReviewed={handlePickupCancellationReviewed}
                />
                <DriverRoster
                  drivers={locationDrivers}
                  isLoading={isDriversLoading}
                  errorMessage={driversError}
                  onRefresh={fetchLocationDrivers}
                />
              </>
            )}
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

        {isLocationSettingsOpen && (
          <EditPicLocationModal
            key={picLocation?.id || "loading-location"}
            location={picLocation}
            isLoading={isPicLocationLoading}
            isSubmitting={isPicLocationSubmitting}
            errorMessage={picLocationSettingsError}
            onClose={() => {
              if (!isPicLocationSubmitting) setIsLocationSettingsOpen(false);
            }}
            onSave={handleSavePicLocation}
          />
        )}

        {shipmentListBox && (
          <BoxShipmentListModal
            box={shipmentListBox}
            isLoading={isShipmentListLoading}
            removingShipmentId={removingShipmentId}
            onClose={closeShipmentList}
            onRemoveShipment={shipmentListBox.status === "open" ? handleRemoveShipmentFromList : undefined}
            onLockBox={(box) => {
              closeShipmentList();
              setStatusBox(box);
            }}
            onViewDetail={(box) => {
              closeShipmentList();
              navigate(`/pic/boxes/${box.id}`);
            }}
          />
        )}

        {incomingUnloadBox && (
          <ConfirmUnloadIncomingBoxModal
            box={incomingUnloadBox}
            shipments={incomingUnloadShipments}
            isLoading={isIncomingUnloadLoading}
            errorMessage={incomingUnloadError}
            isSubmitting={isIncomingUnloadSubmitting}
            onRefresh={() => loadIncomingUnloadShipments(incomingUnloadBox)}
            onClose={() => {
              if (!isIncomingUnloadSubmitting) setIncomingUnloadBox(null);
            }}
            onConfirm={handleConfirmIncomingUnload}
          />
        )}

        {assignmentBox && (
          <DriverAssignmentModal
            box={assignmentBox}
            drivers={driverAssignmentOptions}
            isLoading={isDriverAssignmentOptionsLoading}
            isSubmitting={isDriverAssignmentSubmitting}
            errorMessage={driverAssignmentOptionsError}
            onRefresh={fetchDriverAssignmentOptions}
            onClose={() => setAssignmentBox(null)}
            onAssignDriver={handleAssignLocationDriver}
          />
        )}

        {cancelAssignmentBox && (
          <ConfirmCancelAssignmentModal
            box={cancelAssignmentBox}
            isSubmitting={isDriverAssignmentSubmitting}
            onClose={() => {
              if (!isDriverAssignmentSubmitting) setCancelAssignmentBox(null);
            }}
            onConfirm={handleCancelDriverAssignment}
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

        {destinationBox && (
          <ChangeBoxDestinationModal
            box={destinationBox}
            locations={boxDestinationLocations}
            isLocationsLoading={isBoxDestinationsLoading}
            locationsError={boxDestinationsError}
            isSubmitting={isDestinationSubmitting}
            onRefreshLocations={fetchBoxDestinationLocations}
            onClose={() => {
              if (!isDestinationSubmitting) setDestinationBox(null);
            }}
            onSave={handleChangeBoxDestination}
          />
        )}

        {isCreateBoxOpen && (
          <CreateBoxModal
            locations={boxDestinationLocations}
            isLocationsLoading={isBoxDestinationsLoading}
            locationsError={boxDestinationsError}
            requireDestination={isPicAssignedLocation}
            isSubmitting={isCreateBoxSubmitting}
            onRefreshLocations={fetchBoxDestinationLocations}
            onClose={() => {
              if (!isCreateBoxSubmitting) setIsCreateBoxOpen(false);
            }}
            onCreate={handleCreateBox}
          />
        )}

        {qrBox && <BoxQrModal box={qrBox} onClose={() => setQrBox(null)} />}

        {emptyBox && (
          <ConfirmEmptyBoxModal
            box={emptyBox}
            shipmentCount={emptyBox.shipmentCount}
            isSubmitting={isBoxActionSubmitting}
            onClose={() => {
              if (!isBoxActionSubmitting) setEmptyBox(null);
            }}
            onConfirm={handleEmptyBox}
            onViewShipments={(box) => {
              setEmptyBox(null);
              handleOpenShipmentList(box);
            }}
          />
        )}

        {statusBox && (
          <ConfirmBoxStatusModal
            box={statusBox}
            isSubmitting={isBoxActionSubmitting}
            onClose={() => {
              if (!isBoxActionSubmitting) setStatusBox(null);
            }}
            onConfirm={handleToggleBoxStatus}
          />
        )}

        {deleteBox && (
          <ConfirmDeleteBoxModal
            box={deleteBox}
            isSubmitting={isBoxActionSubmitting}
            onClose={() => {
              if (!isBoxActionSubmitting) setDeleteBox(null);
            }}
            onConfirm={handleDeleteBox}
          />
        )}

        {isLeavePromptOpen && boxesNeedingLockReminder.length > 0 && (
          <LockBoxesBeforeLeaveModal
            boxes={boxesNeedingLockReminder}
            snoozeChecked={snoozeReminder}
            isLocking={isLockingBeforeLeave}
            onSnoozeChange={setSnoozeReminder}
            onStay={handleStayOnBoxPage}
            onLeave={handleLeaveBoxPage}
            onLockAndLeave={handleLockBoxesAndLeave}
          />
        )}

        {isPublicTrackingModalOpen && (
          <PublicTrackingSearchModal
            onClose={() => setIsPublicTrackingModalOpen(false)}
          />
        )}

        <Toast toast={toast} onClose={() => setToast(null)} />
      </main>
    </MainLayout>
  );
}
