import { useMemo, useState } from "react";
import { Download, Package, PackageCheck, Plus, RotateCcw } from "lucide-react";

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
import { adminShipments } from "../data/adminDummyData";

export default function AdminShipmentsPage() {
  const [quickFilter, setQuickFilter] = useState("");

  const columnDefs = useMemo(
    () => [
      { headerName: "Kode Kiriman", field: "code", pinned: "left", minWidth: 170 },
      { headerName: "Pengirim", field: "sender_name", minWidth: 170 },
      { headerName: "Penerima", field: "recipient_name", minWidth: 170 },
      { headerName: "Asal", field: "origin_location", minWidth: 170 },
      { headerName: "Tujuan", field: "destination_location", minWidth: 170 },
      { headerName: "Lokasi Saat Ini", field: "current_location", minWidth: 170 },
      { headerName: "Box Saat Ini", field: "current_box", valueFormatter: (params) => params.value || "Belum masuk box", minWidth: 200 },
      { headerName: "Trip Driver", field: "current_driver_trip", valueFormatter: (params) => params.value || "-", minWidth: 180 },
      { headerName: "Status", field: "status", cellRenderer: (params) => <StatusBadge value={params.value} /> },
      { headerName: "Round Trip", field: "is_round_trip", cellRenderer: (params) => <StatusBadge value={params.value ? "returning" : "pending"} label={params.value ? "Ya" : "Tidak"} /> },
      { headerName: "Jumlah Item", field: "item_count", type: "rightAligned" },
      { headerName: "Dibuat", field: "created_at", valueFormatter: (params) => formatDateTime(params.value), minWidth: 180 },
      { headerName: "Selesai", field: "completed_at", valueFormatter: (params) => formatDateTime(params.value), minWidth: 180 },
      { headerName: "Aksi", field: "id", sortable: false, filter: false, floatingFilter: false, pinned: "right", cellRenderer: () => <RowActions labels={["Detail", "Lacak"]} /> },
    ],
    [],
  );

  const activeCount = adminShipments.filter((item) => !["completed", "confirmed", "cancelled"].includes(item.status)).length;
  const doneCount = adminShipments.filter((item) => ["completed", "confirmed"].includes(item.status)).length;
  const returnCount = adminShipments.filter((item) => item.is_round_trip || ["return_requested", "returning"].includes(item.status)).length;

  return (
    <AdminPageShell
      title="Manajemen Kiriman"
      subtitle="Pantau shipment dari pembuatan, masuk box, trip driver, sampai confirmed/completed."
      actions={<PrimaryButton icon={Plus}>Tambah Kiriman</PrimaryButton>}
    >
      <div className="row g-3 mb-4">
        <div className="col-12 col-md-4"><AdminMetricCard icon={Package} label="Kiriman Aktif" value={activeCount} helper="Belum selesai" tone="primary" /></div>
        <div className="col-12 col-md-4"><AdminMetricCard icon={PackageCheck} label="Selesai" value={doneCount} helper="Confirmed/completed" /></div>
        <div className="col-12 col-md-4"><AdminMetricCard icon={RotateCcw} label="Round Trip / Retur" value={returnCount} helper="Kiriman balik terkait" tone="warning" /></div>
      </div>

      <AdminToolbar searchValue={quickFilter} onSearchChange={setQuickFilter} placeholder="Cari kode, pengirim, penerima, lokasi, status...">
        <GhostButton icon={Download}>Export</GhostButton>
      </AdminToolbar>

      <AdminDataGrid rowData={adminShipments} columnDefs={columnDefs} quickFilterText={quickFilter} />
    </AdminPageShell>
  );
}
