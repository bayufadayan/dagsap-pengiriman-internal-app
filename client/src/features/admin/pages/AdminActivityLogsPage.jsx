import { useMemo, useState } from "react";
import { Bell, CheckCheck, Download, History } from "lucide-react";

import AdminPageShell from "../components/AdminPageShell";
import AdminDataGrid, {
  AdminMetricCard,
  AdminToolbar,
  GhostButton,
  RowActions,
  StatusBadge,
  formatDateTime,
  humanize,
} from "../components/AdminDataGrid";
import { adminActivityLogs } from "../data/adminDummyData";

export default function AdminActivityLogsPage() {
  const [quickFilter, setQuickFilter] = useState("");

  const columnDefs = useMemo(
    () => [
      { headerName: "Tipe", field: "type", pinned: "left", cellRenderer: (params) => <StatusBadge value={params.value} label={humanize(params.value)} /> },
      { headerName: "Actor", field: "actor", minWidth: 160 },
      { headerName: "Target", field: "target", minWidth: 170 },
      { headerName: "Judul", field: "title", minWidth: 230 },
      { headerName: "Pesan", field: "message", minWidth: 380 },
      { headerName: "Read", field: "is_read", cellRenderer: (params) => <StatusBadge value={params.value ? "read" : "pending"} label={params.value ? "Read" : "Unread"} /> },
      { headerName: "Waktu", field: "created_at", valueFormatter: (params) => formatDateTime(params.value), minWidth: 190 },
      { headerName: "Aksi", field: "id", sortable: false, filter: false, floatingFilter: false, pinned: "right", cellRenderer: () => <RowActions labels={["Detail"]} /> },
    ],
    [],
  );

  return (
    <AdminPageShell
      title="Log Aktivitas"
      subtitle="Tampilan opsional dari notification_logs dan event sistem yang relevan untuk audit ringan."
    >
      <div className="row g-3 mb-4">
        <div className="col-12 col-md-4"><AdminMetricCard icon={History} label="Total Log" value={adminActivityLogs.length} helper="Aktivitas sistem" /></div>
        <div className="col-12 col-md-4"><AdminMetricCard icon={Bell} label="Unread" value={adminActivityLogs.filter((item) => !item.is_read).length} helper="Belum dibaca" tone="warning" /></div>
        <div className="col-12 col-md-4"><AdminMetricCard icon={CheckCheck} label="Read" value={adminActivityLogs.filter((item) => item.is_read).length} helper="Sudah dibaca" tone="primary" /></div>
      </div>

      <AdminToolbar searchValue={quickFilter} onSearchChange={setQuickFilter} placeholder="Cari tipe, actor, target, judul, pesan...">
        <GhostButton icon={Download}>Export Log</GhostButton>
      </AdminToolbar>

      <AdminDataGrid rowData={adminActivityLogs} columnDefs={columnDefs} quickFilterText={quickFilter} />
    </AdminPageShell>
  );
}
