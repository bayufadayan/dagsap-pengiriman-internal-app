import AdminLayout from "@/layouts/AdminLayout";
import AdminGridPanel from "@/components/shared/data-grid/AdminGridPanel";
import { assignDriverApi, getAllShipmentsApi, getShipmentByCodeApi } from "@/api/shipmentService";
import { getAvailableDriversApi } from "@/api/searchService";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Alert, Breadcrumb, Form, Modal, Spinner } from "react-bootstrap";
import { ClipboardList, Eye, RefreshCcw, UserRoundPlus } from "lucide-react";

const STATUS_STYLE_MAP = {
  PENDING: "bg-warning-subtle text-warning-emphasis",
  DRIVER_ASSIGNED: "bg-primary-subtle text-primary",
  IN_TRANSIT: "bg-info-subtle text-info-emphasis",
  PARTIAL_DELIVERED: "bg-primary-subtle text-primary",
  COMPLETED: "bg-success-subtle text-success",
  CANCELLED: "bg-danger-subtle text-danger",
  DELAYED: "bg-danger-subtle text-danger",
  FAILED: "bg-danger-subtle text-danger",
};

function formatDateTime(value) {
  if (!value) return "-";
  return new Date(value).toLocaleString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function StatusBadge({ status }) {
  const className = STATUS_STYLE_MAP[status] || "bg-secondary-subtle text-secondary";
  return <span className={`badge rounded-pill px-3 py-2 ${className}`}>{status || "-"}</span>;
}

function AssignDriverModal({
  shipment,
  drivers,
  driverId,
  setDriverId,
  show,
  onClose,
  onSubmit,
  isSaving,
}) {
  return (
    <Modal show={show} onHide={onClose} centered>
      <Modal.Header closeButton>
        <Modal.Title>Plotting Driver</Modal.Title>
      </Modal.Header>
      <Form onSubmit={onSubmit}>
        <Modal.Body>
          <div className="mb-3 small text-secondary">
            Pilih driver untuk resi <strong>{shipment?.shipment_code || "-"}</strong>
          </div>
          <Form.Label className="small fw-semibold text-secondary">Driver</Form.Label>
          <Form.Select value={driverId} onChange={(e) => setDriverId(e.target.value)} required>
            <option value="">Pilih driver</option>
            {(drivers || []).map((driver) => (
              <option key={driver.id} value={driver.id}>
                {driver.fullname} - {driver.phone || driver.email}
              </option>
            ))}
          </Form.Select>
        </Modal.Body>
        <Modal.Footer>
          <button type="button" className="btn btn-light" onClick={onClose} disabled={isSaving}>
            Batal
          </button>
          <button type="submit" className="btn btn-primary fw-bold" disabled={isSaving}>
            {isSaving ? "Menyimpan..." : "Tugaskan"}
          </button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
}

function DetailModal({ shipment, show, onClose }) {
  return (
    <Modal show={show} onHide={onClose} centered size="lg">
      <Modal.Header closeButton>
        <Modal.Title>Detail Plotting</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        {!shipment ? (
          <div className="d-flex align-items-center justify-content-center py-5">
            <Spinner animation="border" />
          </div>
        ) : (
          <div className="row g-3">
            <div className="col-12 col-md-6">
              <div className="border rounded-4 p-3 bg-light h-100">
                <div className="small text-secondary">No. Resi</div>
                <div className="fw-bold text-dark">{shipment.shipment_code}</div>
                <div className="small text-secondary mt-2">Judul</div>
                <div className="fw-semibold">{shipment.title || "-"}</div>
                <div className="small text-secondary mt-2">Pembuat</div>
                <div className="fw-semibold">{shipment.creator?.fullname || "-"}</div>
                <div className="small text-secondary mt-2">Dibuat</div>
                <div className="fw-semibold">{formatDateTime(shipment.createdAt)}</div>
              </div>
            </div>
            <div className="col-12 col-md-6">
              <div className="border rounded-4 p-3 bg-light h-100">
                <div className="small text-secondary">Status</div>
                <StatusBadge status={shipment.status} />
                <div className="small text-secondary mt-3">Item</div>
                <div className="fw-semibold">{shipment.items?.length || 0}</div>
                <div className="small text-secondary mt-2">Rute</div>
                <div className="fw-semibold">{shipment.routes?.length || 0}</div>
                <div className="small text-secondary mt-2">Rute Saat Ini</div>
                <div className="fw-semibold">{shipment.current_route_order || 0}</div>
              </div>
            </div>
          </div>
        )}
      </Modal.Body>
    </Modal>
  );
}

export default function AssignmentsAdminPage() {
  const [shipments, setShipments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedShipment, setSelectedShipment] = useState(null);
  const [detailShipment, setDetailShipment] = useState(null);
  const [showDetail, setShowDetail] = useState(false);
  const [showAssign, setShowAssign] = useState(false);
  const [availableDrivers, setAvailableDrivers] = useState([]);
  const [driverId, setDriverId] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const fetchPendingShipments = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const result = await getAllShipmentsApi();
      const allShipments = Array.isArray(result.data?.shipments) ? result.data.shipments : [];
      setShipments(allShipments.filter((shipment) => shipment.status === "PENDING"));
    } catch (err) {
      setError(err.response?.data?.message || "Gagal mengambil data plotting.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchPendingShipments();
  }, [fetchPendingShipments]);

  const openDetail = useCallback(async (shipment) => {
    setSelectedShipment(shipment);
    setDetailShipment(null);
    setShowDetail(true);

    try {
      const result = await getShipmentByCodeApi(shipment.shipment_code);
      setDetailShipment(result.data);
    } catch (err) {
      setError(err.response?.data?.message || "Gagal mengambil detail plotting.");
    }
  }, []);

  const openAssign = useCallback(async (shipment) => {
    setSelectedShipment(shipment);
    setDriverId("");
    setAvailableDrivers([]);
    setShowAssign(true);

    try {
      const result = await getAvailableDriversApi();
      setAvailableDrivers(Array.isArray(result.data) ? result.data : []);
    } catch (err) {
      setError(err.response?.data?.message || "Gagal mengambil driver tersedia.");
    }
  }, []);

  const closeModals = () => {
    if (isSaving) return;
    setShowDetail(false);
    setShowAssign(false);
    setSelectedShipment(null);
    setDetailShipment(null);
    setDriverId("");
  };

  const submitAssign = async (e) => {
    e.preventDefault();
    if (!selectedShipment) return;

    try {
      setIsSaving(true);
      setError(null);
      await assignDriverApi(selectedShipment.id, { driver_user_id: driverId });
      closeModals();
      await fetchPendingShipments();
    } catch (err) {
      setError(err.response?.data?.message || "Gagal menugaskan driver.");
    } finally {
      setIsSaving(false);
    }
  };

  const columnDefs = useMemo(
    () => [
      { field: "shipment_code", headerName: "No. Resi", minWidth: 170 },
      { field: "title", headerName: "Judul Pengiriman", minWidth: 220 },
      {
        headerName: "Pembuat",
        minWidth: 180,
        valueGetter: (params) => params.data?.creator?.fullname || "-",
      },
      {
        field: "status",
        headerName: "Status",
        minWidth: 150,
        cellRenderer: (params) => <StatusBadge status={params.value} />,
      },
      {
        field: "createdAt",
        headerName: "Tanggal Dibuat",
        minWidth: 170,
        valueFormatter: (params) => formatDateTime(params.value),
      },
      {
        headerName: "Aksi",
        minWidth: 220,
        sortable: false,
        filter: false,
        cellRenderer: (params) => (
          <div className="d-flex gap-2 flex-wrap">
            <button
              type="button"
              className="btn btn-outline-primary btn-sm rounded-pill px-3"
              onClick={() => openDetail(params.data)}
            >
              <Eye size={14} className="me-1" /> Detail
            </button>
            <button
              type="button"
              className="btn btn-primary btn-sm rounded-pill px-3"
              onClick={() => openAssign(params.data)}
            >
              <UserRoundPlus size={14} className="me-1" /> Pilih Driver
            </button>
          </div>
        ),
      },
    ],
    [openAssign, openDetail],
  );

  const defaultColDef = useMemo(
    () => ({ flex: 1, sortable: true, filter: true, resizable: true }),
    [],
  );

  return (
    <AdminLayout title="Plotting Driver">
      <div className="d-flex flex-column gap-4 h-100" style={{ minHeight: 0 }}>
        <div>
          <Breadcrumb className="mb-3">
            <Breadcrumb.Item href="/admin">Admin</Breadcrumb.Item>
            <Breadcrumb.Item active>Plotting Driver</Breadcrumb.Item>
          </Breadcrumb>
          <div className="d-flex align-items-center justify-content-between gap-3 flex-wrap">
            <div className="d-flex align-items-center gap-3">
              <div
                className="d-flex align-items-center justify-content-center rounded-4 bg-primary-subtle text-primary"
                style={{ width: 48, height: 48 }}
              >
                <ClipboardList size={24} />
              </div>
              <div>
                <h1 className="fs-5 fw-bold mb-0 text-dark">Plotting Driver</h1>
                <div className="text-secondary small">
                  Tugaskan driver untuk resi berstatus menunggu.
                </div>
              </div>
            </div>
            <button
              className="btn btn-outline-secondary rounded-pill px-4"
              onClick={fetchPendingShipments}
            >
              <RefreshCcw size={16} className="me-2" /> Refresh
            </button>
          </div>
        </div>

        {error && (
          <Alert variant="danger" className="mb-0 rounded-3">
            {error}
          </Alert>
        )}

        {isLoading ? (
          <div className="card border-0 shadow-sm rounded-4 p-5 text-center">
            <Spinner animation="border" role="status" className="mx-auto mb-3" />
            <div className="fw-semibold text-secondary">Memuat data plotting...</div>
          </div>
        ) : (
          <AdminGridPanel
            rowData={shipments}
            columnDefs={columnDefs}
            defaultColDef={defaultColDef}
          />
        )}

        <DetailModal
          shipment={detailShipment || selectedShipment}
          show={showDetail}
          onClose={closeModals}
        />

        <AssignDriverModal
          shipment={selectedShipment}
          drivers={availableDrivers}
          driverId={driverId}
          setDriverId={setDriverId}
          show={showAssign}
          onClose={closeModals}
          onSubmit={submitAssign}
          isSaving={isSaving}
        />
      </div>
    </AdminLayout>
  );
}
