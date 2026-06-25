import { useMemo, useState } from "react";
import { Building2, Download, Factory, MapPin, Plus } from "lucide-react";

import AdminPageShell from "../components/AdminPageShell";
import AdminDataGrid, {
  AdminMetricCard,
  AdminToolbar,
  GhostButton,
  PrimaryButton,
  RowActions,
  StatusBadge,
  formatDateTime,
  humanize,
} from "../components/AdminDataGrid";
import { adminLocations } from "../data/adminDummyData";

export default function AdminLocationsPage() {
  const [quickFilter, setQuickFilter] = useState("");

  const columnDefs = useMemo(
    () => [
      { headerName: "Kode Lokasi", field: "code", pinned: "left", minWidth: 150 },
      { headerName: "Nama Lokasi", field: "name", pinned: "left", minWidth: 200 },
      { headerName: "Tipe", field: "type", cellRenderer: (params) => <StatusBadge value={params.value} label={humanize(params.value)} /> },
      { headerName: "Alamat", field: "address", minWidth: 260 },
      { headerName: "Telepon", field: "phone" },
      { headerName: "Status", field: "is_active", cellRenderer: (params) => <StatusBadge value={params.value ? "active" : "inactive"} label={params.value ? "Aktif" : "Nonaktif"} /> },
      { headerName: "Dibuat", field: "created_at", valueFormatter: (params) => formatDateTime(params.value), minWidth: 180 },
      { headerName: "Aksi", field: "id", sortable: false, filter: false, floatingFilter: false, pinned: "right", cellRenderer: () => <RowActions /> },
    ],
    [],
  );

  return (
    <AdminPageShell
      title="Manajemen Lokasi"
      subtitle="Data locations untuk asal, tujuan, lokasi kerja user, dan lokasi operasional box."
      actions={<PrimaryButton icon={Plus}>Tambah Lokasi</PrimaryButton>}
    >
      <div className="row g-3 mb-4">
        <div className="col-12 col-md-4"><AdminMetricCard icon={MapPin} label="Total Lokasi" value={adminLocations.length} helper="Semua tipe lokasi" /></div>
        <div className="col-12 col-md-4"><AdminMetricCard icon={Building2} label="Office" value={adminLocations.filter((item) => item.type === "office").length} helper="Lokasi kantor" /></div>
        <div className="col-12 col-md-4"><AdminMetricCard icon={Factory} label="Factory" value={adminLocations.filter((item) => item.type === "factory").length} helper="Lokasi pabrik" tone="primary" /></div>
      </div>

      <AdminToolbar searchValue={quickFilter} onSearchChange={setQuickFilter} placeholder="Cari kode, nama, tipe, alamat...">
        <GhostButton icon={Download}>Export</GhostButton>
      </AdminToolbar>

      <AdminDataGrid rowData={adminLocations} columnDefs={columnDefs} quickFilterText={quickFilter} />
    </AdminPageShell>
  );
}
