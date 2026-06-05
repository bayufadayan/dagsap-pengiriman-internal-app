import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Alert, Form, Modal, Spinner } from "react-bootstrap";
import { useNavigate, useParams } from "react-router-dom";
import {
  AlertTriangle,
  ArrowLeft,
  Box,
  CheckCircle2,
  Clock3,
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
} from "@/hooks/queries/useDriverQueries";
import useDriverScanStore from "@/stores/driverScanStore";
import {
  extractItemCodeFromQr,
  formatAddress,
  formatDateTime,
  formatLocation,
  getApiErrorMessage,
  getItemCodes,
  getNextPendingRoute,
  getTaskCapabilities,
} from "@/lib/utils/driverMapper";
const SCAN_MODES = [
  { label: "Validasi", value: "VALIDATE" },
  { label: "Pickup", value: "PICKUP" },
  { label: "Delivery", value: "DELIVERY" },
];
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
function getBadgeVariant(status) {
  const normalizedStatus = String(status || "").toUpperCase();
  if (["COMPLETED", "SELESAI", "RECEIVED", "DELIVERED"].includes(normalizedStatus)) {
    return "success";
  }
  if (["FAILED", "CANCELLED", "DAMAGED", "MISSING", "BERMASALAH"].includes(normalizedStatus)) {
    return "danger";
  }
  if (["IN_TRANSIT", "PARTIAL_DELIVERED", "DIANTAR"].includes(normalizedStatus)) {
    return "primary";
  }
  return "warning";
}
function StatusBadge({ children, variant }) {
  const safeVariant = variant || getBadgeVariant(children);
  return (
    <span className={`badge rounded-pill bg-${safeVariant}-subtle text-${safeVariant}`}>
      {" "}
      {children || "-"}{" "}
    </span>
  );
}
function SectionCard({ title, children, action }) {
  return (
    <section className="bg-white border rounded-4 p-3 p-lg-4 shadow-sm">
      {" "}
      <div className="d-flex justify-content-between align-items-center gap-3 mb-3">
        {" "}
        <h2 className="h5 fw-bold mb-0">{title}</h2> {action}{" "}
      </div>{" "}
      {children}{" "}
    </section>
  );
}
function InfoItem({ icon, label, value }) {
  return (
    <div className="border rounded-4 p-3 h-100">
      {" "}
      <div className="d-flex align-items-center gap-2 text-secondary small mb-1">
        {" "}
        {icon} <span>{label}</span>{" "}
      </div>{" "}
      <div className="fw-bold">{value || "-"}</div>{" "}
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
  setScanMode,
  manualCode,
  setManualCode,
  isSubmitting,
  scanResult,
  onRetry,
  onScanDetected,
  onManualSubmit,
}) {
  const isIdle = scanResult.status === SCAN_MODAL_STATUS.IDLE;
  const isProcessing = scanResult.status === SCAN_MODAL_STATUS.PROCESSING || isSubmitting;
  const canScan = isIdle && !isProcessing;
  const isScannerActive = show && canScan;

  return (
    <Modal show={show} onHide={onHide} centered size="lg">
      <Modal.Header closeButton>
        <Modal.Title className="h5 mb-0">Scan QR Barang</Modal.Title>
      </Modal.Header>

      <Modal.Body>
        {canScan && (
          <div className="row g-3">
            <div className="col-12 col-lg-8">
              <QrScannerPanel isActive={isScannerActive} onDetected={onScanDetected} height={360} />
            </div>

            <div className="col-12 col-lg-4">
              <Form.Group className="mb-3">
                <Form.Label className="small fw-semibold text-secondary">Mode Scan</Form.Label>
                <Form.Select
                  className="rounded-3"
                  value={scanMode}
                  disabled={isSubmitting}
                  onChange={(event) => setScanMode(event.target.value)}
                >
                  {SCAN_MODES.map((mode) => (
                    <option key={mode.value} value={mode.value}>
                      {mode.label}
                    </option>
                  ))}
                </Form.Select>
              </Form.Group>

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
      {" "}
      <Modal.Header closeButton>
        {" "}
        <Modal.Title className="h5 mb-0">Laporkan Masalah</Modal.Title>{" "}
      </Modal.Header>{" "}
      <Form onSubmit={onSubmit}>
        {" "}
        <Modal.Body>
          {" "}
          <div className="row g-3">
            {" "}
            <div className="col-12">
              {" "}
              <Form.Label className="small fw-semibold text-secondary">
                Jenis Masalah
              </Form.Label>{" "}
              <Form.Select
                className="rounded-3"
                value={issueForm.issue_type}
                onChange={(event) =>
                  setIssueForm((current) => ({ ...current, issue_type: event.target.value }))
                }
              >
                {" "}
                {ISSUE_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {" "}
                    {option.label}{" "}
                  </option>
                ))}{" "}
              </Form.Select>{" "}
            </div>{" "}
            <div className="col-12">
              {" "}
              <Form.Label className="small fw-semibold text-secondary">
                Barang Terkait
              </Form.Label>{" "}
              <Form.Select
                className="rounded-3"
                value={issueForm.item_code}
                onChange={(event) =>
                  setIssueForm((current) => ({ ...current, item_code: event.target.value }))
                }
              >
                {" "}
                <option value="">Tidak spesifik</option>{" "}
                {items.map((item) => (
                  <option key={item.item_code} value={item.item_code}>
                    {" "}
                    {item.item_code} — {item.item_name}{" "}
                  </option>
                ))}{" "}
              </Form.Select>{" "}
            </div>{" "}
            <div className="col-12">
              {" "}
              <Form.Label className="small fw-semibold text-secondary">
                Rute Terkait
              </Form.Label>{" "}
              <Form.Select
                className="rounded-3"
                value={issueForm.route_id}
                onChange={(event) =>
                  setIssueForm((current) => ({ ...current, route_id: event.target.value }))
                }
              >
                {" "}
                <option value="">Tidak spesifik</option>{" "}
                {routes.map((route) => (
                  <option key={route.id} value={route.id}>
                    {" "}
                    Rute {route.route_order || route.order} — {route.location?.name || "-"}{" "}
                  </option>
                ))}{" "}
              </Form.Select>{" "}
            </div>{" "}
            <div className="col-12">
              {" "}
              <Form.Label className="small fw-semibold text-secondary">URL Foto</Form.Label>{" "}
              <Form.Control
                className="rounded-3"
                value={issueForm.photo_url}
                onChange={(event) =>
                  setIssueForm((current) => ({ ...current, photo_url: event.target.value }))
                }
                placeholder="/uploads/foto-masalah.jpg"
              />{" "}
            </div>{" "}
            <div className="col-12">
              {" "}
              <Form.Label className="small fw-semibold text-secondary">
                Catatan Masalah
              </Form.Label>{" "}
              <Form.Control
                as="textarea"
                rows={4}
                className="rounded-3"
                value={issueForm.notes}
                onChange={(event) =>
                  setIssueForm((current) => ({ ...current, notes: event.target.value }))
                }
                placeholder="Jelaskan masalah yang terjadi."
              />{" "}
            </div>{" "}
          </div>{" "}
        </Modal.Body>{" "}
        <Modal.Footer>
          {" "}
          <button type="button" className="btn btn-light border rounded-3" onClick={onHide}>
            {" "}
            Batal{" "}
          </button>{" "}
          <button
            type="submit"
            className="btn btn-danger rounded-3 fw-semibold"
            disabled={isSubmitting}
          >
            {" "}
            {isSubmitting ? (
              <>
                {" "}
                <Spinner size="sm" className="me-2" /> Mengirim...{" "}
              </>
            ) : (
              "Laporkan"
            )}{" "}
          </button>{" "}
        </Modal.Footer>{" "}
      </Form>{" "}
    </Modal>
  );
}
export default function TaskDetailDriverPage() {
  const navigate = useNavigate();
  const params = useParams();
  const assignmentId = params.assignmentId || params.id;
  const scanRequestLockRef = useRef(false);
  const [showScanModal, setShowScanModal] = useState(false);
  const [showIssueModal, setShowIssueModal] = useState(false);
  const [scanMode, setScanMode] = useState("VALIDATE");
  const [manualCode, setManualCode] = useState("");
  const [scanResult, setScanResult] = useState(INITIAL_SCAN_RESULT);
  const [selectedRouteId, setSelectedRouteId] = useState("");
  const [conditionStatus, setConditionStatus] = useState("GOOD");
  const [deliveryNotes, setDeliveryNotes] = useState("");
  const [feedback, setFeedback] = useState({ type: "", message: "" });
  const [issueForm, setIssueForm] = useState({
    issue_type: "DAMAGED",
    item_code: "",
    route_id: "",
    photo_url: "",
    notes: "",
  });
  const selectedItemCodes = useDriverScanStore((state) => state.selectedItemCodes);
  const setAssignmentId = useDriverScanStore((state) => state.setAssignmentId);
  const setSelectedItemCodes = useDriverScanStore((state) => state.setSelectedItemCodes);
  const addItemCode = useDriverScanStore((state) => state.addItemCode);
  const toggleItemCode = useDriverScanStore((state) => state.toggleItemCode);
  const clearSelectedItemCodes = useDriverScanStore((state) => state.clearSelectedItemCodes);
  const setLastScanResult = useDriverScanStore((state) => state.setLastScanResult);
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
  const shipment = taskDetail?.shipment;
  const currentRoute = taskDetail?.current_route;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const items = taskDetail?.items || [];
  const routes = taskDetail?.routes || [];
  const logs = taskDetail?.logs || [];
  const pendingRoute = currentRoute || getNextPendingRoute(routes);
  const allItemCodes = useMemo(() => getItemCodes(items), [items]);
  const capabilities = useMemo(() => getTaskCapabilities(taskDetail), [taskDetail]);
  const isActionLoading =
    scanMutation.isPending ||
    pickupMutation.isPending ||
    deliveryMutation.isPending ||
    issueMutation.isPending;
  useEffect(() => {
    if (!assignmentId) return;
    setAssignmentId(assignmentId);
  }, [assignmentId, setAssignmentId]);
  useEffect(() => {
    if (!pendingRoute?.id) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSelectedRouteId(pendingRoute.id);
  }, [pendingRoute?.id]);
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
  function handleOpenScanModal(nextScanMode = "VALIDATE") {
    resetScanModalState();
    setScanMode(nextScanMode);
    setShowScanModal(true);
  }
  const handleScanSuccess = useCallback(
    (rawValue) => {
      if (scanRequestLockRef.current || scanMutation.isPending) return;

      const itemCode = extractItemCodeFromQr(rawValue);

      if (!itemCode) {
        scanRequestLockRef.current = true;
        setScanResult({
          status: SCAN_MODAL_STATUS.ERROR,
          title: "Scan gagal",
          message: "Kode QR tidak valid. Pastikan QR berasal dari barang pengiriman yang benar.",
          itemCode: "",
          itemName: "",
        });
        showFeedback("danger", "Kode QR tidak valid.");
        return;
      }

      scanRequestLockRef.current = true;
      setScanResult({
        status: SCAN_MODAL_STATUS.PROCESSING,
        title: "Memvalidasi scan...",
        message: `Kode ${itemCode} sedang dikirim ke server.`,
        itemCode,
        itemName: "",
      });

      scanMutation.mutate(
        {
          assignmentId,
          payload: {
            item_code: itemCode,
            scan_type: scanMode,
            notes: `Scan ${scanMode} dari halaman detail tugas driver.`,
          },
        },
        {
          onSuccess: (response) => {
            const scannedItem = response.data?.item;
            const scannedCode = scannedItem?.item_code || itemCode;
            const scannedItemName = scannedItem?.item_name || "";

            addItemCode(scannedCode);
            setLastScanResult(response.data);
            setManualCode("");
            setScanResult({
              status: SCAN_MODAL_STATUS.SUCCESS,
              title: "Scan berhasil",
              message: `Barang ${scannedCode} berhasil divalidasi dan masuk ke ringkasan scan.`,
              itemCode: scannedCode,
              itemName: scannedItemName,
            });
            showFeedback("success", `Barang ${scannedCode} berhasil discan.`);
            refetch();
          },
          onError: (mutationError) => {
            const message = getApiErrorMessage(mutationError, "Gagal scan barang.");

            setScanResult({
              status: SCAN_MODAL_STATUS.ERROR,
              title: "Scan gagal",
              message,
              itemCode,
              itemName: "",
            });
            showFeedback("danger", message);
          },
        },
      );
    },
    [addItemCode, assignmentId, refetch, scanMode, scanMutation, setLastScanResult, showFeedback],
  );
  function handleManualScanSubmit(event) {
    event.preventDefault();

    if (!manualCode.trim()) {
      showFeedback("danger", "Kode barang wajib diisi.");
      return;
    }

    handleScanSuccess(manualCode);
  }
  function handleOpenPickupScan() {
    handleOpenScanModal("PICKUP");
  }
  function handleOpenDeliveryScan() {
    handleOpenScanModal("DELIVERY");
  }
  function handleConfirmPickup() {
    if (!capabilities.canPickup) {
      showFeedback("danger", "Tugas ini belum bisa dikonfirmasi pickup.");
      return;
    }
    if (selectedItemCodes.length === 0) {
      showFeedback("danger", "Pilih atau scan minimal satu barang sebelum konfirmasi pickup.");
      return;
    }
    pickupMutation.mutate(
      {
        assignmentId,
        payload: { item_codes: selectedItemCodes, notes: "Barang sudah dipickup oleh driver." },
      },
      {
        onSuccess: () => {
          showFeedback("success", "Pickup berhasil dikonfirmasi.");
          clearSelectedItemCodes();
          refetch();
        },
        onError: (mutationError) => {
          showFeedback("danger", getApiErrorMessage(mutationError, "Gagal konfirmasi pickup."));
        },
      },
    );
  }
  function handleConfirmDelivery() {
    if (!capabilities.canDelivery) {
      showFeedback("danger", "Tugas ini belum bisa dikonfirmasi delivery.");
      return;
    }
    if (!selectedRouteId) {
      showFeedback("danger", "Pilih rute delivery terlebih dahulu.");
      return;
    }
    if (selectedItemCodes.length === 0) {
      showFeedback("danger", "Pilih atau scan minimal satu barang sebelum konfirmasi delivery.");
      return;
    }
    deliveryMutation.mutate(
      {
        assignmentId,
        payload: {
          route_id: selectedRouteId,
          item_codes: selectedItemCodes,
          condition_status: conditionStatus,
          notes: deliveryNotes || "Barang berhasil dikirim ke tujuan.",
        },
      },
      {
        onSuccess: () => {
          showFeedback("success", "Delivery berhasil dikonfirmasi.");
          setDeliveryNotes("");
          clearSelectedItemCodes();
          refetch();
        },
        onError: (mutationError) => {
          showFeedback("danger", getApiErrorMessage(mutationError, "Gagal konfirmasi delivery."));
        },
      },
    );
  }
  function handleReportIssue(event) {
    event.preventDefault();
    if (!issueForm.notes.trim()) {
      showFeedback("danger", "Catatan masalah wajib diisi.");
      return;
    }
    const payload = { issue_type: issueForm.issue_type, notes: issueForm.notes };
    if (issueForm.item_code) payload.item_code = issueForm.item_code;
    if (issueForm.route_id) payload.route_id = issueForm.route_id;
    if (issueForm.photo_url) payload.photo_url = issueForm.photo_url;
    issueMutation.mutate(
      { assignmentId, payload },
      {
        onSuccess: () => {
          showFeedback("success", "Masalah berhasil dilaporkan.");
          setShowIssueModal(false);
          setIssueForm({
            issue_type: "DAMAGED",
            item_code: "",
            route_id: "",
            photo_url: "",
            notes: "",
          });
          refetch();
        },
        onError: (mutationError) => {
          showFeedback("danger", getApiErrorMessage(mutationError, "Gagal melaporkan masalah."));
        },
      },
    );
  }
  function handleSelectAllItems() {
    setSelectedItemCodes(allItemCodes);
  }
  function handleClearItems() {
    clearSelectedItemCodes();
  }
  return (
    <DriverMobileLayout hideBottomNav>
      {" "}
      <div className="px-3 px-lg-4 py-3 py-lg-4 mx-auto" style={{ maxWidth: 1440 }}>
        {" "}
        <header className="d-flex align-items-start justify-content-between gap-3 mb-4">
          {" "}
          <button
            type="button"
            className="btn btn-light border rounded-4 d-flex align-items-center justify-content-center flex-shrink-0"
            onClick={() => navigate(-1)}
            style={{ width: 48, height: 48 }}
          >
            {" "}
            <ArrowLeft size={22} />{" "}
          </button>{" "}
          <div className="flex-grow-1">
            {" "}
            <p className="text-uppercase small fw-semibold text-primary mb-1">Detail Tugas</p>{" "}
            <h1 className="h3 fw-bold mb-1">
              {" "}
              {shipment?.shipment_code || "Memuat detail tugas"}{" "}
            </h1>{" "}
            <p className="text-secondary mb-0">
              {" "}
              {shipment?.title || "Detail pickup dan delivery driver"}{" "}
            </p>{" "}
          </div>{" "}
        </header>{" "}
        {isLoading ? (
          <div className="bg-white border rounded-4 p-5 shadow-sm d-flex justify-content-center">
            {" "}
            <Loader2 size={32} className="text-primary animate-spin" />{" "}
          </div>
        ) : isError ? (
          <div className="alert alert-danger rounded-4 text-center">
            {" "}
            {getApiErrorMessage(error, "Gagal mengambil detail tugas.")}{" "}
            <button
              type="button"
              className="btn btn-outline-danger btn-sm mt-2 d-block mx-auto"
              onClick={() => refetch()}
            >
              {" "}
              Coba Lagi{" "}
            </button>{" "}
          </div>
        ) : (
          <>
            {" "}
            {feedback.message && (
              <Alert
                variant={feedback.type}
                className="rounded-4"
                dismissible
                onClose={() => setFeedback({ type: "", message: "" })}
              >
                {" "}
                {feedback.message}{" "}
              </Alert>
            )}{" "}
            <div className="row g-3 g-xl-4">
              {" "}
              <div className="col-12 col-xl-8 d-flex flex-column gap-3">
                {" "}
                <SectionCard
                  title="Informasi Pengiriman"
                  action={
                    <StatusBadge variant={taskDetail.variant}>
                      {" "}
                      {taskDetail.task_status}{" "}
                    </StatusBadge>
                  }
                >
                  {" "}
                  <div className="row g-3">
                    {" "}
                    <div className="col-12">
                      {" "}
                      <div className="border rounded-4 p-3 bg-light">
                        {" "}
                        <div className="small text-secondary mb-1">Deskripsi</div>{" "}
                        <div className="fw-semibold">
                          {" "}
                          {shipment?.description || "Tidak ada deskripsi tambahan."}{" "}
                        </div>{" "}
                      </div>{" "}
                    </div>{" "}
                    <div className="col-12 col-md-6 col-xl-4">
                      {" "}
                      <InfoItem
                        icon={<UserRound size={16} />}
                        label="Pengirim"
                        value={shipment?.creator?.fullname}
                      />{" "}
                    </div>{" "}
                    <div className="col-12 col-md-6 col-xl-4">
                      {" "}
                      <InfoItem
                        icon={<Box size={16} />}
                        label="Jumlah Barang"
                        value={`${taskDetail.summary?.item_count || 0} item`}
                      />{" "}
                    </div>{" "}
                    <div className="col-12 col-md-6 col-xl-4">
                      {" "}
                      <InfoItem
                        icon={<MapPin size={16} />}
                        label="Jumlah Rute"
                        value={`${taskDetail.summary?.route_count || 0} tujuan`}
                      />{" "}
                    </div>{" "}
                    <div className="col-12 col-md-6 col-xl-4">
                      {" "}
                      <InfoItem
                        icon={<Clock3 size={16} />}
                        label="Ditugaskan"
                        value={formatDateTime(taskDetail.assigned_at)}
                      />{" "}
                    </div>{" "}
                    <div className="col-12 col-md-6 col-xl-4">
                      {" "}
                      <InfoItem
                        icon={<PackageCheck size={16} />}
                        label="Pickup"
                        value={formatDateTime(taskDetail.pickup_at)}
                      />{" "}
                    </div>{" "}
                    <div className="col-12 col-md-6 col-xl-4">
                      {" "}
                      <InfoItem
                        icon={<CheckCircle2 size={16} />}
                        label="Selesai"
                        value={formatDateTime(taskDetail.completed_at)}
                      />{" "}
                    </div>{" "}
                  </div>{" "}
                </SectionCard>{" "}
                <SectionCard
                  title="Daftar Barang"
                  action={
                    <div className="d-flex gap-2">
                      {" "}
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-primary rounded-3"
                        onClick={handleSelectAllItems}
                        disabled={items.length === 0}
                      >
                        {" "}
                        Pilih Semua{" "}
                      </button>{" "}
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-secondary rounded-3"
                        onClick={handleClearItems}
                        disabled={selectedItemCodes.length === 0}
                      >
                        {" "}
                        Kosongkan{" "}
                      </button>{" "}
                    </div>
                  }
                >
                  {" "}
                  {items.length > 0 ? (
                    <div className="d-grid gap-2">
                      {" "}
                      {items.map((item) => {
                        const isChecked = selectedItemCodes.includes(item.item_code);
                        return (
                          <label
                            key={item.id || item.item_code}
                            className={`border rounded-4 p-3 d-flex gap-3 align-items-start ${isChecked ? "border-primary bg-primary-subtle" : "bg-white"}`}
                            style={{ cursor: "pointer" }}
                          >
                            {" "}
                            <input
                              type="checkbox"
                              className="form-check-input mt-1"
                              checked={isChecked}
                              onChange={() => toggleItemCode(item.item_code)}
                            />{" "}
                            <div className="flex-grow-1 overflow-hidden">
                              {" "}
                              <div className="fw-bold text-truncate">{item.item_name}</div>{" "}
                              <div className="small text-secondary">{item.item_code}</div>{" "}
                              <div className="small text-secondary">
                                {" "}
                                {item.item_type} • Status: {item.status}{" "}
                              </div>{" "}
                            </div>{" "}
                            <StatusBadge>{item.status}</StatusBadge>{" "}
                          </label>
                        );
                      })}{" "}
                    </div>
                  ) : (
                    <div className="text-secondary small">Belum ada data barang.</div>
                  )}{" "}
                </SectionCard>{" "}
                <SectionCard title="Rute Pengiriman">
                  {" "}
                  {routes.length > 0 ? (
                    <div className="d-grid gap-2">
                      {" "}
                      {routes.map((route) => {
                        const routeOrder = route.route_order || route.order;
                        return (
                          <div key={route.id} className="border rounded-4 p-3">
                            {" "}
                            <div className="d-flex justify-content-between gap-3">
                              {" "}
                              <div className="overflow-hidden">
                                {" "}
                                <div className="small text-secondary">Rute {routeOrder}</div>{" "}
                                <div className="fw-bold">{formatLocation(route.location)}</div>{" "}
                                <div className="small text-secondary">
                                  {" "}
                                  {formatAddress(route.location)}{" "}
                                </div>{" "}
                                <div className="small text-secondary mt-1">
                                  {" "}
                                  Penerima: {route.recipient?.fullname || "-"}{" "}
                                </div>{" "}
                              </div>{" "}
                              <StatusBadge>{route.status}</StatusBadge>{" "}
                            </div>{" "}
                          </div>
                        );
                      })}{" "}
                    </div>
                  ) : (
                    <div className="text-secondary small">Belum ada data rute.</div>
                  )}{" "}
                </SectionCard>{" "}
                <SectionCard title="Aktivitas Terakhir">
                  {" "}
                  {logs.length > 0 ? (
                    <div className="d-grid gap-3">
                      {" "}
                      {logs.map((log) => (
                        <div key={log.id} className="d-flex gap-3">
                          {" "}
                          <div
                            className="rounded-circle bg-primary-subtle text-primary d-flex align-items-center justify-content-center flex-shrink-0"
                            style={{ width: 38, height: 38 }}
                          >
                            {" "}
                            <Clock3 size={18} />{" "}
                          </div>{" "}
                          <div>
                            {" "}
                            <div className="fw-bold">
                              {log.action || log.status || "Aktivitas"}
                            </div>{" "}
                            <div className="small text-secondary">
                              {" "}
                              {log.description || log.notes || "-"}{" "}
                            </div>{" "}
                            <div className="small text-secondary">
                              {" "}
                              {formatDateTime(log.createdAt || log.created_at)}{" "}
                            </div>{" "}
                          </div>{" "}
                        </div>
                      ))}{" "}
                    </div>
                  ) : (
                    <div className="small text-secondary">Belum ada aktivitas.</div>
                  )}{" "}
                </SectionCard>{" "}
              </div>{" "}
              <aside className="col-12 col-xl-4 d-flex flex-column gap-3">
                {" "}
                <SectionCard title="Aksi Driver">
                  {" "}
                  <div className="d-grid gap-2">
                    {" "}
                    <button
                      type="button"
                      className="btn btn-primary rounded-3 py-2 fw-semibold"
                      onClick={() => handleOpenScanModal("VALIDATE")}
                      disabled={isActionLoading}
                    >
                      {" "}
                      <ScanLine size={18} className="me-2" /> Scan QR Barang{" "}
                    </button>{" "}
                    <button
                      type="button"
                      className="btn btn-outline-warning rounded-3 py-2 fw-semibold"
                      onClick={handleOpenPickupScan}
                      disabled={isActionLoading || !capabilities.canPickup}
                    >
                      {" "}
                      <ScanLine size={18} className="me-2" /> Scan Pickup{" "}
                    </button>{" "}
                    <button
                      type="button"
                      className="btn btn-warning text-white rounded-3 py-2 fw-semibold"
                      disabled={isActionLoading || !capabilities.canPickup}
                      onClick={handleConfirmPickup}
                    >
                      {" "}
                      {pickupMutation.isPending ? (
                        <Spinner size="sm" className="me-2" />
                      ) : (
                        <PackageCheck size={18} className="me-2" />
                      )}{" "}
                      Konfirmasi Pickup{" "}
                    </button>{" "}
                    <button
                      type="button"
                      className="btn btn-outline-success rounded-3 py-2 fw-semibold"
                      onClick={handleOpenDeliveryScan}
                      disabled={isActionLoading || !capabilities.canDelivery}
                    >
                      {" "}
                      <ScanLine size={18} className="me-2" /> Scan Delivery{" "}
                    </button>{" "}
                    <button
                      type="button"
                      className="btn btn-success rounded-3 py-2 fw-semibold"
                      disabled={isActionLoading || !capabilities.canDelivery}
                      onClick={handleConfirmDelivery}
                    >
                      {" "}
                      {deliveryMutation.isPending ? (
                        <Spinner size="sm" className="me-2" />
                      ) : (
                        <Truck size={18} className="me-2" />
                      )}{" "}
                      Konfirmasi Delivery{" "}
                    </button>{" "}
                    <button
                      type="button"
                      className="btn btn-outline-danger rounded-3 py-2 fw-semibold"
                      disabled={isActionLoading || !capabilities.canReportIssue}
                      onClick={() => setShowIssueModal(true)}
                    >
                      {" "}
                      <AlertTriangle size={18} className="me-2" /> Laporkan Masalah{" "}
                    </button>{" "}
                  </div>{" "}
                </SectionCard>{" "}
                <SectionCard title="Konfirmasi Delivery">
                  {" "}
                  <Form.Group className="mb-3">
                    {" "}
                    <Form.Label className="small fw-semibold text-secondary">Rute</Form.Label>{" "}
                    <Form.Select
                      className="rounded-3"
                      value={selectedRouteId}
                      onChange={(event) => setSelectedRouteId(event.target.value)}
                    >
                      {" "}
                      <option value="">Pilih rute</option>{" "}
                      {routes
                        .filter((route) => route.status !== "RECEIVED")
                        .map((route) => (
                          <option key={route.id} value={route.id}>
                            {" "}
                            Rute {route.route_order || route.order} —{" "}
                            {route.location?.name || "-"}{" "}
                          </option>
                        ))}{" "}
                    </Form.Select>{" "}
                  </Form.Group>{" "}
                  <Form.Group className="mb-3">
                    {" "}
                    <Form.Label className="small fw-semibold text-secondary">
                      {" "}
                      Kondisi Barang{" "}
                    </Form.Label>{" "}
                    <Form.Select
                      className="rounded-3"
                      value={conditionStatus}
                      onChange={(event) => setConditionStatus(event.target.value)}
                    >
                      {" "}
                      {CONDITION_OPTIONS.map((option) => (
                        <option key={option.value} value={option.value}>
                          {" "}
                          {option.label}{" "}
                        </option>
                      ))}{" "}
                    </Form.Select>{" "}
                  </Form.Group>{" "}
                  <Form.Group>
                    {" "}
                    <Form.Label className="small fw-semibold text-secondary">
                      Catatan
                    </Form.Label>{" "}
                    <Form.Control
                      as="textarea"
                      rows={3}
                      className="rounded-3"
                      value={deliveryNotes}
                      onChange={(event) => setDeliveryNotes(event.target.value)}
                      placeholder="Opsional..."
                    />{" "}
                  </Form.Group>{" "}
                </SectionCard>{" "}
                <SectionCard title="Ringkasan Scan">
                  {" "}
                  <div className="d-flex align-items-center gap-3 mb-3">
                    {" "}
                    <div
                      className="rounded-4 bg-primary text-white d-flex align-items-center justify-content-center"
                      style={{ width: 52, height: 52 }}
                    >
                      {" "}
                      <CheckCircle2 size={26} />{" "}
                    </div>{" "}
                    <div>
                      {" "}
                      <div className="fs-4 fw-bold">{selectedItemCodes.length}</div>{" "}
                      <div className="small text-secondary">Barang dipilih / discan</div>{" "}
                    </div>{" "}
                  </div>{" "}
                  {selectedItemCodes.length > 0 ? (
                    <div className="d-flex flex-wrap gap-2">
                      {" "}
                      {selectedItemCodes.map((code) => (
                        <span
                          key={code}
                          className="badge rounded-pill bg-primary-subtle text-primary"
                        >
                          {" "}
                          {code}{" "}
                        </span>
                      ))}{" "}
                    </div>
                  ) : (
                    <div className="small text-secondary">
                      {" "}
                      Belum ada barang dipilih. Scan QR atau pilih barang dari daftar.{" "}
                    </div>
                  )}{" "}
                </SectionCard>{" "}
                {pendingRoute && (
                  <SectionCard title="Tujuan Berikutnya">
                    {" "}
                    <div className="d-flex gap-3">
                      {" "}
                      <MapPin className="text-primary flex-shrink-0" />{" "}
                      <div>
                        {" "}
                        <div className="fw-bold">{formatLocation(pendingRoute.location)}</div>{" "}
                        <div className="small text-secondary">
                          {" "}
                          {formatAddress(pendingRoute.location)}{" "}
                        </div>{" "}
                        <div className="small text-secondary mt-2">
                          {" "}
                          Penerima: {pendingRoute.recipient?.fullname || "-"}{" "}
                        </div>{" "}
                      </div>{" "}
                    </div>{" "}
                  </SectionCard>
                )}{" "}
              </aside>{" "}
            </div>{" "}
            <ScanModal
              show={showScanModal}
              onHide={handleCloseScanModal}
              scanMode={scanMode}
              setScanMode={setScanMode}
              manualCode={manualCode}
              setManualCode={setManualCode}
              isSubmitting={scanMutation.isPending}
              scanResult={scanResult}
              onRetry={handleRetryScan}
              onScanDetected={handleScanSuccess}
              onManualSubmit={handleManualScanSubmit}
            />{" "}
            <IssueModal
              show={showIssueModal}
              onHide={() => setShowIssueModal(false)}
              issueForm={issueForm}
              setIssueForm={setIssueForm}
              items={items}
              routes={routes}
              isSubmitting={issueMutation.isPending}
              onSubmit={handleReportIssue}
            />{" "}
          </>
        )}{" "}
      </div>{" "}
    </DriverMobileLayout>
  );
}
