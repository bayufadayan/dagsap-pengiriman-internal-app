import { useMemo } from "react";
import { Truck } from "lucide-react";

import AdminLayout from "@/layouts/AdminLayout";
import AdminGridPanel from "@/components/shared/data-grid/AdminGridPanel";
import { DataState, PageHeader, StatusBadge } from "@/components/features/admin/AdminSharedComponents";

import { useAdminUsersQuery } from "@/hooks/queries/useAdminQueries";
import { formatDate, formatDefaultLocation, formatUserPosition, getListRows } from "@/lib/utils/adminUtils";
import { getApiErrorMessage } from "@/lib/utils/apiError";

export default function DriversAdminPage() {
  const driversQuery = useAdminUsersQuery({ role: "DRIVER" });
  const rows = getListRows(driversQuery.data, "users");

  const columnDefs = useMemo(
    () => [
      { field: "employee_id", headerName: "ID Pegawai", minWidth: 140 },
      { field: "fullname", headerName: "Nama Driver", minWidth: 220 },
      { field: "email", headerName: "Email", minWidth: 220 },
      { field: "phone", headerName: "Telepon", minWidth: 160 },
      { field: "role", headerName: "Role", minWidth: 120, cellRenderer: (params) => <StatusBadge status={params.value} /> },
      { headerName: "Posisi", minWidth: 220, valueGetter: (params) => formatUserPosition(params.data) },
      { headerName: "Lokasi Default", minWidth: 220, valueGetter: (params) => formatDefaultLocation(params.data) },
      { field: "createdAt", headerName: "Terdaftar", minWidth: 150, valueFormatter: (params) => formatDate(params.value) },
    ],
    [],
  );

  return (
    <AdminLayout title="Driver">
      <div className="d-flex flex-column gap-4 h-100" style={{ minHeight: 0 }}>
        <PageHeader
          title="Data Driver"
          description="Lihat daftar driver. Untuk tambah/edit driver, gunakan menu Pengguna lalu pilih role DRIVER."
          icon={Truck}
          breadcrumb={[{ label: "Driver", active: true }]}
        />

        <DataState
          isLoading={driversQuery.isLoading}
          error={driversQuery.error ? getApiErrorMessage(driversQuery.error) : null}
          loadingText="Memuat data driver..."
        >
          <AdminGridPanel title="Driver Terdaftar" description={`${rows.length} driver terdaftar`} rowData={rows} columnDefs={columnDefs} />
        </DataState>
      </div>
    </AdminLayout>
  );
}
