import { useMemo, useState } from "react";
import { Form, Spinner } from "react-bootstrap";
import { ClipboardList, Send } from "lucide-react";

import AdminLayout from "@/layouts/AdminLayout";
import AdminGridPanel from "@/components/shared/data-grid/AdminGridPanel";
import {
  ActionButtons,
  DataState,
  FieldErrorAlert,
  FilterCard,
  FormModal,
  PageHeader,
  SearchInput,
  StatusBadge,
} from "@/components/features/admin/AdminSharedComponents";

import { useAdminShipmentsQuery, useAvailableDriversQuery } from "@/hooks/queries/useAdminQueries";
import { useAssignDriverMutation } from "@/hooks/mutations/useAdminMutations";
import useAdminTableStore from "@/stores/adminTableStore";

import { formatDateTime, getListRows, getShipmentCounts } from "@/lib/utils/adminUtils";
import { getApiErrorMessage } from "@/lib/utils/apiError";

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
    <FormModal
      show={show}
      onHide={onHide}
      title="Plotting Driver"
      onSubmit={handleSubmit}
      submitLabel="Tugaskan Driver"
      isSaving={assignMutation.isPending}
    >
      <FieldErrorAlert message={localError} />

      <div className="bg-light rounded-4 p-3 mb-4">
        <div className="small text-secondary">Resi</div>
        <div className="fs-5 fw-bold">{shipment?.shipment_code || "-"}</div>
        <div className="small text-secondary">{shipment?.title || "-"}</div>
      </div>

      <Form.Group>
        <Form.Label className="small fw-semibold text-secondary">Driver Tersedia</Form.Label>
        {driversQuery.isLoading ? (
          <div className="small text-secondary d-flex align-items-center gap-2">
            <Spinner size="sm" />
            Memuat driver tersedia...
          </div>
        ) : drivers.length === 0 ? (
          <div className="alert alert-warning small mb-0">Tidak ada driver tersedia saat ini.</div>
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

export default function AssignmentsAdminPage() {
  const filters = useAdminTableStore((state) => state.filters.assignments);
  const setFilter = useAdminTableStore((state) => state.setFilter);
  const [selectedShipment, setSelectedShipment] = useState(null);

  const shipmentsQuery = useAdminShipmentsQuery({ status: "PENDING", q: filters.q, page: 1, limit: 100 });
  const pendingShipments = getListRows(shipmentsQuery.data, "shipments");

  const columnDefs = useMemo(
    () => [
      { field: "shipment_code", headerName: "No. Resi", minWidth: 170 },
      { field: "title", headerName: "Judul Pengiriman", minWidth: 260 },
      { headerName: "Pengirim", minWidth: 190, valueGetter: (params) => params.data?.creator?.fullname || "-" },
      {
        headerName: "Barang/Rute",
        minWidth: 150,
        valueGetter: (params) => {
          const counts = getShipmentCounts(params.data);
          return `${counts.itemCount} barang • ${counts.routeCount} tujuan`;
        },
      },
      { field: "status", headerName: "Status", minWidth: 170, cellRenderer: (params) => <StatusBadge status={params.value} /> },
      { field: "createdAt", headerName: "Diajukan", minWidth: 170, valueFormatter: (params) => formatDateTime(params.value) },
      {
        headerName: "Aksi",
        pinned: "right",
        minWidth: 160,
        sortable: false,
        filter: false,
        cellRenderer: (params) => (
          <ActionButtons>
            <button type="button" className="btn btn-sm btn-primary" onClick={() => setSelectedShipment(params.data)}>
              <Send size={15} className="me-1" />
              Assign
            </button>
          </ActionButtons>
        ),
      },
    ],
    [],
  );

  return (
    <AdminLayout title="Plotting Driver">
      <div className="d-flex flex-column gap-4 h-100" style={{ minHeight: 0 }}>
        <PageHeader
          title="Plotting Driver"
          description="Daftar pengiriman berstatus PENDING yang perlu ditugaskan ke driver."
          icon={ClipboardList}
          breadcrumb={[{ label: "Plotting Driver", active: true }]}
        />

        <FilterCard>
          <SearchInput
            value={filters.q}
            placeholder="Cari no resi, judul, atau pengirim..."
            onChange={(value) => setFilter("assignments", { q: value })}
          />
        </FilterCard>

        <DataState
          isLoading={shipmentsQuery.isLoading}
          error={shipmentsQuery.error ? getApiErrorMessage(shipmentsQuery.error) : null}
          loadingText="Memuat pengiriman yang menunggu plotting..."
        >
          <AdminGridPanel
            title="Pengiriman Menunggu Driver"
            description={`${pendingShipments.length} pengiriman perlu diplotting`}
            rowData={pendingShipments}
            columnDefs={columnDefs}
          />
        </DataState>

        <AssignDriverModal show={Boolean(selectedShipment)} shipment={selectedShipment} onHide={() => setSelectedShipment(null)} />
      </div>
    </AdminLayout>
  );
}
