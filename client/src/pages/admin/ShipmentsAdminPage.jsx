import { useMemo, useState } from "react";
import { Alert, Form, Spinner } from "react-bootstrap";
import { Eye, Package, Send, Trash2 } from "lucide-react";

import AdminLayout from "@/layouts/AdminLayout";
import AdminGridPanel from "@/components/shared/data-grid/AdminGridPanel";
import {
  ActionButtons,
  ConfirmDialog,
  DataState,
  FieldErrorAlert,
  FilterCard,
  FormModal,
  PageHeader,
  SearchInput,
  StatusBadge,
} from "@/components/features/admin/AdminSharedComponents";

import { useAdminShipmentDetailQuery, useAdminShipmentsQuery, useAvailableDriversQuery } from "@/hooks/queries/useAdminQueries";
import { useAssignDriverMutation, useCancelAdminShipmentMutation } from "@/hooks/mutations/useAdminMutations";
import useAdminTableStore from "@/stores/adminTableStore";

import {
  SHIPMENT_STATUS_OPTIONS,
  formatDateTime,
  formatLocation,
  getDriverNameFromShipment,
  getListRows,
  getPagination,
  getShipmentCounts,
  isShipmentAssignable,
  isShipmentCancelable,
} from "@/lib/utils/adminUtils";
import { getApiErrorMessage } from "@/lib/utils/apiError";

function ShipmentDetailModal({ show, shipmentId, onHide }) {
  const detailQuery = useAdminShipmentDetailQuery(shipmentId, { enabled: show && Boolean(shipmentId) });
  const shipment = detailQuery.data?.data;

  return (
    <FormModal show={show} onHide={onHide} title="Detail Pengiriman" submitLabel="Tutup" onSubmit={(event) => event.preventDefault()} size="xl">
      {detailQuery.isLoading ? (
        <div className="text-center py-5">
          <Spinner animation="border" className="mb-3" />
          <div className="small text-secondary">Memuat detail pengiriman...</div>
        </div>
      ) : detailQuery.error ? (
        <Alert variant="danger">{getApiErrorMessage(detailQuery.error)}</Alert>
      ) : (
        <div className="d-flex flex-column gap-4">
          <div className="bg-light rounded-4 p-3">
            <div className="d-flex align-items-start justify-content-between gap-3 flex-wrap">
              <div>
                <div className="small text-secondary">No. Resi</div>
                <div className="fs-5 fw-bold">{shipment?.shipment_code}</div>
                <div className="text-secondary">{shipment?.title}</div>
              </div>
              <StatusBadge status={shipment?.status} />
            </div>

            <div className="row g-3 mt-2">
              <div className="col-12 col-md-4">
                <div className="small text-secondary">Pengirim</div>
                <div className="fw-semibold">{shipment?.creator?.fullname || "-"}</div>
              </div>
              <div className="col-12 col-md-4">
                <div className="small text-secondary">Dibuat</div>
                <div className="fw-semibold">{formatDateTime(shipment?.createdAt)}</div>
              </div>
              <div className="col-12 col-md-4">
                <div className="small text-secondary">Round Trip</div>
                <div className="fw-semibold">{shipment?.is_round_trip ? "Ya" : "Tidak"}</div>
              </div>
            </div>
          </div>

          <div className="row g-4">
            <div className="col-12 col-lg-6">
              <h3 className="h6 fw-bold mb-3">Barang</h3>
              <div className="border rounded-4 overflow-hidden">
                {(shipment?.items ?? []).map((item) => (
                  <div key={item.id} className="p-3 border-bottom">
                    <div className="fw-semibold">{item.item_name}</div>
                    <div className="small text-secondary">
                      {item.item_code || "-"} • {item.item_type} • {item.status}
                    </div>
                  </div>
                ))}
                {(shipment?.items ?? []).length === 0 && <div className="p-3 small text-secondary">Tidak ada barang.</div>}
              </div>
            </div>

            <div className="col-12 col-lg-6">
              <h3 className="h6 fw-bold mb-3">Rute</h3>
              <div className="border rounded-4 overflow-hidden">
                {(shipment?.routes ?? []).map((route) => (
                  <div key={route.id} className="p-3 border-bottom">
                    <div className="d-flex align-items-start justify-content-between gap-3">
                      <div>
                        <div className="fw-semibold">
                          #{route.route_order} {formatLocation(route.location)}
                        </div>
                        <div className="small text-secondary">Penerima: {route.recipient?.fullname || "-"}</div>
                      </div>
                      <StatusBadge status={route.status} />
                    </div>
                  </div>
                ))}
                {(shipment?.routes ?? []).length === 0 && <div className="p-3 small text-secondary">Tidak ada rute.</div>}
              </div>
            </div>
          </div>

          <div>
            <h3 className="h6 fw-bold mb-3">Log Aktivitas</h3>
            <div className="border rounded-4 overflow-hidden">
              {(shipment?.logs ?? []).map((log) => (
                <div key={log.id} className="p-3 border-bottom">
                  <div className="fw-semibold">{log.description || log.action}</div>
                  <div className="small text-secondary">
                    {log.actor?.fullname || "Sistem"} • {formatDateTime(log.createdAt)}
                  </div>
                </div>
              ))}
              {(shipment?.logs ?? []).length === 0 && <div className="p-3 small text-secondary">Belum ada log.</div>}
            </div>
          </div>
        </div>
      )}
    </FormModal>
  );
}

