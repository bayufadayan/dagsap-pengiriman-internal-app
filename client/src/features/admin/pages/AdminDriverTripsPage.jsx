import { useMemo, useState } from "react";
import { Download, Plus, Route, Timer, Truck } from "lucide-react";

import AdminPageShell from "../components/AdminPageShell";
import AdminDataGrid, {
  AdminMetricCard,
  AdminToolbar,
  GhostButton,
  PrimaryButton,
  RowActions,
  StatusBadge,
  formatDateTime,
} from "../components/AdminDataGrid";
import { adminDriverTrips } from "../data/adminDummyData";

export default function AdminDriverTripsPage() {
  const [quickFilter, setQuickFilter] = useState("");

  const columnDefs = useMemo(
    () => [
      { headerName: "Kode Trip", field: "code", pinned: "left", minWidth: 180 },
      { headerName: "Driver", field: "driver_name", pinned: "left", minWidth: 170 },
      { headerName: "Box", field: "box_code", minWidth: 210 },
      { headerName: "Dari", field: "from_location", minWidth: 170 },
      { headerName: "Ke", field: "to_location", valueFormatter: (params) => params.value || "Belum ditentukan", minWidth: 170 },
      { headerName: "Status", field: "status", cellRenderer: (params) => <StatusBadge value={params.value} /> },
      { headerName: "Shipment", field: "shipment_count", type: "rightAligned" },
      { headerName: "Berangkat", field: "departed_at", valueFormatter: (params) => formatDateTime(params.value), minWidth: 180 },
      { headerName: "Tiba", field: "arrived_at", valueFormatter: (params) => formatDateTime(params.value), minWidth: 180 },
      { headerName: "Selesai", field: "completed_at", valueFormatter: (params) => formatDateTime(params.value), minWidth: 180 },
      { headerName: "Catatan", field: "notes", minWidth: 200 },
      { headerName: "Aksi", field: "id", sortable: false, filter: false, floatingFilter: false, pinned: "right", cellRenderer: () => <RowActions labels={["Detail", "Track"]} /> },
    ],
    [],
  );

  const activeTrips = adminDriverTrips.filter((item) => ["preparing", "departed", "arrived"].includes(item.status));

  return (
    <AdminPageShell
      title="Manajemen Trip Driver"
      subtitle="Kelola perjalanan driver yang membawa box dari satu lokasi ke lokasi lain."
      actions={<PrimaryButton icon={Plus}>Buat Trip</PrimaryButton>}
    >
      <div className="row g-3 mb-4">
        <div className="col-12 col-md-4"><AdminMetricCard icon={Route} label="Total Trip" value={adminDriverTrips.length} helper="Semua perjalanan driver" /></div>
        <div className="col-12 col-md-4"><AdminMetricCard icon={Truck} label="Trip Aktif" value={activeTrips.length} helper="Preparing/departed/arrived" tone="primary" /></div>
        <div className="col-12 col-md-4"><AdminMetricCard icon={Timer} label="Selesai" value={adminDriverTrips.filter((item) => item.status === "completed").length} helper="Completed trip" /></div>
      </div>

      <AdminToolbar searchValue={quickFilter} onSearchChange={setQuickFilter} placeholder="Cari trip, driver, box, lokasi, status...">
        <GhostButton icon={Download}>Export</GhostButton>
      </AdminToolbar>

      <AdminDataGrid rowData={adminDriverTrips} columnDefs={columnDefs} quickFilterText={quickFilter} />
    </AdminPageShell>
  );
}
