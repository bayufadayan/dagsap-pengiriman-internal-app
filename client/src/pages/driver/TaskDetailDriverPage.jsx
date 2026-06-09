import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Alert, Form, Modal, Spinner } from "react-bootstrap";
import { useNavigate, useParams } from "react-router-dom";
import {
  AlertTriangle,
  ArrowLeft,
  Box,
  Camera,
  CheckCircle2,
  Clock3,
  FileText,
  ImagePlus,
  Loader2,
  MapPin,
  PackageCheck,
  ScanLine,
  Truck,
  UserRound,
} from "lucide-react";

import DriverMobileLayout from "@/layouts/DriverMobileLayout";
import QrScannerPanel from "@/components/features/driver/QrScannerPanel";
import {
  useConfirmDriverDeliveryMutation,
  useConfirmDriverPickupMutation,
  useDriverTaskDetailQuery,
  useReportDriverIssueMutation,
  useScanDriverItemMutation,
  useUploadDriverProofImageMutation,
} from "@/hooks/queries/useDriverQueries";
import {
  buildDeliveryProofTempId,
  extractItemCodeFromQr,
  formatAddress,
  formatDateTime,
  formatLocation,
  getApiErrorMessage,
  getAssignmentStatusLabel,
  getDeliveryProgress,
  getItemCodes,
  getItemStatusLabel,
  getPickupProgress,
  getRouteItems,
  getRouteProgress,
  getRouteStatusLabel,
  getRoutesFromTask,
  getShipmentFromTask,
  getShipmentStatusLabel,
  getStatusVariant,
  getTaskCapabilities,
  getTaskItems,
  getTaskStatusMeta,
  isItemDeliveryScanned,
  isItemPickupScanned,
} from "@/lib/utils/driverMapper";

const CONDITION_OPTIONS = [
  { label: "Baik", value: "GOOD" },
  { label: "Rusak", value: "DAMAGED" },
  { label: "Hilang", value: "MISSING" },
];

const ISSUE_OPTIONS = [
  { label: "Terlambat", value: "DELAYED" },
  { label: "Barang Rusak", value: "DAMAGED" },
  { label: "Barang Hilang", value: "MISSING" },
  { label: "Lainnya", value: "OTHER" },
];

const SCAN_MODAL_STATUS = {
  IDLE: "IDLE",
  PROCESSING: "PROCESSING",
  SUCCESS: "SUCCESS",
  ERROR: "ERROR",
};

const INITIAL_SCAN_RESULT = {
  status: SCAN_MODAL_STATUS.IDLE,
  title: "",
  message: "",
  itemCode: "",
  itemName: "",
};

function StatusBadge({ children, variant }) {
  const safeVariant = variant || getStatusVariant(children);

  return (
    <span className={`badge rounded-pill bg-${safeVariant}-subtle text-${safeVariant}`}>
      {children || "-"}
    </span>
  );
}