function AssignDriverModal({ show, shipment, onHide }) {
  const [driverUserId, setDriverUserId] = useState("");
  const [localError, setLocalError] = useState("");

  const driversQuery = useAvailableDriversQuery({ enabled: show });
  const drivers = driversQuery.data?.data ?? [];

  const assignMutation = useAssignDriverMutation({
    onSuccess: () => {
      setDriverUserId("");
      setLocalError("");
      onHide();
    },
    onError: (error) => setLocalError(getApiErrorMessage(error, "Gagal menugaskan driver.")),
  });

  function handleSubmit(event) {
    event.preventDefault();

    if (!driverUserId) {
      setLocalError("Pilih driver terlebih dahulu.");
      return;
    }

    assignMutation.mutate({ shipmentId: shipment?.id, driverUserId });
  }

  return (
    <FormModal show={show} onHide={onHide} title="Tugaskan Driver" onSubmit={handleSubmit} submitLabel="Tugaskan" isSaving={assignMutation.isPending}>
      <FieldErrorAlert message={localError} />

      <div className="bg-light rounded-4 p-3 mb-4">
        <div className="small text-secondary">Pengiriman</div>
        <div className="fw-bold">{shipment?.shipment_code}</div>
        <div className="small text-secondary">{shipment?.title}</div>
      </div>

      <Form.Group>
        <Form.Label className="small fw-semibold text-secondary">Driver Tersedia</Form.Label>
        {driversQuery.isLoading ? (
          <div className="small text-secondary d-flex align-items-center gap-2">
            <Spinner size="sm" />
            Memuat driver...
          </div>
        ) : (
          <Form.Select value={driverUserId} onChange={(event) => setDriverUserId(event.target.value)} required>
            <option value="">-- Pilih driver --</option>
            {drivers.map((driver) => (
              <option key={driver.id} value={driver.id}>
                {driver.fullname} • {driver.phone || driver.email || "-"}
              </option>
            ))}
          </Form.Select>
        )}
      </Form.Group>
    </FormModal>
  );
}

