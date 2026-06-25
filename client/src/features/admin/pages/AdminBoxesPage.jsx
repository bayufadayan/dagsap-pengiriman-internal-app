import { useMemo, useState } from "react";
import { Box, Boxes, Download, Package, Plus } from "lucide-react";

import AdminPageShell from "../components/AdminPageShell";
import AdminDataGrid, {
  AdminMetricCard,
  AdminToolbar,
  GhostButton,
  PrimaryButton,
  RowActions,
  StatusBadge,
  formatDate,
  formatDateTime,
} from "../components/AdminDataGrid";
import { adminBoxes } from "../data/adminDummyData";

export default function AdminBoxesPage() {
  const [quickFilter, setQuickFilter] = useState("");

  const columnDefs = useMemo(
    () => [
      { headerName: "Kode Box", field: "code", pinned: "left", minWidth: 220 },
      { headerName: "Lokasi Asal", field: "location", pinned: "left", minWidth: 180 },
      { headerName: "Tanggal Box", field: "box_date", valueFormatter: (params) => formatDate(params.value), minWidth: 160 },
      { headerName: "Status", field: "status", cellRenderer: (params) => <StatusBadge value={params.value} /> },
      { headerName: "Jumlah Shipment", field: "shipment_count", type: "rightAligned", minWidth: 160 },
      { headerName: "Dikunci", field: "locked_at", valueFormatter: (params) => formatDateTime(params.value), minWidth: 180 },
      { headerName: "Dipickup", field: "picked_up_at", valueFormatter: (params) => formatDateTime(params.value), minWidth: 180 },
      { headerName: "Selesai", field: "completed_at", valueFormatter: (params) => formatDateTime(params.value), minWidth: 180 },
      { headerName: "Catatan", field: "notes", minWidth: 220 },
      { headerName: "Aksi", field: "id", sortable: false, filter: false, floatingFilter: false, pinned: "right", cellRenderer: () => <RowActions labels={["Detail", "QR"]} /> },
    ],
    [],
  );

  return (
    <AdminPageShell
      title="Manajemen Box"
      subtitle="Pantau box harian per lokasi, status lock, pickup, dan isi shipment."
      actions={<PrimaryButton icon={Plus}>Buat Box</PrimaryButton>}
    >
      <div className="row g-3 mb-4">
        <div className="col-12 col-md-4"><AdminMetricCard icon={Boxes} label="Total Box" value={adminBoxes.length} helper="Semua box operasional" /></div>
        <div className="col-12 col-md-4"><AdminMetricCard icon={Box} label="Box Open" value={adminBoxes.filter((item) => item.status === "open").length} helper="Masih bisa diisi" tone="warning" /></div>
        <div className="col-12 col-md-4"><AdminMetricCard icon={Package} label="Total Shipment" value={adminBoxes.reduce((sum, item) => sum + item.shipment_count, 0)} helper="Di seluruh box dummy" tone="primary" /></div>
      </div>

      <AdminToolbar searchValue={quickFilter} onSearchChange={setQuickFilter} placeholder="Cari kode box, lokasi, status, catatan...">
        <GhostButton icon={Download}>Export</GhostButton>
      </AdminToolbar>

      <AdminDataGrid rowData={adminBoxes} columnDefs={columnDefs} quickFilterText={quickFilter} />
    </AdminPageShell>
  );
}