function SectionCard({ title, children, action, className = "" }) {
  return (
    <section className={`bg-white border rounded-4 p-3 p-lg-4 shadow-sm ${className}`}>
      <div className="d-flex justify-content-between align-items-center gap-3 mb-3">
        <h2 className="h5 fw-bold mb-0">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

function InfoItem({ icon, label, value }) {
  return (
    <div className="border rounded-4 p-3 h-100 bg-white">
      <div className="d-flex align-items-center gap-2 text-secondary small mb-1">
        {icon}
        <span>{label}</span>
      </div>
      <div className="fw-bold">{value || "-"}</div>
    </div>
  );
}

function ProgressBar({ current, total, variant = "primary" }) {
  const percent = total > 0 ? Math.round((current / total) * 100) : 0;

  return (
    <div>
      <div className="d-flex justify-content-between small mb-1">
        <span className="fw-semibold">Progress scan</span>
        <span className="text-secondary">
          {current}/{total} barang
        </span>
      </div>
      <div className="progress rounded-pill" style={{ height: 10 }}>
        <div
          className={`progress-bar bg-${variant}`}
          style={{ width: `${percent}%` }}
          role="progressbar"
          aria-valuenow={percent}
          aria-valuemin="0"
          aria-valuemax="100"
        />
      </div>
    </div>
  );
}

function ItemChecklist({ items, completedCodes, mode, routeId }) {
  const completedSet = new Set(completedCodes);

  if (items.length === 0) {
    return (
      <div className="small text-secondary border rounded-4 p-3 bg-light">
        Tidak ada barang pada tahap ini.
      </div>
    );
  }

  return (
    <div className="d-grid gap-2">
      {items.map((item) => {
        const itemRoute = item.itemRoute;
        const isCompleted =
          completedSet.has(item.item_code) ||
          (mode === "PICKUP" ? isItemPickupScanned(item) : isItemDeliveryScanned(item, routeId));

        return (
          <article
            key={`${mode}-${routeId || "pickup"}-${item.id || item.item_code}`}
            className={`border rounded-4 p-3 d-flex gap-3 align-items-start ${isCompleted ? "border-success bg-success-subtle" : "bg-white"}`}
          >
            <div
              className={`rounded-circle d-flex align-items-center justify-content-center flex-shrink-0 ${isCompleted ? "bg-success text-white" : "bg-light border text-secondary"}`}
              style={{ width: 34, height: 34 }}
            >
              {isCompleted ? <CheckCircle2 size={19} /> : <FileText size={18} />}
            </div>

            <div className="flex-grow-1 overflow-hidden">
              <div className="fw-bold text-truncate">{item.item_name}</div>
              <div className="small text-secondary text-truncate">{item.item_code}</div>
              <div className="small text-secondary mt-1">
                {item.item_type} • {getItemStatusLabel(item.status)}
                {item.is_round_trip ? " • Round trip" : ""}
              </div>
              {item.description && (
                <div className="small text-secondary line-clamp-2 mt-1">{item.description}</div>
              )}
              {itemRoute && (
                <div className="small text-secondary mt-1">
                  Pickup: {itemRoute.is_scanned_pickup ? "sudah" : "belum"} • Delivery:{" "}
                  {itemRoute.is_scanned_delivery ? "sudah" : "belum"}
                </div>
              )}
            </div>

            <StatusBadge variant={isCompleted ? "success" : "warning"}>
              {isCompleted ? "Terscan" : "Belum"}
            </StatusBadge>
          </article>
        );
      })}
    </div>
  );
}

function ScanResultContent({ scanResult, onRetry, onHide }) {
  const isSuccess = scanResult.status === SCAN_MODAL_STATUS.SUCCESS;
  const Icon = isSuccess ? CheckCircle2 : AlertTriangle;
  const iconClassName = isSuccess
    ? "bg-success-subtle text-success"
    : "bg-danger-subtle text-danger";
  const buttonClassName = isSuccess ? "btn-success" : "btn-danger";

  return (
    <div className="py-4 py-lg-5 text-center">
      <div
        className={`rounded-circle d-inline-flex align-items-center justify-content-center mb-3 ${iconClassName}`}
        style={{ width: 72, height: 72 }}
      >
        <Icon size={36} />
      </div>

      <h3 className="h5 fw-bold mb-2">{scanResult.title}</h3>
      <p className="text-secondary mb-4 mx-auto" style={{ maxWidth: 460 }}>
        {scanResult.message}
      </p>

      {(scanResult.itemCode || scanResult.itemName) && (
        <div
          className="border rounded-4 bg-light p-3 mb-4 mx-auto text-start"
          style={{ maxWidth: 420 }}
        >
          <div className="small text-secondary">Barang</div>
          <div className="fw-bold">{scanResult.itemCode || "-"}</div>
          {scanResult.itemName && <div className="small text-secondary">{scanResult.itemName}</div>}
        </div>
      )}

      <div className="d-flex justify-content-center flex-wrap gap-2">
        <button
          type="button"
          className={`btn ${buttonClassName} rounded-3 fw-semibold`}
          onClick={onRetry}
        >
          Scan Lagi
        </button>
        <button
          type="button"
          className="btn btn-light border rounded-3 fw-semibold"
          onClick={onHide}
        >
          Tutup
        </button>
      </div>
    </div>
  );
}

function ScanModal({
  show,
  onHide,
  scanMode,
  manualCode,
  setManualCode,
  isSubmitting,
  scanResult,
  onRetry,
  onScanDetected,
  onManualSubmit,
  routeLabel,
}) {
  const isIdle = scanResult.status === SCAN_MODAL_STATUS.IDLE;
  const isProcessing = scanResult.status === SCAN_MODAL_STATUS.PROCESSING || isSubmitting;
  const canScan = isIdle && !isProcessing;
  const isScannerActive = show && canScan;

  return (
    <Modal show={show} onHide={onHide} centered size="lg">
      <Modal.Header closeButton>
        <Modal.Title className="h5 mb-0">
          Scan {scanMode === "PICKUP" ? "Pickup" : "Delivery"}
        </Modal.Title>
      </Modal.Header>

      <Modal.Body>
        {canScan && (
          <div className="row g-3">
            <div className="col-12 col-lg-8">
              <QrScannerPanel isActive={isScannerActive} onDetected={onScanDetected} height={360} />
            </div>

            <div className="col-12 col-lg-4 d-flex flex-column">
              <div className="border rounded-4 p-3 bg-light mb-3">
                <div className="small text-secondary">Mode</div>
                <div className="fw-bold">
                  {scanMode === "PICKUP" ? "Pickup barang" : "Delivery barang"}
                </div>
                {routeLabel && <div className="small text-secondary mt-1">{routeLabel}</div>}
              </div>

              <Form onSubmit={onManualSubmit}>
                <Form.Group className="mb-3">
                  <Form.Label className="small fw-semibold text-secondary">Input Manual</Form.Label>
                  <Form.Control
                    className="rounded-3"
                    value={manualCode}
                    disabled={isSubmitting}
                    onChange={(event) => setManualCode(event.target.value)}
                    placeholder="Masukkan kode barang"
                  />
                </Form.Group>

                <button
                  type="submit"
                  className="btn btn-primary rounded-3 w-100 fw-semibold"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <>
                      <Spinner size="sm" className="me-2" /> Memproses...
                    </>
                  ) : (
                    "Validasi Kode"
                  )}
                </button>
              </Form>

              <div className="small text-secondary mt-3">
                Setelah QR terbaca, kamera otomatis berhenti agar request tidak terkirim berulang.
              </div>
            </div>
          </div>
        )}

        {isProcessing && (
          <div className="py-5 text-center">
            <Loader2 size={38} className="text-primary animate-spin mb-3" />
            <h3 className="h5 fw-bold mb-2">{scanResult.title || "Memvalidasi scan..."}</h3>
            <p className="text-secondary mb-0">
              {scanResult.message || "Mohon tunggu, kode barang sedang diproses."}
            </p>
          </div>
        )}

        {!isIdle && !isProcessing && (
          <ScanResultContent scanResult={scanResult} onRetry={onRetry} onHide={onHide} />
        )}
      </Modal.Body>
    </Modal>
  );
}