export default function ShipmentsAdminPage() {
  const filters = useAdminTableStore((state) => state.filters.shipments);
  const setFilter = useAdminTableStore((state) => state.setFilter);

  const [selectedShipment, setSelectedShipment] = useState(null);
  const [modalMode, setModalMode] = useState(null);

  const shipmentsQuery = useAdminShipmentsQuery({
    q: filters.q,
    status: filters.status,
    page: filters.page,
    limit: filters.limit,
  });

  const rows = getListRows(shipmentsQuery.data, "shipments");
  const pagination = getPagination(shipmentsQuery.data);

  const cancelMutation = useCancelAdminShipmentMutation({
    onSuccess: () => {
      setSelectedShipment(null);
      setModalMode(null);
    },
  });

  const columnDefs = useMemo(
    () => [
      { field: "shipment_code", headerName: "No. Resi", minWidth: 170 },
      { field: "title", headerName: "Judul", minWidth: 240 },
      { headerName: "Pengirim", minWidth: 180, valueGetter: (params) => params.data?.creator?.fullname || "-" },
      { headerName: "Driver", minWidth: 180, valueGetter: (params) => getDriverNameFromShipment(params.data) },
      {
        headerName: "Barang/Rute",
        minWidth: 130,
        valueGetter: (params) => {
          const counts = getShipmentCounts(params.data);
          return `${counts.itemCount} barang • ${counts.routeCount} rute`;
        },
      },
      { field: "status", headerName: "Status", minWidth: 170, cellRenderer: (params) => <StatusBadge status={params.value} /> },
      { field: "createdAt", headerName: "Dibuat", minWidth: 170, valueFormatter: (params) => formatDateTime(params.value) },
      {
        headerName: "Aksi",
        pinned: "right",
        minWidth: 245,
        sortable: false,
        filter: false,
        cellRenderer: (params) => (
          <ActionButtons>
            <button
              type="button"
              className="btn btn-sm btn-light border"
              onClick={() => {
                setSelectedShipment(params.data);
                setModalMode("detail");
              }}
            >
              <Eye size={15} className="me-1" />
              Detail
            </button>

            {isShipmentAssignable(params.data) && (
              <button
                type="button"
                className="btn btn-sm btn-primary"
                onClick={() => {
                  setSelectedShipment(params.data);
                  setModalMode("assign");
                }}
              >
                <Send size={15} className="me-1" />
                Assign
              </button>
            )}

            {isShipmentCancelable(params.data) && (
              <button
                type="button"
                className="btn btn-sm btn-outline-danger"
                onClick={() => {
                  setSelectedShipment(params.data);
                  setModalMode("cancel");
                }}
              >
                <Trash2 size={15} />
              </button>
            )}
          </ActionButtons>
        ),
      },
    ],
    [],
  );

  return (
    <AdminLayout title="Pengiriman">
      <div className="d-flex flex-column gap-4 h-100" style={{ minHeight: 0 }}>
        <PageHeader
          title="Semua Pengiriman"
          description="Kelola daftar pengiriman, detail resi, plotting driver, dan pembatalan."
          icon={Package}
          breadcrumb={[{ label: "Pengiriman", active: true }]}
        />

        <FilterCard>
          <div className="row g-3">
            <div className="col-12 col-lg-8">
              <SearchInput
                value={filters.q}
                placeholder="Cari no resi, judul, atau pengirim..."
                onChange={(value) => setFilter("shipments", { q: value, page: 1 })}
              />
            </div>
            <div className="col-12 col-lg-4">
              <Form.Select value={filters.status} onChange={(event) => setFilter("shipments", { status: event.target.value, page: 1 })}>
                {SHIPMENT_STATUS_OPTIONS.map((option) => (
                  <option key={option.label} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </Form.Select>
            </div>
          </div>
        </FilterCard>

        <DataState
          isLoading={shipmentsQuery.isLoading}
          error={shipmentsQuery.error ? getApiErrorMessage(shipmentsQuery.error) : null}
          loadingText="Memuat data pengiriman..."
        >
          <AdminGridPanel
            title="Data Pengiriman"
            description={`${pagination?.totalItems ?? rows.length} data ditemukan`}
            rowData={rows}
            columnDefs={columnDefs}
          />
        </DataState>

        <ShipmentDetailModal show={modalMode === "detail"} shipmentId={selectedShipment?.id} onHide={() => setModalMode(null)} />
        <AssignDriverModal show={modalMode === "assign"} shipment={selectedShipment} onHide={() => setModalMode(null)} />

        <ConfirmDialog
          show={modalMode === "cancel"}
          title="Batalkan Pengiriman"
          description={`Yakin ingin membatalkan ${selectedShipment?.shipment_code || "pengiriman ini"}?`}
          confirmLabel="Batalkan"
          isLoading={cancelMutation.isPending}
          onCancel={() => setModalMode(null)}
          onConfirm={() => cancelMutation.mutate({ shipmentId: selectedShipment?.id, reason: "Dibatalkan oleh admin" })}
        />
      </div>
    </AdminLayout>
  );
}
