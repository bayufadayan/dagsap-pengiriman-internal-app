import { useMemo, useState } from "react";
import { CheckCircle2, Download, RotateCcw, Truck } from "lucide-react";

import AdminPageShell from "../components/AdminPageShell";
import AdminDataGrid, {
  AdminMetricCard,
  AdminToolbar,
  GhostButton,
  RowActions,
  StatusBadge,
  formatDateTime,
} from "../components/AdminDataGrid";
import { adminReturns } from "../data/adminDummyData";

export default function AdminReturnsPage() {
  const [quickFilter, setQuickFilter] = useState("");

  const columnDefs = useMemo(
    () => [
      { headerName: "Kode Retur", field: "shipment_code", pinned: "left", minWidth: 190 },
      { headerName: "Parent Shipment", field: "parent_shipment_code", minWidth: 190 },
      { headerName: "Pengirim", field: "sender_name", minWidth: 170 },
      { headerName: "Penerima", field: "recipient_name", minWidth: 170 },
      { headerName: "Asal", field: "origin_location", minWidth: 170 },
      { headerName: "Tujuan", field: "destination_location", minWidth: 170 },
      { headerName: "Status", field: "status", cellRenderer: (params) => <StatusBadge value={params.value} /> },
      { headerName: "Alasan", field: "reason", minWidth: 280 },
      { headerName: "Diminta", field: "requested_at", valueFormatter: (params) => formatDateTime(params.value), minWidth: 180 },
      { headerName: "Selesai", field: "completed_at", valueFormatter: (params) => formatDateTime(params.value), minWidth: 180 },
      { headerName: "Aksi", field: "id", sortable: false, filter: false, floatingFilter: false, pinned: "right", cellRenderer: () => <RowActions labels={["Detail", "Lacak"]} /> },
    ],
    [],
  );

  return (
    <AdminPageShell
      title="Manajemen Retur"
      subtitle="Retur tidak memakai tabel terpisah; halaman ini memvisualkan shipment berstatus return_requested/returning dan round trip."
    >
      <div className="row g-3 mb-4">
        <div className="col-12 col-md-4"><AdminMetricCard icon={RotateCcw} label="Total Retur" value={adminReturns.length} helper="Berdasarkan shipment balik" tone="warning" /></div>
        <div className="col-12 col-md-4"><AdminMetricCard icon={Truck} label="Sedang Kembali" value={adminReturns.filter((item) => item.status === "returning").length} helper="Dalam proses delivery balik" tone="primary" /></div>
        <div className="col-12 col-md-4"><AdminMetricCard icon={CheckCircle2} label="Retur Selesai" value={adminReturns.filter((item) => item.status === "completed").length} helper="Sudah completed" /></div>
      </div>

      <AdminToolbar searchValue={quickFilter} onSearchChange={setQuickFilter} placeholder="Cari kode retur, parent, lokasi, alasan, status...">
        <GhostButton icon={Download}>Export</GhostButton>
      </AdminToolbar>

      <AdminDataGrid rowData={adminReturns} columnDefs={columnDefs} quickFilterText={quickFilter} />
    </AdminPageShell>
  );
}