function IssueModal({
  show,
  onHide,
  issueForm,
  setIssueForm,
  items,
  routes,
  isSubmitting,
  onSubmit,
}) {
  return (
    <Modal show={show} onHide={onHide} centered>
      <Modal.Header closeButton>
        <Modal.Title className="h5 mb-0">Laporkan Masalah</Modal.Title>
      </Modal.Header>

      <Form onSubmit={onSubmit}>
        <Modal.Body>
          <div className="row g-3">
            <div className="col-12">
              <Form.Label className="small fw-semibold text-secondary">Jenis Masalah</Form.Label>
              <Form.Select
                className="rounded-3"
                value={issueForm.issue_type}
                onChange={(event) =>
                  setIssueForm((current) => ({ ...current, issue_type: event.target.value }))
                }
              >
                {ISSUE_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </Form.Select>
            </div>

            <div className="col-12">
              <Form.Label className="small fw-semibold text-secondary">Barang Terkait</Form.Label>
              <Form.Select
                className="rounded-3"
                value={issueForm.item_code}
                onChange={(event) =>
                  setIssueForm((current) => ({ ...current, item_code: event.target.value }))
                }
              >
                <option value="">Tidak spesifik</option>
                {items.map((item) => (
                  <option key={item.item_code} value={item.item_code}>
                    {item.item_code} — {item.item_name}
                  </option>
                ))}
              </Form.Select>
            </div>

            <div className="col-12">
              <Form.Label className="small fw-semibold text-secondary">Rute Terkait</Form.Label>
              <Form.Select
                className="rounded-3"
                value={issueForm.route_id}
                onChange={(event) =>
                  setIssueForm((current) => ({ ...current, route_id: event.target.value }))
                }
              >
                <option value="">Tidak spesifik</option>
                {routes.map((route) => (
                  <option key={route.id} value={route.id}>
                    Rute {route.route_order || "-"} — {route.location?.name || "-"}
                  </option>
                ))}
              </Form.Select>
            </div>

            <div className="col-12">
              <Form.Label className="small fw-semibold text-secondary">Catatan Masalah</Form.Label>
              <Form.Control
                as="textarea"
                rows={4}
                className="rounded-3"
                value={issueForm.notes}
                onChange={(event) =>
                  setIssueForm((current) => ({ ...current, notes: event.target.value }))
                }
                placeholder="Jelaskan masalah yang terjadi."
              />
            </div>
          </div>
        </Modal.Body>

        <Modal.Footer>
          <button type="button" className="btn btn-light border rounded-3" onClick={onHide}>
            Batal
          </button>
          <button
            type="submit"
            className="btn btn-danger rounded-3 fw-semibold"
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <>
                <Spinner size="sm" className="me-2" /> Mengirim...
              </>
            ) : (
              "Laporkan"
            )}
          </button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
}

function RouteTimeline({ routes, activeRouteId }) {
  if (routes.length === 0) {
    return <div className="small text-secondary">Belum ada rute.</div>;
  }

  return (
    <div className="d-grid gap-3">
      {routes.map((route) => {
        const progress = getRouteProgress(route);
        const isActive = String(route.id) === String(activeRouteId);

        return (
          <article
            key={route.id}
            className={`border rounded-4 p-3 ${isActive ? "border-primary bg-primary-subtle" : "bg-white"}`}
          >
            <div className="d-flex justify-content-between gap-3 mb-2">
              <div>
                <div className="fw-bold">
                  Rute {route.route_order || "-"} • {route.location?.name || "-"}
                </div>
                <div className="small text-secondary">{formatAddress(route.location)}</div>
              </div>
              <StatusBadge variant={getStatusVariant(route.status)}>
                {getRouteStatusLabel(route.status)}
              </StatusBadge>
            </div>

            <div className="small text-secondary mb-2">
              Pickup {progress.pickupCount}/{progress.totalItems} • Delivery{" "}
              {progress.deliveryCount}/{progress.totalItems}
            </div>

            <div className="d-grid gap-2">
              {(route.recipients || []).map((recipient) => (
                <div key={recipient.id} className="rounded-3 bg-light border p-2 small">
                  <div className="fw-semibold">
                    {recipient.recipientUser?.fullname || recipient.name || "Penerima"}
                  </div>
                  <div className="text-secondary">{recipient.notes || "Tanpa catatan ruangan"}</div>
                </div>
              ))}
            </div>

            {route.deliveryProof?.photo_url && (
              <div className="mt-3">
                <div className="small fw-semibold text-secondary mb-2">Bukti delivery</div>
                <img
                  src={route.deliveryProof.photo_url}
                  alt={`Bukti delivery rute ${route.route_order}`}
                  className="img-fluid rounded-4 border"
                  style={{ maxHeight: 220, objectFit: "cover" }}
                />
              </div>
            )}
          </article>
        );
      })}
    </div>
  );
}

