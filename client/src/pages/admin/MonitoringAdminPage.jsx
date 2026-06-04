import { useMemo } from "react";
import { Form } from "react-bootstrap";
import { Activity } from "lucide-react";

import AdminLayout from "@/layouts/AdminLayout";
import AdminGridPanel from "@/components/shared/data-grid/AdminGridPanel";
import { DataState, FilterCard, PageHeader, SearchInput, StatusBadge } from "@/components/features/admin/AdminSharedComponents";

import { useAdminShipmentsQuery } from "@/hooks/queries/useAdminQueries";
import useAdminTableStore from "@/stores/adminTableStore";

import {
  ACTIVE_SHIPMENT_STATUSES,
  SHIPMENT_STATUS_OPTIONS,
  filterRowsByKeyword,
  formatDateTime,
  getDriverNameFromShipment,
  getDriverPhoneFromShipment,
  getListRows,
  getShipmentCounts,
} from "@/lib/utils/adminUtils";
import { getApiErrorMessage } from "@/lib/utils/apiError";

export default function MonitoringAdminPage() {
  const filters = useAdminTableStore((state) => state.filters.monitoring);
  const setFilter = useAdminTableStore((state) => state.setFilter);

  const shipmentsQuery = useAdminShipmentsQuery({ page: 1, limit: 100 });

  const activeRows = useMemo(() => {
    const rows = getListRows(shipmentsQuery.data, "shipments").filter((shipment) =>
      ACTIVE_SHIPMENT_STATUSES.includes(shipment.status),
    );

    const byStatus = filters.status ? rows.filter((shipment) => shipment.status === filters.status) : rows;

    return filterRowsByKeyword(byStatus, filters.q, [
      (row) => row.shipment_code,
      (row) => row.title,
      (row) => row.creator?.fullname,
      (row) => getDriverNameFromShipment(row),
    ]);
  }, [shipmentsQuery.data, filters.q, filters.status]);

  const columnDefs = useMemo(
    () => [
      { field: "shipment_code", headerName: "No. Resi", minWidth: 170 },
      { field: "title", headerName: "Judul", minWidth: 240 },
      {
        headerName: "Driver",
        minWidth: 220,
        valueGetter: (params) => {
          const name = getDriverNameFromShipment(params.data);
          const phone = getDriverPhoneFromShipment(params.data);
          return phone !== "-" ? `${name} • ${phone}` : name;
        },
      },
      { field: "status", headerName: "Status", minWidth: 180, cellRenderer: (params) => <StatusBadge status={params.value} /> },
      {
        headerName: "Progress",
        minWidth: 170,
        valueGetter: (params) => {
          const counts = getShipmentCounts(params.data);
          const current = Number(params.data?.current_route_order ?? 0);
          return `${current}/${counts.routeCount || 0} rute`;
        },
      },
      { headerName: "Pengirim", minWidth: 180, valueGetter: (params) => params.data?.creator?.fullname || "-" },
      { field: "createdAt", headerName: "Dibuat", minWidth: 170, valueFormatter: (params) => formatDateTime(params.value) },
    ],
    [],
  );

  return (
    <AdminLayout title="Monitoring">
      <div className="d-flex flex-column gap-4 h-100" style={{ minHeight: 0 }}>
        <PageHeader
          title="Monitoring Pengiriman"
          description="Pantau pengiriman aktif berdasarkan data shipment yang sudah tersedia di backend."
          icon={Activity}
          breadcrumb={[{ label: "Monitoring", active: true }]}
        />

        <FilterCard>
          <div className="row g-3">
            <div className="col-12 col-lg-8">
              <SearchInput
                value={filters.q}
                placeholder="Cari no resi, judul, driver, atau pengirim..."
                onChange={(value) => setFilter("monitoring", { q: value })}
              />
            </div>
            <div className="col-12 col-lg-4">
              <Form.Select value={filters.status} onChange={(event) => setFilter("monitoring", { status: event.target.value })}>
                {SHIPMENT_STATUS_OPTIONS.filter((option) => option.value === "" || ACTIVE_SHIPMENT_STATUSES.includes(option.value)).map((option) => (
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
          loadingText="Memuat monitoring pengiriman..."
        >
          <AdminGridPanel title="Pengiriman Aktif" description={`${activeRows.length} pengiriman sedang berjalan`} rowData={activeRows} columnDefs={columnDefs} />
        </DataState>
      </div>
    </AdminLayout>
  );
}
