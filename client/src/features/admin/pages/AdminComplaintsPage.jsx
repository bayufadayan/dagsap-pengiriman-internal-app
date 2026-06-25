import { useMemo, useState } from "react";
import { AlertCircle, CheckCircle2, Download, Plus, UserRoundCheck } from "lucide-react";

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
import { adminComplaints } from "../data/adminDummyData";

export default function AdminComplaintsPage() {
  const [quickFilter, setQuickFilter] = useState("");

  const columnDefs = useMemo(
    () => [
      { headerName: "Shipment", field: "shipment_code", pinned: "left", minWidth: 180 },
      { headerName: "Pelapor", field: "reported_by", minWidth: 170 },
      { headerName: "Ditugaskan Ke", field: "assigned_to", valueFormatter: (params) => params.value || "Belum ditugaskan", minWidth: 180 },
      { headerName: "Deskripsi", field: "description", minWidth: 360 },
      { headerName: "Status", field: "status", cellRenderer: (params) => <StatusBadge value={params.value} /> },
      { headerName: "Catatan Resolusi", field: "resolution_note", valueFormatter: (params) => params.value || "-", minWidth: 280 },
      { headerName: "Resolved At", field: "resolved_at", valueFormatter: (params) => formatDateTime(params.value), minWidth: 180 },
      { headerName: "Closed At", field: "closed_at", valueFormatter: (params) => formatDateTime(params.value), minWidth: 180 },
      { headerName: "Dibuat", field: "created_at", valueFormatter: (params) => formatDateTime(params.value), minWidth: 180 },
      { headerName: "Aksi", field: "id", sortable: false, filter: false, floatingFilter: false, pinned: "right", cellRenderer: () => <RowActions labels={["Detail", "Assign"]} /> },
    ],
    [],
  );

  const openCount = adminComplaints.filter((item) => ["open", "in_review"].includes(item.status)).length;
  const resolvedCount = adminComplaints.filter((item) => ["resolved", "closed"].includes(item.status)).length;
  const assignedCount = adminComplaints.filter((item) => item.assigned_to).length;

  return (
    <AdminPageShell
      title="Manajemen Komplain"
      subtitle="Kelola complaint berdasarkan shipment, pelapor, PIC/admin assigned, dan status penyelesaian."
      actions={<PrimaryButton icon={Plus}>Catat Komplain</PrimaryButton>}
    >
      <div className="row g-3 mb-4">
        <div className="col-12 col-md-4"><AdminMetricCard icon={AlertCircle} label="Perlu Review" value={openCount} helper="Open dan in review" tone="danger" /></div>
        <div className="col-12 col-md-4"><AdminMetricCard icon={UserRoundCheck} label="Sudah Assigned" value={assignedCount} helper="Ada PIC/admin handling" tone="primary" /></div>
        <div className="col-12 col-md-4"><AdminMetricCard icon={CheckCircle2} label="Resolved/Closed" value={resolvedCount} helper="Komplain selesai ditangani" /></div>
      </div>

      <AdminToolbar searchValue={quickFilter} onSearchChange={setQuickFilter} placeholder="Cari shipment, pelapor, PIC, deskripsi, status...">
        <GhostButton icon={Download}>Export</GhostButton>
      </AdminToolbar>

      <AdminDataGrid rowData={adminComplaints} columnDefs={columnDefs} quickFilterText={quickFilter} />
    </AdminPageShell>
  );
}