export default function TaskDetailDriverPage() {
  const navigate = useNavigate();
  const params = useParams();
  const assignmentId = params.assignmentId || params.id;
  const scanRequestLockRef = useRef(false);

  const [showScanModal, setShowScanModal] = useState(false);
  const [showIssueModal, setShowIssueModal] = useState(false);
  const [scanMode, setScanMode] = useState("PICKUP");
  const [manualCode, setManualCode] = useState("");
  const [scanResult, setScanResult] = useState(INITIAL_SCAN_RESULT);
  const [selectedDeliveryRouteId, setSelectedDeliveryRouteId] = useState("");
  const [pickupScannedCodes, setPickupScannedCodes] = useState([]);
  const [deliveryScannedByRoute, setDeliveryScannedByRoute] = useState({});
  const [conditionStatus, setConditionStatus] = useState("GOOD");
  const [deliveryNotes, setDeliveryNotes] = useState("");
  const [proofFile, setProofFile] = useState(null);
  const [proofPreviewUrl, setProofPreviewUrl] = useState("");
  const [feedback, setFeedback] = useState({ type: "", message: "" });
  const [issueForm, setIssueForm] = useState({
    issue_type: "DAMAGED",
    item_code: "",
    route_id: "",
    notes: "",
  });

  const {
    data: taskDetail,
    isLoading,
    isError,
    error,
    refetch,
  } = useDriverTaskDetailQuery(assignmentId);

  const scanMutation = useScanDriverItemMutation();
  const pickupMutation = useConfirmDriverPickupMutation();
  const deliveryMutation = useConfirmDriverDeliveryMutation();
  const issueMutation = useReportDriverIssueMutation();
  const uploadProofMutation = useUploadDriverProofImageMutation();

  const shipment = getShipmentFromTask(taskDetail);
  const routes = useMemo(() => getRoutesFromTask(taskDetail), [taskDetail]);
  const taskItems = useMemo(() => getTaskItems(taskDetail), [taskDetail]);
  const pickupProgress = useMemo(
    () => getPickupProgress(taskDetail, pickupScannedCodes),
    [taskDetail, pickupScannedCodes],
  );
  const selectedRoute = useMemo(
    () => routes.find((route) => String(route.id) === String(selectedDeliveryRouteId)) || null,
    [routes, selectedDeliveryRouteId],
  );
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const deliveryRouteCodes = deliveryScannedByRoute[selectedDeliveryRouteId] || [];
  const deliveryProgress = useMemo(
    () => getDeliveryProgress(taskDetail, selectedDeliveryRouteId, deliveryRouteCodes),
    [taskDetail, selectedDeliveryRouteId, deliveryRouteCodes],
  );
  const capabilities = useMemo(() => getTaskCapabilities(taskDetail), [taskDetail]);
  const taskMeta = useMemo(() => getTaskStatusMeta(taskDetail || {}), [taskDetail]);
  const allItems = useMemo(() => pickupProgress.items, [pickupProgress.items]);
  const logs = shipment?.logs || [];
  const isActionLoading =
    scanMutation.isPending ||
    pickupMutation.isPending ||
    deliveryMutation.isPending ||
    issueMutation.isPending ||
    uploadProofMutation.isPending;

  useEffect(() => {
    if (!taskDetail) return;

    const initialPickupCodes = getItemCodes(taskItems.filter(isItemPickupScanned));
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPickupScannedCodes(initialPickupCodes);

    const initialDeliveryByRoute = {};
    routes.forEach((route) => {
      initialDeliveryByRoute[route.id] = getItemCodes(
        getRouteItems(taskDetail, route.id).filter((item) => isItemDeliveryScanned(item, route.id)),
      );
    });

    setDeliveryScannedByRoute(initialDeliveryByRoute);

    const nextRoute =
      routes.find(
        (route) => !["DELIVERED", "RECEIVED"].includes(String(route.status || "").toUpperCase()),
      ) ||
      routes[0] ||
      null;

    setSelectedDeliveryRouteId((currentRouteId) => currentRouteId || nextRoute?.id || "");
  }, [routes, taskDetail, taskItems]);

  useEffect(() => {
    return () => {
      if (proofPreviewUrl) URL.revokeObjectURL(proofPreviewUrl);
    };
  }, [proofPreviewUrl]);

  const showFeedback = useCallback((type, message) => {
    setFeedback({ type, message });
  }, []);

  const resetScanModalState = useCallback(() => {
    scanRequestLockRef.current = false;
    setManualCode("");
    setScanResult(INITIAL_SCAN_RESULT);
  }, []);

  function handleCloseScanModal() {
    setShowScanModal(false);
    resetScanModalState();
  }

  function handleRetryScan() {
    resetScanModalState();
  }

  function handleOpenScanModal(nextScanMode = "PICKUP") {
    resetScanModalState();
    setScanMode(nextScanMode);
    setShowScanModal(true);
  }

  function getActiveScanConfig() {
    if (scanMode === "DELIVERY") {
      return {
        routeId: selectedDeliveryRouteId,
        requiredCodes: deliveryProgress.requiredCodes,
        completedCodes: deliveryProgress.completedCodes,
        items: deliveryProgress.items,
      };
    }

    return {
      routeId: null,
      requiredCodes: pickupProgress.requiredCodes,
      completedCodes: pickupProgress.completedCodes,
      items: pickupProgress.items,
    };
  }

  const handleScanSuccess = useCallback(
    (rawValue) => {
      if (scanRequestLockRef.current || scanMutation.isPending) return;

      const itemCode = extractItemCodeFromQr(rawValue);
      const scanConfig = getActiveScanConfig();
      const matchedItem = scanConfig.items.find((item) => item.item_code === itemCode);

      if (!itemCode || !scanConfig.requiredCodes.includes(itemCode)) {
        scanRequestLockRef.current = true;
        setScanResult({
          status: SCAN_MODAL_STATUS.ERROR,
          title: "Barang tidak sesuai",
          message:
            scanMode === "DELIVERY"
              ? "Kode ini tidak termasuk daftar barang pada rute delivery yang dipilih."
              : "Kode ini tidak termasuk daftar barang pada tugas pickup ini.",
          itemCode,
          itemName: "",
        });
        return;
      }

      if (scanConfig.completedCodes.includes(itemCode)) {
        scanRequestLockRef.current = true;
        setScanResult({
          status: SCAN_MODAL_STATUS.SUCCESS,
          title: "Barang sudah terscan",
          message: `Barang ${itemCode} sudah masuk checklist.`,
          itemCode,
          itemName: matchedItem?.item_name || "",
        });
        return;
      }

      scanRequestLockRef.current = true;
      setScanResult({
        status: SCAN_MODAL_STATUS.PROCESSING,
        title: "Memvalidasi scan...",
        message: `Kode ${itemCode} sedang divalidasi ke server.`,
        itemCode,
        itemName: matchedItem?.item_name || "",
      });

      scanMutation.mutate(
        {
          assignmentId,
          payload: {
            item_code: itemCode,
            route_id: scanConfig.routeId,
            scan_type: scanMode,
            notes: `Validasi scan ${scanMode} dari halaman detail driver.`,
          },
        },
        {
          onSuccess: (response) => {
            const scannedItem = response.data?.item;
            const scannedCode = scannedItem?.item_code || itemCode;
            const scannedItemName = scannedItem?.item_name || matchedItem?.item_name || "";

            if (scanMode === "DELIVERY") {
              setDeliveryScannedByRoute((current) => ({
                ...current,
                [scanConfig.routeId]: [
                  ...new Set([...(current[scanConfig.routeId] || []), scannedCode]),
                ],
              }));
            } else {
              setPickupScannedCodes((current) => [...new Set([...current, scannedCode])]);
            }

            setManualCode("");
            setScanResult({
              status: SCAN_MODAL_STATUS.SUCCESS,
              title: "Scan berhasil",
              message: `Barang ${scannedCode} berhasil masuk checklist ${scanMode === "PICKUP" ? "pickup" : "delivery"}.`,
              itemCode: scannedCode,
              itemName: scannedItemName,
            });
          },
          onError: (mutationError) => {
            const message = getApiErrorMessage(mutationError, "Gagal scan barang.");

            setScanResult({
              status: SCAN_MODAL_STATUS.ERROR,
              title: "Scan gagal",
              message,
              itemCode,
              itemName: matchedItem?.item_name || "",
            });
          },
        },
      );
    },
    [
      assignmentId,
      deliveryProgress,
      pickupProgress,
      scanMode,
      scanMutation,
      selectedDeliveryRouteId,
    ],
  );

  function handleManualScanSubmit(event) {
    event.preventDefault();

    if (!manualCode.trim()) {
      showFeedback("danger", "Kode barang wajib diisi.");
      return;
    }

    handleScanSuccess(manualCode);
  }

  function handleProofFileChange(event) {
    const file = event.target.files?.[0] || null;

    if (proofPreviewUrl) {
      URL.revokeObjectURL(proofPreviewUrl);
    }

    setProofFile(file);
    setProofPreviewUrl(file ? URL.createObjectURL(file) : "");
  }

  function handleConfirmPickup() {
    if (!capabilities.canPickup) {
      showFeedback("danger", "Tugas ini belum bisa dikonfirmasi pickup.");
      return;
    }

    if (!pickupProgress.isComplete) {
      showFeedback(
        "danger",
        `Scan semua barang pickup terlebih dahulu. Sisa: ${pickupProgress.missingCodes.join(", ")}.`,
      );
      return;
    }

    pickupMutation.mutate(
      {
        assignmentId,
        payload: {
          item_codes: pickupProgress.requiredCodes,
          notes: "Barang sudah dipickup oleh driver.",
        },
      },
      {
        onSuccess: () => {
          showFeedback(
            "success",
            "Pickup berhasil dikonfirmasi. Lanjutkan delivery ke rute tujuan.",
          );
          refetch();
        },
        onError: (mutationError) => {
          showFeedback("danger", getApiErrorMessage(mutationError, "Gagal konfirmasi pickup."));
        },
      },
    );
  }

  async function uploadProofIfNeeded() {
    if (!proofFile) return null;

    const tempId = buildDeliveryProofTempId(selectedDeliveryRouteId);
    const formData = new FormData();
    formData.append(tempId, proofFile);

    const response = await uploadProofMutation.mutateAsync(formData);

    return response?.data?.[tempId] || null;
  }

  async function handleConfirmDelivery() {
    if (!capabilities.canDelivery) {
      showFeedback(
        "danger",
        "Tugas ini belum bisa dikonfirmasi delivery. Pastikan pickup sudah selesai.",
      );
      return;
    }

    if (!selectedDeliveryRouteId) {
      showFeedback("danger", "Pilih rute delivery terlebih dahulu.");
      return;
    }

    if (!deliveryProgress.isComplete) {
      showFeedback(
        "danger",
        `Scan semua barang pada rute ini terlebih dahulu. Sisa: ${deliveryProgress.missingCodes.join(", ")}.`,
      );
      return;
    }

    if (!proofFile && !selectedRoute?.deliveryProof?.photo_url) {
      showFeedback("danger", "Foto bukti penerima wajib diunggah sebelum konfirmasi delivery.");
      return;
    }

    try {
      const uploadedProofUrl = await uploadProofIfNeeded();

      deliveryMutation.mutate(
        {
          assignmentId,
          payload: {
            route_id: selectedDeliveryRouteId,
            item_codes: deliveryProgress.requiredCodes,
            condition_status: conditionStatus,
            photo_url: uploadedProofUrl || selectedRoute?.deliveryProof?.photo_url || null,
            notes: deliveryNotes || "Barang berhasil dikirim ke tujuan.",
          },
        },
        {
          onSuccess: () => {
            showFeedback("success", "Delivery berhasil dikonfirmasi.");
            setDeliveryNotes("");
            setProofFile(null);
            if (proofPreviewUrl) URL.revokeObjectURL(proofPreviewUrl);
            setProofPreviewUrl("");
            refetch();
          },
          onError: (mutationError) => {
            showFeedback("danger", getApiErrorMessage(mutationError, "Gagal konfirmasi delivery."));
          },
        },
      );
    } catch (uploadError) {
      showFeedback(
        "danger",
        getApiErrorMessage(uploadError, "Gagal mengupload foto bukti delivery."),
      );
    }
  }

  function handleReportIssue(event) {
    event.preventDefault();

    if (!issueForm.notes.trim()) {
      showFeedback("danger", "Catatan masalah wajib diisi.");
      return;
    }

    const payload = {
      issue_type: issueForm.issue_type,
      notes: issueForm.notes,
    };

    if (issueForm.item_code) payload.item_code = issueForm.item_code;
    if (issueForm.route_id) payload.route_id = issueForm.route_id;

    issueMutation.mutate(
      { assignmentId, payload },
      {
        onSuccess: () => {
          showFeedback("success", "Masalah berhasil dilaporkan.");
          setShowIssueModal(false);
          setIssueForm({ issue_type: "DAMAGED", item_code: "", route_id: "", notes: "" });
          refetch();
        },
        onError: (mutationError) => {
          showFeedback("danger", getApiErrorMessage(mutationError, "Gagal melaporkan masalah."));
        },
      },
    );
  }

  const routeLabel = selectedRoute
    ? `Rute ${selectedRoute.route_order || "-"} • ${selectedRoute.location?.name || "Tujuan"}`
    : "";

  return (
    <DriverMobileLayout hideBottomNav>
      <div className="px-3 px-lg-4 py-3 py-lg-4 mx-auto" style={{ maxWidth: 1440 }}>
        <header className="d-flex align-items-start justify-content-between gap-3 mb-4">
          <button
            type="button"
            className="btn btn-light border rounded-4 d-flex align-items-center justify-content-center flex-shrink-0"
            onClick={() => navigate(-1)}
            style={{ width: 48, height: 48 }}
          >
            <ArrowLeft size={22} />
          </button>

          <div className="flex-grow-1">
            <p className="text-uppercase small fw-semibold text-primary mb-1">Detail Tugas</p>
            <h1 className="h3 fw-bold mb-1">{shipment?.shipment_code || "Memuat detail tugas"}</h1>
            <p className="text-secondary mb-0">
              {shipment?.title || "Detail pickup dan delivery driver"}
            </p>
          </div>
        </header>

        {isLoading ? (
          <div className="bg-white border rounded-4 p-5 shadow-sm d-flex justify-content-center">
            <Loader2 size={32} className="text-primary animate-spin" />
          </div>
        ) : isError ? (
          <div className="alert alert-danger rounded-4 text-center">
            {getApiErrorMessage(error, "Gagal mengambil detail tugas.")}
            <button
              type="button"
              className="btn btn-outline-danger btn-sm mt-2 d-block mx-auto"
              onClick={() => refetch()}
            >
              Coba Lagi
            </button>
          </div>
        ) : (
          <>
            {feedback.message && (
              <Alert
                variant={feedback.type}
                className="rounded-4"
                dismissible
                onClose={() => setFeedback({ type: "", message: "" })}
              >
                {feedback.message}
              </Alert>
            )}

            <div className="row g-3 g-xl-4">
              <div className="col-12 col-xl-8 d-flex flex-column gap-3">
                <SectionCard
                  title="Informasi Pengiriman"
                  action={<StatusBadge variant={taskMeta.variant}>{taskMeta.label}</StatusBadge>}
                >
                  <div className="row g-3">
                    <div className="col-12">
                      <div className="border rounded-4 p-3 bg-light">
                        <div className="small text-secondary mb-1">Deskripsi</div>
                        <div className="fw-semibold">
                          {shipment?.description || "Tidak ada deskripsi tambahan."}
                        </div>
                      </div>
                    </div>

                    <div className="col-12 col-md-6 col-xl-4">
                      <InfoItem
                        icon={<UserRound size={16} />}
                        label="Pengirim"
                        value={shipment?.creator?.fullname}
                      />
                    </div>
                    <div className="col-12 col-md-6 col-xl-4">
                      <InfoItem
                        icon={<Box size={16} />}
                        label="Jumlah Barang"
                        value={`${pickupProgress.requiredCodes.length} item`}
                      />
                    </div>
                    <div className="col-12 col-md-6 col-xl-4">
                      <InfoItem
                        icon={<MapPin size={16} />}
                        label="Jumlah Rute"
                        value={`${routes.length} tujuan`}
                      />
                    </div>
                    <div className="col-12 col-md-6 col-xl-4">
                      <InfoItem
                        icon={<Clock3 size={16} />}
                        label="Ditugaskan"
                        value={formatDateTime(taskDetail.assigned_at)}
                      />
                    </div>
                    <div className="col-12 col-md-6 col-xl-4">
                      <InfoItem
                        icon={<PackageCheck size={16} />}
                        label="Pickup"
                        value={formatDateTime(taskDetail.pickup_at)}
                      />
                    </div>
                    <div className="col-12 col-md-6 col-xl-4">
                      <InfoItem
                        icon={<CheckCircle2 size={16} />}
                        label="Selesai"
                        value={formatDateTime(taskDetail.completed_at)}
                      />
                    </div>
                  </div>
                </SectionCard>

                <SectionCard
                  title="1. Pickup Barang"
                  action={
                    <StatusBadge variant={pickupProgress.isComplete ? "success" : "warning"}>
                      {pickupProgress.isComplete ? "Siap konfirmasi" : "Perlu scan"}
                    </StatusBadge>
                  }
                >
                  <div className="d-grid gap-3">
                    <ProgressBar
                      current={pickupProgress.completedCodes.length}
                      total={pickupProgress.requiredCodes.length}
                      variant="warning"
                    />

                    <ItemChecklist
                      items={pickupProgress.items}
                      completedCodes={pickupProgress.completedCodes}
                      mode="PICKUP"
                    />

                    <div className="d-flex flex-column flex-md-row gap-2">
                      <button
                        type="button"
                        className="btn btn-outline-warning rounded-3 fw-semibold flex-fill"
                        onClick={() => handleOpenScanModal("PICKUP")}
                        disabled={isActionLoading || !capabilities.canPickup}
                      >
                        <ScanLine size={18} className="me-2" />
                        Scan Pickup
                      </button>

                      <button
                        type="button"
                        className="btn btn-warning text-white rounded-3 fw-semibold flex-fill"
                        disabled={
                          isActionLoading || !capabilities.canPickup || !pickupProgress.isComplete
                        }
                        onClick={handleConfirmPickup}
                      >
                        {pickupMutation.isPending ? (
                          <Spinner size="sm" className="me-2" />
                        ) : (
                          <PackageCheck size={18} className="me-2" />
                        )}
                        Konfirmasi Pickup
                      </button>
                    </div>

                    {!capabilities.canPickup && (
                      <div className="small text-secondary">
                        Pickup tidak aktif. Biasanya karena barang sudah dipickup, tugas selesai,
                        atau tugas dibatalkan.
                      </div>
                    )}
                  </div>
                </SectionCard>

                <SectionCard
                  title="2. Delivery ke Lokasi"
                  action={
                    <StatusBadge variant={deliveryProgress.isComplete ? "success" : "primary"}>
                      {deliveryProgress.isComplete ? "Siap konfirmasi" : "Dalam proses"}
                    </StatusBadge>
                  }
                >
                  <div className="d-grid gap-3">
                    <Form.Group>
                      <Form.Label className="small fw-semibold text-secondary">
                        Pilih Rute Delivery
                      </Form.Label>
                      <Form.Select
                        className="rounded-3"
                        value={selectedDeliveryRouteId}
                        onChange={(event) => setSelectedDeliveryRouteId(event.target.value)}
                        disabled={!capabilities.canDelivery}
                      >
                        <option value="">Pilih rute</option>
                        {routes.map((route) => (
                          <option key={route.id} value={route.id}>
                            Rute {route.route_order || "-"} — {route.location?.name || "-"} —{" "}
                            {getRouteStatusLabel(route.status)}
                          </option>
                        ))}
                      </Form.Select>
                    </Form.Group>

                    {selectedRoute && (
                      <div className="border rounded-4 p-3 bg-light">
                        <div className="small text-secondary">Tujuan aktif</div>
                        <div className="fw-bold">{formatLocation(selectedRoute.location)}</div>
                        <div className="small text-secondary">
                          {formatAddress(selectedRoute.location)}
                        </div>
                      </div>
                    )}

                    <ProgressBar
                      current={deliveryProgress.completedCodes.length}
                      total={deliveryProgress.requiredCodes.length}
                      variant="primary"
                    />

                    <ItemChecklist
                      items={deliveryProgress.items}
                      completedCodes={deliveryProgress.completedCodes}
                      mode="DELIVERY"
                      routeId={selectedDeliveryRouteId}
                    />

                    <div className="row g-3">
                      <div className="col-12 col-md-5">
                        <Form.Group>
                          <Form.Label className="small fw-semibold text-secondary">
                            Kondisi Barang
                          </Form.Label>
                          <Form.Select
                            className="rounded-3"
                            value={conditionStatus}
                            onChange={(event) => setConditionStatus(event.target.value)}
                            disabled={!capabilities.canDelivery}
                          >
                            {CONDITION_OPTIONS.map((option) => (
                              <option key={option.value} value={option.value}>
                                {option.label}
                              </option>
                            ))}
                          </Form.Select>
                        </Form.Group>
                      </div>

                      <div className="col-12 col-md-7">
                        <Form.Group>
                          <Form.Label className="small fw-semibold text-secondary">
                            Foto Bukti Penerima
                          </Form.Label>
                          <Form.Control
                            type="file"
                            accept="image/*"
                            capture="environment"
                            className="rounded-3"
                            onChange={handleProofFileChange}
                            disabled={!capabilities.canDelivery}
                          />
                        </Form.Group>
                      </div>

                      {(proofPreviewUrl || selectedRoute?.deliveryProof?.photo_url) && (
                        <div className="col-12">
                          <div className="border rounded-4 p-2 bg-light d-inline-flex align-items-center gap-3">
                            <img
                              src={proofPreviewUrl || selectedRoute?.deliveryProof?.photo_url}
                              alt="Preview bukti penerima"
                              className="rounded-3 border"
                              style={{ width: 92, height: 92, objectFit: "cover" }}
                            />
                            <div>
                              <div className="fw-semibold small">Bukti penerima siap</div>
                              <div className="small text-secondary">
                                Foto ini dikirim saat konfirmasi delivery.
                              </div>
                            </div>
                          </div>
                        </div>
                      )}

                      <div className="col-12">
                        <Form.Group>
                          <Form.Label className="small fw-semibold text-secondary">
                            Catatan Delivery
                          </Form.Label>
                          <Form.Control
                            as="textarea"
                            rows={3}
                            className="rounded-3"
                            value={deliveryNotes}
                            onChange={(event) => setDeliveryNotes(event.target.value)}
                            placeholder="Contoh: diterima security pos depan."
                            disabled={!capabilities.canDelivery}
                          />
                        </Form.Group>
                      </div>
                    </div>

                    <div className="d-flex flex-column flex-md-row gap-2">
                      <button
                        type="button"
                        className="btn btn-outline-primary rounded-3 fw-semibold flex-fill"
                        onClick={() => handleOpenScanModal("DELIVERY")}
                        disabled={
                          isActionLoading || !capabilities.canDelivery || !selectedDeliveryRouteId
                        }
                      >
                        <ScanLine size={18} className="me-2" />
                        Scan Delivery
                      </button>

                      <button
                        type="button"
                        className="btn btn-success rounded-3 fw-semibold flex-fill"
                        disabled={
                          isActionLoading ||
                          !capabilities.canDelivery ||
                          !deliveryProgress.isComplete
                        }
                        onClick={handleConfirmDelivery}
                      >
                        {deliveryMutation.isPending || uploadProofMutation.isPending ? (
                          <Spinner size="sm" className="me-2" />
                        ) : (
                          <Truck size={18} className="me-2" />
                        )}
                        Konfirmasi Delivery
                      </button>
                    </div>

                    {!capabilities.canDelivery && (
                      <div className="small text-secondary">
                        Delivery akan aktif setelah semua barang berhasil dikonfirmasi pickup.
                      </div>
                    )}
                  </div>
                </SectionCard>

                <SectionCard title="Rute & Penerima">
                  <RouteTimeline routes={routes} activeRouteId={selectedDeliveryRouteId} />
                </SectionCard>

                <SectionCard title="Aktivitas Pengiriman">
                  {logs.length > 0 ? (
                    <div className="d-grid gap-3">
                      {logs.map((log) => (
                        <div key={log.id} className="d-flex gap-3">
                          <div
                            className="rounded-circle bg-primary-subtle text-primary d-flex align-items-center justify-content-center flex-shrink-0"
                            style={{ width: 36, height: 36 }}
                          >
                            <Clock3 size={17} />
                          </div>
                          <div>
                            <div className="fw-bold small">{log.action}</div>
                            <div className="small text-secondary">{log.description}</div>
                            <div className="small text-secondary mt-1">
                              {formatDateTime(log.createdAt)} • {log.actor?.fullname || "Sistem"}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="small text-secondary">Belum ada aktivitas.</div>
                  )}
                </SectionCard>
              </div>

              <aside className="col-12 col-xl-4 d-flex flex-column gap-3">
                <SectionCard title="Status Tugas">
                  <div className="d-grid gap-3">
                    <div className="d-flex justify-content-between">
                      <span className="text-secondary">Assignment</span>
                      <StatusBadge variant={getStatusVariant(taskDetail.status)}>
                        {getAssignmentStatusLabel(taskDetail.status)}
                      </StatusBadge>
                    </div>
                    <div className="d-flex justify-content-between">
                      <span className="text-secondary">Shipment</span>
                      <StatusBadge variant={getStatusVariant(shipment?.status)}>
                        {getShipmentStatusLabel(shipment?.status)}
                      </StatusBadge>
                    </div>
                    <div className="d-flex justify-content-between">
                      <span className="text-secondary">Pickup</span>
                      <span className="fw-bold">
                        {pickupProgress.completedCodes.length}/{pickupProgress.requiredCodes.length}
                      </span>
                    </div>
                    <div className="d-flex justify-content-between">
                      <span className="text-secondary">Delivery rute aktif</span>
                      <span className="fw-bold">
                        {deliveryProgress.completedCodes.length}/
                        {deliveryProgress.requiredCodes.length}
                      </span>
                    </div>
                  </div>
                </SectionCard>

                <SectionCard title="Aksi Tambahan">
                  <div className="d-grid gap-2">
                    <button
                      type="button"
                      className="btn btn-outline-danger rounded-3 py-2 fw-semibold"
                      disabled={isActionLoading || !capabilities.canReportIssue}
                      onClick={() => setShowIssueModal(true)}
                    >
                      <AlertTriangle size={18} className="me-2" />
                      Laporkan Masalah
                    </button>

                    <button
                      type="button"
                      className="btn btn-light border rounded-3 py-2 fw-semibold"
                      onClick={() => refetch()}
                    >
                      Refresh Detail
                    </button>
                  </div>
                </SectionCard>

                <SectionCard title="Petunjuk Scan">
                  <div className="d-grid gap-3 small text-secondary">
                    <div className="d-flex gap-2">
                      <ScanLine size={18} className="text-primary flex-shrink-0" />
                      <span>
                        Scan pickup dipakai untuk mengecek semua barang sebelum berangkat.
                      </span>
                    </div>
                    <div className="d-flex gap-2">
                      <MapPin size={18} className="text-primary flex-shrink-0" />
                      <span>
                        Scan delivery harus sesuai dengan rute/lokasi yang sedang dipilih.
                      </span>
                    </div>
                    <div className="d-flex gap-2">
                      <Camera size={18} className="text-primary flex-shrink-0" />
                      <span>Foto bukti penerima wajib diunggah sebelum konfirmasi delivery.</span>
                    </div>
                    <div className="d-flex gap-2">
                      <ImagePlus size={18} className="text-primary flex-shrink-0" />
                      <span>
                        Setelah rute selesai, lanjutkan rute berikutnya sampai semua rute delivered.
                      </span>
                    </div>
                  </div>
                </SectionCard>
              </aside>
            </div>

            <ScanModal
              show={showScanModal}
              onHide={handleCloseScanModal}
              scanMode={scanMode}
              manualCode={manualCode}
              setManualCode={setManualCode}
              isSubmitting={scanMutation.isPending}
              scanResult={scanResult}
              onRetry={handleRetryScan}
              onScanDetected={handleScanSuccess}
              onManualSubmit={handleManualScanSubmit}
              routeLabel={scanMode === "DELIVERY" ? routeLabel : ""}
            />

            <IssueModal
              show={showIssueModal}
              onHide={() => setShowIssueModal(false)}
              issueForm={issueForm}
              setIssueForm={setIssueForm}
              items={allItems}
              routes={routes}
              isSubmitting={issueMutation.isPending}
              onSubmit={handleReportIssue}
            />
          </>
        )}
      </div>
    </DriverMobileLayout>
  );
}
