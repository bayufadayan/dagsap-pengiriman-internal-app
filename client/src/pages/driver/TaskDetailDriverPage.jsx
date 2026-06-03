import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  MoreHorizontal,
  Package,
  UserRound,
  Box,
  Clock3,
  MapPin,
  Phone,
  Navigation,
  CheckCircle2,
  Circle,
  Loader2,
  AlertTriangle,
  ScanLine,
  Truck,
  RefreshCcw,
} from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { Alert, Form, Modal, Spinner } from "react-bootstrap";
import DriverMobileLayout from "@/layouts/DriverMobileLayout";
import {
  confirmDriverDeliveryApi,
  confirmDriverPickupApi,
  getDriverTaskDetailApi,
  reportDriverIssueApi,
  validateDriverScanApi,
} from "@/api/driverService";

function SectionCard({ title, children }) {
  return (
    <section className="bg-white border rounded-4 p-3 p-lg-4 shadow-sm">
      <h2 className="h6 fw-bold mb-3">{title}</h2>
      {children}
    </section>
  );
}

function formatDateTime(value) {
  if (!value) return "-";

  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

function getRouteIcon(route, currentRouteId) {
  if (route.status === "RECEIVED" || route.status === "COMPLETED") {
    return <CheckCircle2 size={20} className="text-success" />;
  }

  if (route.id === currentRouteId) {
    return (
      <span
        className="rounded-circle bg-primary text-white d-flex align-items-center justify-content-center small fw-bold"
        style={{ width: 22, height: 22 }}
      >
        {route.route_order}
      </span>
    );
  }

  return <Circle size={20} className="text-secondary" />;
}

function getStatusBadgeClass(status) {
  const map = {
    PENDING: "bg-warning-subtle text-warning-emphasis",
    PICKED_UP: "bg-primary-subtle text-primary",
    IN_TRANSIT: "bg-primary-subtle text-primary",
    DELIVERED: "bg-success-subtle text-success",
    RECEIVED: "bg-success-subtle text-success",
    COMPLETED: "bg-success-subtle text-success",
    CANCELLED: "bg-danger-subtle text-danger",
    FAILED: "bg-danger-subtle text-danger",
    DELAYED: "bg-danger-subtle text-danger",
  };

  return map[status] || "bg-secondary-subtle text-secondary";
}

function ScanManualModal({
  show,
  onClose,
  // eslint-disable-next-line no-unused-vars
  assignmentId,
  itemCode,
  setItemCode,
  isSubmitting,
  onSubmit,
}) {
  return (
    <Modal show={show} onHide={onClose} centered>
      <Modal.Header closeButton>
        <Modal.Title className="h5 mb-0">Scan Barang Manual</Modal.Title>
      </Modal.Header>

      <Modal.Body>
        <div className="alert alert-info rounded-4 small mb-3">
          Untuk sementara scan dilakukan dengan input kode barang. Kamera bisa ditambahkan nanti
          kalau kamu mau pakai library scanner.
        </div>

        <Form.Group>
          <Form.Label className="small fw-semibold text-secondary">Kode Barang</Form.Label>
          <Form.Control
            value={itemCode}
            onChange={(e) => setItemCode(e.target.value)}
            placeholder="Contoh: PACK-20260603-0001-01"
            className="rounded-3"
            autoFocus
          />
        </Form.Group>
      </Modal.Body>

      <Modal.Footer>
        <button type="button" className="btn btn-light rounded-3" onClick={onClose}>
          Batal
        </button>
        <button
          type="button"
          className="btn btn-primary rounded-3 fw-semibold"
          onClick={onSubmit}
          disabled={isSubmitting}
        >
          {isSubmitting ? "Memvalidasi..." : "Validasi Scan"}
        </button>
      </Modal.Footer>
    </Modal>
  );
}

function IssueModal({
  show,
  onClose,
  issueForm,
  setIssueForm,
  items,
  routes,
  isSubmitting,
  onSubmit,
}) {
  return (
    <Modal show={show} onHide={onClose} centered size="lg">
      <Modal.Header closeButton>
        <Modal.Title className="h5 mb-0">Laporkan Masalah</Modal.Title>
      </Modal.Header>

      <Modal.Body>
        <div className="row g-3">
          <div className="col-12 col-md-6">
            <Form.Label className="small fw-semibold text-secondary">Jenis Masalah</Form.Label>
            <Form.Select
              value={issueForm.issue_type}
              onChange={(e) =>
                setIssueForm((current) => ({
                  ...current,
                  issue_type: e.target.value,
                }))
              }
              className="rounded-3"
            >
              <option value="DAMAGED">Barang Rusak</option>
              <option value="MISSING">Barang Hilang</option>
              <option value="DELAYED">Terlambat</option>
              <option value="OTHER">Lainnya</option>
            </Form.Select>
          </div>

          <div className="col-12 col-md-6">
            <Form.Label className="small fw-semibold text-secondary">Barang Terkait</Form.Label>
            <Form.Select
              value={issueForm.item_code}
              onChange={(e) =>
                setIssueForm((current) => ({
                  ...current,
                  item_code: e.target.value,
                }))
              }
              className="rounded-3"
            >
              <option value="">Tidak spesifik</option>
              {items.map((item) => (
                <option key={item.id} value={item.item_code}>
                  {item.item_code} - {item.item_name}
                </option>
              ))}
            </Form.Select>
          </div>

          <div className="col-12 col-md-6">
            <Form.Label className="small fw-semibold text-secondary">Rute Terkait</Form.Label>
            <Form.Select
              value={issueForm.route_id}
              onChange={(e) =>
                setIssueForm((current) => ({
                  ...current,
                  route_id: e.target.value,
                }))
              }
              className="rounded-3"
            >
              <option value="">Tidak spesifik</option>
              {routes.map((route) => (
                <option key={route.id} value={route.id}>
                  Rute {route.route_order} - {route.location?.name || "-"}
                </option>
              ))}
            </Form.Select>
          </div>

          <div className="col-12 col-md-6">
            <Form.Label className="small fw-semibold text-secondary">URL Foto</Form.Label>
            <Form.Control
              value={issueForm.photo_url}
              onChange={(e) =>
                setIssueForm((current) => ({
                  ...current,
                  photo_url: e.target.value,
                }))
              }
              placeholder="/uploads/foto-masalah.jpg"
              className="rounded-3"
            />
          </div>

          <div className="col-12">
            <Form.Label className="small fw-semibold text-secondary">Catatan Masalah</Form.Label>
            <Form.Control
              as="textarea"
              rows={4}
              value={issueForm.notes}
              onChange={(e) =>
                setIssueForm((current) => ({
                  ...current,
                  notes: e.target.value,
                }))
              }
              placeholder="Jelaskan masalah yang terjadi..."
              className="rounded-3"
            />
          </div>
        </div>
      </Modal.Body>

      <Modal.Footer>
        <button type="button" className="btn btn-light rounded-3" onClick={onClose}>
          Batal
        </button>
        <button
          type="button"
          className="btn btn-danger rounded-3 fw-semibold"
          onClick={onSubmit}
          disabled={isSubmitting}
        >
          {isSubmitting ? "Mengirim..." : "Laporkan"}
        </button>
      </Modal.Footer>
    </Modal>
  );
}

export default function TaskDetailDriverPage() {
  const navigate = useNavigate();
  const params = useParams();

  const assignmentId = params.assignmentId || params.id;

  const [taskDetail, setTaskDetail] = useState(null);
  const [selectedItemCodes, setSelectedItemCodes] = useState([]);
  const [selectedRouteId, setSelectedRouteId] = useState("");
  const [deliveryNotes, setDeliveryNotes] = useState("");
  const [conditionStatus, setConditionStatus] = useState("GOOD");

  const [showScanModal, setShowScanModal] = useState(false);
  const [showIssueModal, setShowIssueModal] = useState(false);
  const [manualItemCode, setManualItemCode] = useState("");

  const [issueForm, setIssueForm] = useState({
    issue_type: "DAMAGED",
    item_code: "",
    route_id: "",
    photo_url: "",
    notes: "",
  });

  const [isLoading, setIsLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchTaskDetail = async () => {
    if (!assignmentId) {
      setError("Assignment ID tidak ditemukan pada URL.");
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      const res = await getDriverTaskDetailApi(assignmentId);

      if (res.success) {
        setTaskDetail(res.data);

        const itemCodes = (res.data.items || []).map((item) => item.item_code).filter(Boolean);

        const nextRoute = (res.data.routes || []).find((route) => route.status !== "RECEIVED");

        setSelectedItemCodes(itemCodes);
        setSelectedRouteId(nextRoute?.id || "");
      }
    } catch (err) {
      setError(
        err.response?.data?.message || err.message || "Gagal mengambil detail tugas driver.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchTaskDetail();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [assignmentId]);

  const shipment = taskDetail?.shipment;
  const currentRoute = taskDetail?.current_route;
  const items = taskDetail?.items || [];
  const routes = taskDetail?.routes || [];
  const logs = taskDetail?.logs || [];

  const isCompleted =
    taskDetail?.assignment_status === "COMPLETED" || shipment?.status === "COMPLETED";

  const canPickup =
    taskDetail &&
    !taskDetail.pickup_at &&
    ["ASSIGNED", "PICKUP"].includes(taskDetail.assignment_status);

  const canDelivery =
    taskDetail &&
    taskDetail.pickup_at &&
    !["COMPLETED", "CANCELLED", "FAILED"].includes(taskDetail.assignment_status) &&
    ["IN_TRANSIT", "PARTIAL_DELIVERED"].includes(shipment?.status);

  const actionText = useMemo(() => {
    if (!taskDetail) return "Mulai Pickup";
    if (isCompleted) return "Tugas Selesai";
    if (canDelivery) return "Konfirmasi Delivery";
    if (canPickup) return "Konfirmasi Pickup";
    return "Scan Barang";
  }, [taskDetail, isCompleted, canDelivery, canPickup]);

  const actionButtonClass = canDelivery ? "btn-success" : canPickup ? "btn-warning" : "btn-primary";

  const handleToggleItem = (itemCode) => {
    setSelectedItemCodes((current) => {
      if (current.includes(itemCode)) {
        return current.filter((code) => code !== itemCode);
      }

      return [...current, itemCode];
    });
  };

  const handleValidateScan = async () => {
    if (!manualItemCode.trim()) {
      setError("Kode barang wajib diisi.");
      return;
    }

    try {
      setActionLoading("scan");
      setError("");
      setSuccess("");

      await validateDriverScanApi({
        assignment_id: assignmentId,
        item_code: manualItemCode.trim(),
        scan_type: "VALIDATE",
        notes: "Validasi scan dari halaman detail tugas driver",
      });

      setSuccess("Barang berhasil divalidasi.");
      setManualItemCode("");
      setShowScanModal(false);
      await fetchTaskDetail();
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Gagal validasi scan barang.");
    } finally {
      setActionLoading("");
    }
  };

  const handleConfirmPickup = async () => {
    try {
      setActionLoading("pickup");
      setError("");
      setSuccess("");

      await confirmDriverPickupApi(assignmentId, {
        item_codes: selectedItemCodes,
        notes: "Barang sudah dipickup oleh driver.",
      });

      setSuccess("Pickup berhasil dikonfirmasi.");
      await fetchTaskDetail();
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Gagal konfirmasi pickup.");
    } finally {
      setActionLoading("");
    }
  };

  const handleConfirmDelivery = async () => {
    if (!selectedRouteId) {
      setError("Pilih rute delivery terlebih dahulu.");
      return;
    }

    try {
      setActionLoading("delivery");
      setError("");
      setSuccess("");

      await confirmDriverDeliveryApi(assignmentId, {
        route_id: selectedRouteId,
        item_codes: selectedItemCodes,
        condition_status: conditionStatus,
        notes: deliveryNotes || "Barang berhasil dikirim ke tujuan.",
      });

      setSuccess("Delivery berhasil dikonfirmasi.");
      setDeliveryNotes("");
      await fetchTaskDetail();
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Gagal konfirmasi delivery.");
    } finally {
      setActionLoading("");
    }
  };

  const handleReportIssue = async () => {
    if (!issueForm.notes.trim()) {
      setError("Catatan masalah wajib diisi.");
      return;
    }

    try {
      setActionLoading("issue");
      setError("");
      setSuccess("");

      const payload = {
        issue_type: issueForm.issue_type,
        notes: issueForm.notes,
      };

      if (issueForm.item_code) payload.item_code = issueForm.item_code;
      if (issueForm.route_id) payload.route_id = issueForm.route_id;
      if (issueForm.photo_url) payload.photo_url = issueForm.photo_url;

      await reportDriverIssueApi(assignmentId, payload);

      setSuccess("Masalah berhasil dilaporkan.");
      setShowIssueModal(false);
      setIssueForm({
        issue_type: "DAMAGED",
        item_code: "",
        route_id: "",
        photo_url: "",
        notes: "",
      });
      await fetchTaskDetail();
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Gagal melaporkan masalah.");
    } finally {
      setActionLoading("");
    }
  };

  const handleMainAction = () => {
    if (canPickup) {
      handleConfirmPickup();
      return;
    }

    if (canDelivery) {
      handleConfirmDelivery();
      return;
    }

    setShowScanModal(true);
  };

  return (
    <DriverMobileLayout>
      <div className="px-3 px-lg-4 py-3 py-lg-4 mx-auto" style={{ maxWidth: 1440 }}>
        <header className="d-flex align-items-center justify-content-between gap-3 mb-4">
          <button
            type="button"
            className="btn btn-light border rounded-4 d-flex align-items-center justify-content-center"
            onClick={() => navigate(-1)}
            style={{ width: 44, height: 44 }}
          >
            <ArrowLeft size={22} />
          </button>

          <div className="flex-grow-1">
            <p className="text-uppercase small fw-semibold text-primary mb-1 d-none d-lg-block">
              Driver
            </p>
            <h1 className="h3 fw-bold mb-0">Detail Tugas</h1>
          </div>

          <button
            type="button"
            className="btn btn-light border rounded-4 d-flex align-items-center justify-content-center"
            style={{ width: 44, height: 44 }}
            onClick={fetchTaskDetail}
          >
            <MoreHorizontal size={24} />
          </button>
        </header>

        {isLoading ? (
          <div className="bg-white border rounded-4 p-5 shadow-sm d-flex justify-content-center align-items-center">
            <Loader2 size={32} className="text-primary animate-spin" />
          </div>
        ) : error && !taskDetail ? (
          <div className="alert alert-danger rounded-4 d-flex align-items-start gap-3">
            <AlertTriangle size={22} className="flex-shrink-0 mt-1" />
            <div>
              <div className="fw-bold mb-1">Gagal memuat detail tugas</div>
              <div className="small">{error}</div>
              <button
                type="button"
                className="btn btn-outline-danger btn-sm rounded-3 mt-3"
                onClick={fetchTaskDetail}
              >
                Coba Lagi
              </button>
            </div>
          </div>
        ) : (
          <>
            {error && (
              <Alert variant="danger" className="rounded-4 small">
                {error}
              </Alert>
            )}

            {success && (
              <Alert variant="success" className="rounded-4 small">
                {success}
              </Alert>
            )}

            <div className="row g-3 g-xl-4">
              <div className="col-12 col-xl-8 col-xxl-9 d-flex flex-column gap-3">
                <section className="bg-white border rounded-4 p-3 p-lg-4 shadow-sm">
                  <div className="d-flex justify-content-between align-items-start gap-3">
                    <div className="flex-grow-1">
                      <div className="d-flex flex-wrap align-items-center gap-2 mb-2">
                        <span className="fw-bold text-primary">{shipment?.shipment_code}</span>
                        <span className="badge bg-warning-subtle text-warning-emphasis rounded-pill">
                          {taskDetail?.task_status}
                        </span>
                        <span
                          className={`badge rounded-pill ${getStatusBadgeClass(shipment?.status)}`}
                        >
                          {shipment?.status}
                        </span>
                      </div>

                      <h2 className="h4 fw-bold mb-3">{shipment?.title}</h2>

                      <div className="row g-3">
                        <div className="col-12 col-md-4">
                          <div className="small text-secondary mb-1">
                            <UserRound size={16} className="me-1" />
                            Pengirim
                          </div>
                          <div className="fw-semibold">{shipment?.creator?.fullname || "-"}</div>
                        </div>

                        <div className="col-6 col-md-4">
                          <div className="small text-secondary mb-1">
                            <Box size={16} className="me-1" />
                            Barang
                          </div>
                          <div className="fw-semibold">{items.length} barang</div>
                        </div>

                        <div className="col-6 col-md-4">
                          <div className="small text-secondary mb-1">
                            <Clock3 size={16} className="me-1" />
                            Ditugaskan
                          </div>
                          <div className="fw-semibold">
                            {formatDateTime(taskDetail?.assigned_at)}
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="text-warning d-none d-lg-block">
                      <Package size={58} />
                    </div>
                  </div>
                </section>

                <section className="bg-white border border-warning rounded-4 p-3 p-lg-4 shadow-sm">
                  <div className="d-flex flex-column flex-lg-row gap-3 align-items-lg-center">
                    <div
                      className="rounded-3 bg-warning-subtle text-warning-emphasis d-flex align-items-center justify-content-center flex-shrink-0"
                      style={{ width: 48, height: 48 }}
                    >
                      <Package size={24} />
                    </div>

                    <div className="flex-grow-1">
                      <h2 className="h6 fw-bold text-warning-emphasis mb-1">Aksi Berikutnya</h2>
                      <p className="small text-secondary mb-0">
                        {canPickup
                          ? "Ambil barang dari pengirim untuk memulai pengiriman."
                          : canDelivery
                            ? "Konfirmasi delivery ke rute tujuan aktif."
                            : isCompleted
                              ? "Tugas ini sudah selesai."
                              : "Scan barang untuk validasi tugas."}
                      </p>
                    </div>

                    {!isCompleted && (
                      <button
                        type="button"
                        className={`btn ${actionButtonClass} text-white rounded-3 fw-semibold px-4 py-2 d-flex align-items-center justify-content-center gap-2`}
                        onClick={handleMainAction}
                        disabled={Boolean(actionLoading)}
                      >
                        {actionLoading ? (
                          <>
                            <Spinner animation="border" size="sm" />
                            Memproses...
                          </>
                        ) : (
                          actionText
                        )}
                      </button>
                    )}
                  </div>
                </section>

                <div className="row g-3">
                  <div className="col-12 col-lg-6">
                    <SectionCard title="Informasi Pickup">
                      <div className="small text-secondary mb-1">
                        <MapPin size={16} className="me-1" />
                        Pengirim
                      </div>
                      <div className="fw-bold mb-3">{shipment?.creator?.fullname || "-"}</div>

                      <div className="small text-secondary mb-1">Kontak Pengirim</div>
                      <div className="fw-bold mb-3">{shipment?.creator?.phone || "-"}</div>

                      <div className="small text-secondary mb-1">Catatan</div>
                      <div className="small">{shipment?.description || "-"}</div>
                    </SectionCard>
                  </div>

                  <div className="col-12 col-lg-6">
                    <SectionCard title="Tujuan Saat Ini">
                      <div className="d-flex justify-content-between align-items-start gap-3">
                        <div>
                          <div className="fw-bold">
                            {currentRoute?.location?.name || "Belum ada tujuan"}
                          </div>
                          <div className="small text-secondary">
                            Route {currentRoute?.order || "-"}{" "}
                            <span className="badge bg-primary-subtle text-primary">Saat Ini</span>
                          </div>

                          <div className="small text-secondary mt-3">Penerima</div>
                          <div className="fw-semibold">
                            {currentRoute?.recipient?.fullname || "-"}
                          </div>

                          <div className="small text-secondary mt-3">Lokasi</div>
                          <div className="small">
                            {currentRoute?.location?.building || "-"}
                            {currentRoute?.location?.room ? ` • ${currentRoute.location.room}` : ""}
                          </div>

                          <div className="small text-secondary mt-3">Catatan Tujuan</div>
                          <div className="small">{currentRoute?.notes || "-"}</div>
                        </div>

                        <div className="d-flex flex-column gap-2">
                          <button type="button" className="btn btn-light border rounded-3">
                            <Phone size={18} />
                          </button>
                          <button type="button" className="btn btn-light border rounded-3">
                            <Navigation size={18} />
                          </button>
                        </div>
                      </div>
                    </SectionCard>
                  </div>
                </div>

                <SectionCard title="Barang / Dokumen">
                  {items.length > 0 ? (
                    <div className="row row-cols-1 row-cols-lg-2 g-3">
                      {items.map((item) => (
                        <div key={item.id} className="col">
                          <div className="border rounded-4 p-3 h-100 d-flex align-items-start gap-3">
                            <Form.Check
                              checked={selectedItemCodes.includes(item.item_code)}
                              onChange={() => handleToggleItem(item.item_code)}
                              disabled={isCompleted}
                              className="mt-1"
                            />

                            <div
                              className="rounded-3 bg-primary-subtle text-primary d-flex align-items-center justify-content-center flex-shrink-0"
                              style={{ width: 42, height: 42 }}
                            >
                              <Package size={20} />
                            </div>

                            <div className="flex-grow-1">
                              <div className="fw-bold small">{item.item_name || "-"}</div>
                              <div className="small text-secondary">
                                {item.item_type} • {item.item_code}
                              </div>
                              <span
                                className={`badge rounded-pill ${getStatusBadgeClass(item.status)}`}
                              >
                                {item.status || "Belum discan"}
                              </span>
                            </div>

                            <button
                              type="button"
                              className="btn btn-outline-primary btn-sm rounded-3"
                              onClick={() => {
                                setManualItemCode(item.item_code || "");
                                setShowScanModal(true);
                              }}
                              disabled={isCompleted}
                            >
                              Scan
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="small text-secondary">Belum ada barang pada tugas ini.</div>
                  )}
                </SectionCard>

                {canDelivery && (
                  <SectionCard title="Konfirmasi Delivery">
                    <div className="row g-3">
                      <div className="col-12 col-md-6">
                        <Form.Label className="small fw-semibold text-secondary">
                          Rute Tujuan
                        </Form.Label>
                        <Form.Select
                          value={selectedRouteId}
                          onChange={(e) => setSelectedRouteId(e.target.value)}
                          className="rounded-3"
                        >
                          <option value="">Pilih rute</option>
                          {routes
                            .filter((route) => route.status !== "RECEIVED")
                            .map((route) => (
                              <option key={route.id} value={route.id}>
                                Rute {route.route_order} - {route.location?.name || "-"}
                              </option>
                            ))}
                        </Form.Select>
                      </div>

                      <div className="col-12 col-md-6">
                        <Form.Label className="small fw-semibold text-secondary">
                          Kondisi Barang
                        </Form.Label>
                        <Form.Select
                          value={conditionStatus}
                          onChange={(e) => setConditionStatus(e.target.value)}
                          className="rounded-3"
                        >
                          <option value="GOOD">Baik</option>
                          <option value="DAMAGED">Rusak</option>
                          <option value="MISSING">Hilang</option>
                        </Form.Select>
                      </div>

                      <div className="col-12">
                        <Form.Label className="small fw-semibold text-secondary">
                          Catatan Delivery
                        </Form.Label>
                        <Form.Control
                          as="textarea"
                          rows={3}
                          value={deliveryNotes}
                          onChange={(e) => setDeliveryNotes(e.target.value)}
                          placeholder="Contoh: Barang diterima dengan kondisi baik"
                          className="rounded-3"
                        />
                      </div>
                    </div>
                  </SectionCard>
                )}

                <SectionCard title="Riwayat Aktivitas">
                  {logs.length > 0 ? (
                    <div className="row row-cols-1 row-cols-lg-2 g-3">
                      {logs.map((log) => (
                        <div key={log.id} className="col">
                          <div className="border rounded-4 p-3 h-100">
                            <div className="small text-secondary mb-1">
                              {formatDateTime(log.createdAt)}
                            </div>
                            <div className="fw-semibold small text-dark">{log.action}</div>
                            <div className="small text-secondary">{log.description || "-"}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="small text-secondary">Belum ada aktivitas.</div>
                  )}
                </SectionCard>
              </div>

              <aside className="col-12 col-xl-4 col-xxl-3 d-flex flex-column gap-3">
                <SectionCard title="Alur Tujuan">
                  {routes.length > 0 ? (
                    routes.map((route, index) => (
                      <div key={route.id} className="d-flex gap-3">
                        <div className="d-flex flex-column align-items-center">
                          {getRouteIcon(route, currentRoute?.id)}

                          {index < routes.length - 1 && (
                            <div
                              className="bg-secondary-subtle"
                              style={{ width: 2, minHeight: 32 }}
                            />
                          )}
                        </div>

                        <div className="pb-3">
                          <div className="fw-semibold small">
                            {route.location?.name || `Tujuan ${route.route_order}`}
                          </div>
                          <div className="small text-secondary">
                            {route.recipient?.fullname || "-"} • {route.status || "PENDING"}
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="small text-secondary">Belum ada alur tujuan.</div>
                  )}
                </SectionCard>

                <section className="bg-white border rounded-4 p-3 p-lg-4 shadow-sm d-none d-xl-block">
                  <h2 className="h6 fw-bold mb-3">Aksi Tugas</h2>

                  <div className="d-grid gap-2">
                    {canPickup && (
                      <button
                        type="button"
                        className="btn btn-warning text-white rounded-3 fw-semibold"
                        onClick={handleConfirmPickup}
                        disabled={Boolean(actionLoading)}
                      >
                        <Truck size={18} className="me-2" />
                        Mulai Pickup
                      </button>
                    )}

                    {canDelivery && (
                      <button
                        type="button"
                        className="btn btn-success rounded-3 fw-semibold"
                        onClick={handleConfirmDelivery}
                        disabled={Boolean(actionLoading)}
                      >
                        <CheckCircle2 size={18} className="me-2" />
                        Konfirmasi Delivery
                      </button>
                    )}

                    {!isCompleted && (
                      <>
                        <button
                          type="button"
                          className="btn btn-outline-primary rounded-3"
                          onClick={() => setShowScanModal(true)}
                        >
                          <ScanLine size={18} className="me-2" />
                          Scan Barang
                        </button>

                        <button
                          type="button"
                          className="btn btn-outline-danger rounded-3"
                          onClick={() => setShowIssueModal(true)}
                        >
                          <AlertTriangle size={18} className="me-2" />
                          Laporkan Masalah
                        </button>
                      </>
                    )}

                    <button
                      type="button"
                      className="btn btn-outline-secondary rounded-3"
                      onClick={fetchTaskDetail}
                    >
                      <RefreshCcw size={18} className="me-2" />
                      Refresh
                    </button>
                  </div>
                </section>
              </aside>
            </div>

            <div className="mt-3 d-grid d-xl-none gap-2">
              {!isCompleted && (
                <>
                  <button
                    className={`btn ${actionButtonClass} text-white rounded-3 fw-semibold py-3`}
                    onClick={handleMainAction}
                    disabled={Boolean(actionLoading)}
                  >
                    {actionLoading ? "Memproses..." : actionText}
                  </button>

                  <button
                    className="btn btn-outline-danger rounded-3 fw-semibold py-3"
                    onClick={() => setShowIssueModal(true)}
                  >
                    Laporkan Masalah
                  </button>
                </>
              )}
            </div>
          </>
        )}

        <ScanManualModal
          show={showScanModal}
          onClose={() => setShowScanModal(false)}
          assignmentId={assignmentId}
          itemCode={manualItemCode}
          setItemCode={setManualItemCode}
          isSubmitting={actionLoading === "scan"}
          onSubmit={handleValidateScan}
        />

        <IssueModal
          show={showIssueModal}
          onClose={() => setShowIssueModal(false)}
          issueForm={issueForm}
          setIssueForm={setIssueForm}
          items={items}
          routes={routes}
          isSubmitting={actionLoading === "issue"}
          onSubmit={handleReportIssue}
        />
      </div>
    </DriverMobileLayout>
  );
}
