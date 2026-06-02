import AdminLayout from "@/layouts/AdminLayout";
import AdminGridPanel from "@/components/shared/data-grid/AdminGridPanel";
import {
  assignDriverApi,
  getAllShipmentsApi,
  getShipmentByCodeApi,
  updateShipmentStatusApi,
} from "@/api/shipmentService";
import { getAvailableDriversApi } from "@/api/searchService";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Alert, Badge, Breadcrumb, Form, Modal, Spinner } from "react-bootstrap";
import { Package, Search, RefreshCcw, UserRoundPlus, ShieldCheck, Eye } from "lucide-react";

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

const STATUS_OPTIONS = [
  "PENDING",
  "DRIVER_ASSIGNED",
  "IN_TRANSIT",
  "PARTIAL_DELIVERED",
  "COMPLETED",
  "CANCELLED",
  "DELAYED",
  "FAILED",
];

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

function formatDate(value) {
  if (!value) return "-";
  return new Date(value).toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function StatusBadge({ status }) {
  const className = STATUS_STYLE_MAP[status] || "bg-secondary-subtle text-secondary";
  return <span className={`badge rounded-pill px-3 py-2 ${className}`}>{status || "-"}</span>;
}

function ShipmentDetailModal({ shipment, show, onClose }) {
  return (
    <Modal show={show} onHide={onClose} centered size="xl" scrollable>
      <Modal.Header closeButton>
        <Modal.Title>Detail Resi</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        {!shipment ? (
          <div className="d-flex align-items-center justify-content-center py-5">
            <Spinner animation="border" />
          </div>
        ) : (
          <div className="d-flex flex-column gap-4">
            <div className="row g-3">
              <div className="col-12 col-lg-8">
                <div className="border rounded-4 p-4 bg-light h-100">
                  <div className="d-flex justify-content-between align-items-start gap-3 mb-3">
                    <div>
                      <div className="small text-secondary">No. Resi</div>
                      <div className="fs-5 fw-bold text-dark">{shipment.shipment_code}</div>
                    </div>
                    <StatusBadge status={shipment.status} />
                  </div>
                  <div className="row g-3 small">
                    <InfoBox label="Judul" value={shipment.title || "-"} />
                    <InfoBox label="Pembuat" value={shipment.creator?.fullname || "-"} />
                    <InfoBox label="Dibuat" value={formatDateTime(shipment.createdAt)} />
                    <InfoBox label="Tipe" value={shipment.is_round_trip ? "Round Trip" : "One Way"} />
                    <InfoBox label="Item" value={shipment.items?.length || 0} />
                    <InfoBox label="Rute" value={shipment.routes?.length || 0} />
                    <InfoBox label="Posisi Rute" value={shipment.current_route_order || 0} />
                    <InfoBox label="Update Terakhir" value={formatDateTime(shipment.updatedAt)} />
                  </div>
                  {shipment.description && (
                    <div className="mt-3 small text-secondary">
                      <strong className="text-dark">Deskripsi: </strong>
                      {shipment.description}
                    </div>
                  )}
                </div>
              </div>
              <div className="col-12 col-lg-4">
                <div className="border rounded-4 p-4 h-100">
                  <div className="fw-bold mb-2">Driver Aktif</div>
                  {shipment.assignments?.[0]?.driver ? (
                    <div className="small text-secondary">
                      <div className="fw-semibold text-dark">
                        {shipment.assignments[0].driver.fullname}
                      </div>
                      <div>{shipment.assignments[0].driver.phone || "-"}</div>
                      <div>{shipment.assignments[0].driver.email || "-"}</div>
                    </div>
                  ) : (
                    <div className="small text-secondary">Belum ada driver yang ditugaskan.</div>
                  )}
                </div>
              </div>
            </div>

            <SectionCard title={`Barang (${shipment.items?.length || 0})`}>
              <div className="row g-3">
                {(shipment.items || []).map((item) => (
                  <div key={item.id} className="col-12 col-md-6 col-xl-4">
                    <div className="border rounded-4 p-3 h-100 bg-white">
                      <div className="fw-semibold text-dark">{item.item_name}</div>
                      <div className="small text-secondary text-capitalize">{item.item_type}</div>
                      <div className="small text-muted mt-2">{item.description || "-"}</div>
                    </div>
                  </div>
                ))}
                {(!shipment.items || shipment.items.length === 0) && (
                  <div className="col-12 text-secondary small">Tidak ada item.</div>
                )}
              </div>
            </SectionCard>

            <SectionCard title={`Rute (${shipment.routes?.length || 0})`}>
              <div className="row g-3">
                {(shipment.routes || []).map((route) => (
                  <div key={route.id} className="col-12 col-lg-6">
                    <div className="border rounded-4 p-3 h-100 bg-white">
                      <div className="d-flex justify-content-between gap-2 mb-2">
                        <div className="fw-semibold">Rute #{route.route_order}</div>
                        <StatusBadge status={route.status} />
                      </div>
                      <div className="small text-secondary">
                        Penerima: {route.recipient?.fullname || "-"}
                      </div>
                      <div className="small text-secondary">
                        Lokasi: {route.location?.name || "-"}
                      </div>
                      <div className="small text-secondary">
                        Catatan: {route.notes || "-"}
                      </div>
                    </div>
                  </div>
                ))}
                {(!shipment.routes || shipment.routes.length === 0) && (
                  <div className="col-12 text-secondary small">Tidak ada rute.</div>
                )}
              </div>
            </SectionCard>

            <SectionCard title={`Log Aktivitas (${shipment.logs?.length || 0})`}>
              <div className="d-flex flex-column gap-3">
                {(shipment.logs || []).map((log) => (
                  <div key={log.id} className="border rounded-4 p-3 bg-white">
                    <div className="d-flex justify-content-between gap-2 mb-1">
                      <div className="fw-semibold">{log.action}</div>
                      <div className="small text-secondary">{formatDateTime(log.createdAt)}</div>
                    </div>
                    <div className="small text-secondary">
                      {log.actor?.fullname || "System"} - {log.description || "-"}
                    </div>
                  </div>
                ))}
                {(!shipment.logs || shipment.logs.length === 0) && (
                  <div className="text-secondary small">Belum ada log aktivitas.</div>
                )}
              </div>
            </SectionCard>
          </div>
        )}
      </Modal.Body>
    </Modal>
  );
}

function SectionCard({ title, children }) {
  return (
    <div className="border rounded-4 p-4 bg-light">
      <div className="fw-bold mb-3">{title}</div>
      {children}
    </div>
  );
}

function InfoBox({ label, value }) {
  return (
    <div className="col-12 col-md-6 col-xl-3">
      <div className="bg-white border rounded-4 p-3 h-100">
        <div className="small text-secondary">{label}</div>
        <div className="fw-semibold text-dark">{value}</div>
      </div>
    </div>
  );
}

function AssignDriverModal({ shipment, drivers, driverId, setDriverId, show, onClose, onSubmit, isSaving }) {
  return (
    <Modal show={show} onHide={onClose} centered>
      <Modal.Header closeButton>
        <Modal.Title>Assign Driver</Modal.Title>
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
          <div className="small text-secondary mt-2">
            Driver yang tampil berasal dari endpoint driver tersedia.
          </div>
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

function StatusModal({ shipment, form, setForm, show, onClose, onSubmit, isSaving }) {
  return (
    <Modal show={show} onHide={onClose} centered>
      <Modal.Header closeButton>
        <Modal.Title>Update Status</Modal.Title>
      </Modal.Header>
      <Form onSubmit={onSubmit}>
        <Modal.Body>
          <div className="mb-3 small text-secondary">
            Perbarui status resi <strong>{shipment?.shipment_code || "-"}</strong>
          </div>
          <Form.Label className="small fw-semibold text-secondary">Status</Form.Label>
          <Form.Select value={form.status} onChange={(e) => setForm((current) => ({ ...current, status: e.target.value }))} required>
            {STATUS_OPTIONS.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </Form.Select>
          <Form.Label className="small fw-semibold text-secondary mt-3">Catatan</Form.Label>
          <Form.Control
            as="textarea"
            rows={3}
            value={form.notes}
            onChange={(e) => setForm((current) => ({ ...current, notes: e.target.value }))}
            placeholder="Catatan perubahan status"
          />
        </Modal.Body>
        <Modal.Footer>
          <button type="button" className="btn btn-light" onClick={onClose} disabled={isSaving}>
            Batal
          </button>
          <button type="submit" className="btn btn-primary fw-bold" disabled={isSaving}>
            {isSaving ? "Menyimpan..." : "Simpan"}
          </button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
}

export default function ShipmentsAdminPage() {
  const [shipments, setShipments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [detailError, setDetailError] = useState(null);
  const [detailShipment, setDetailShipment] = useState(null);
  const [showDetail, setShowDetail] = useState(false);
  const [showAssign, setShowAssign] = useState(false);
  const [showStatus, setShowStatus] = useState(false);
  const [selectedShipment, setSelectedShipment] = useState(null);
  const [availableDrivers, setAvailableDrivers] = useState([]);
  const [driverId, setDriverId] = useState("");
  const [statusForm, setStatusForm] = useState({ status: "PENDING", notes: "" });
  const [isSaving, setIsSaving] = useState(false);

  const fetchShipments = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const result = await getAllShipmentsApi();
      setShipments(Array.isArray(result.data?.shipments) ? result.data.shipments : []);
    } catch (err) {
      setError(err.response?.data?.message || "Gagal mengambil data shipment.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchShipments();
  }, [fetchShipments]);

  const openDetail = useCallback(async (shipment) => {
    setSelectedShipment(shipment);
    setDetailShipment(null);
    setDetailError(null);
    setShowDetail(true);

    try {
      const result = await getShipmentByCodeApi(shipment.shipment_code);
      setDetailShipment(result.data);
    } catch (err) {
      setDetailError(err.response?.data?.message || "Gagal mengambil detail shipment.");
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
      setError(err.response?.data?.message || "Gagal mengambil data driver tersedia.");
    }
  }, []);

  const openStatus = useCallback((shipment) => {
    setSelectedShipment(shipment);
    setStatusForm({ status: shipment.status || "PENDING", notes: "" });
    setShowStatus(true);
  }, []);

  const closeAllModals = () => {
    if (isSaving) return;
    setShowDetail(false);
    setShowAssign(false);
    setShowStatus(false);
    setSelectedShipment(null);
    setDetailShipment(null);
    setDetailError(null);
    setDriverId("");
    setStatusForm({ status: "PENDING", notes: "" });
  };

  const submitAssign = async (e) => {
    e.preventDefault();
    if (!selectedShipment) return;

    try {
      setIsSaving(true);
      setError(null);
      await assignDriverApi(selectedShipment.id, { driver_user_id: driverId });
      closeAllModals();
      await fetchShipments();
    } catch (err) {
      setError(err.response?.data?.message || "Gagal menugaskan driver.");
    } finally {
      setIsSaving(false);
    }
  };

  const submitStatus = async (e) => {
    e.preventDefault();
    if (!selectedShipment) return;

    try {
      setIsSaving(true);
      setError(null);
      await updateShipmentStatusApi(selectedShipment.id, statusForm);
      closeAllModals();
      await fetchShipments();
    } catch (err) {
      setError(err.response?.data?.message || "Gagal memperbarui status shipment.");
    } finally {
      setIsSaving(false);
    }
  };

  const columnDefs = useMemo(
    () => [
      { field: "shipment_code", headerName: "No. Resi", minWidth: 170, pinned: "left" },
      { field: "title", headerName: "Judul", minWidth: 220 },
      {
        field: "creator.fullname",
        headerName: "Pembuat",
        minWidth: 180,
        valueGetter: (params) => params.data?.creator?.fullname || "-",
      },
      {
        field: "status",
        headerName: "Status",
        minWidth: 170,
        cellRenderer: (params) => <StatusBadge status={params.value} />,
      },
      { field: "itemCount", headerName: "Barang", minWidth: 120, valueGetter: (params) => params.data?.itemCount || 0 },
      { field: "routeCount", headerName: "Rute", minWidth: 120, valueGetter: (params) => params.data?.routeCount || 0 },
      {
        field: "createdAt",
        headerName: "Tanggal",
        minWidth: 150,
        valueFormatter: (params) => formatDate(params.value),
      },
      {
        headerName: "Aksi",
        minWidth: 260,
        sortable: false,
        filter: false,
        cellRenderer: (params) => (
          <div className="d-flex gap-2 flex-wrap">
            <button type="button" className="btn btn-outline-primary btn-sm rounded-pill px-3" onClick={() => openDetail(params.data)}>
              <Eye size={14} className="me-1" /> Detail
            </button>
            <button
              type="button"
              className="btn btn-outline-success btn-sm rounded-pill px-3"
              onClick={() => openAssign(params.data)}
              disabled={params.data?.status !== "PENDING"}
            >
              <UserRoundPlus size={14} className="me-1" /> Assign
            </button>
            <button type="button" className="btn btn-outline-secondary btn-sm rounded-pill px-3" onClick={() => openStatus(params.data)}>
              <ShieldCheck size={14} className="me-1" /> Status
            </button>
          </div>
        ),
      },
    ],
    [openAssign, openDetail, openStatus],
  );

  const defaultColDef = useMemo(
    () => ({ flex: 1, sortable: true, filter: true, resizable: true }),
    [],
  );

  return (
    <AdminLayout title="Shipments">
      <div className="d-flex flex-column gap-4 h-100" style={{ minHeight: 0 }}>
        <div>
          <Breadcrumb className="mb-3">
            <Breadcrumb.Item href="/admin">Admin</Breadcrumb.Item>
            <Breadcrumb.Item active>Pengiriman</Breadcrumb.Item>
          </Breadcrumb>
          <div className="d-flex align-items-center justify-content-between gap-3 flex-wrap">
            <div className="d-flex align-items-center gap-3">
              <div
                className="d-flex align-items-center justify-content-center rounded-4 bg-primary-subtle text-primary"
                style={{ width: 48, height: 48 }}
              >
                <Package size={24} />
              </div>
              <div>
                <h1 className="fs-5 fw-bold mb-0 text-dark">Data Pengiriman</h1>
                <div className="text-secondary small">Daftar resi dari backend dengan aksi assign dan status.</div>
              </div>
            </div>
            <button className="btn btn-outline-secondary rounded-pill px-4" onClick={fetchShipments}>
              <RefreshCcw size={16} className="me-2" /> Refresh
            </button>
          </div>
        </div>

        {error && <Alert variant="danger" className="mb-0 rounded-3">{error}</Alert>}

        {isLoading ? (
          <div className="card border-0 shadow-sm rounded-4 p-5 text-center">
            <Spinner animation="border" role="status" className="mx-auto mb-3" />
            <div className="fw-semibold text-secondary">Memuat data pengiriman...</div>
          </div>
        ) : (
          <AdminGridPanel rowData={shipments} columnDefs={columnDefs} defaultColDef={defaultColDef} />
        )}

        <ShipmentDetailModal shipment={detailShipment || selectedShipment} show={showDetail} onClose={closeAllModals} />

        <AssignDriverModal
          shipment={selectedShipment}
          drivers={availableDrivers}
          driverId={driverId}
          setDriverId={setDriverId}
          show={showAssign}
          onClose={closeAllModals}
          onSubmit={submitAssign}
          isSaving={isSaving}
        />

        <StatusModal
          shipment={selectedShipment}
          form={statusForm}
          setForm={setStatusForm}
          show={showStatus}
          onClose={closeAllModals}
          onSubmit={submitStatus}
          isSaving={isSaving}
        />

        {detailError && <Alert variant="danger" className="mb-0 rounded-3">{detailError}</Alert>}
      </div>
    </AdminLayout>
  );
}