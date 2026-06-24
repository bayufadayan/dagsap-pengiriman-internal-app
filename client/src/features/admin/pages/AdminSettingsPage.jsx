import { useMemo, useState } from "react";
import { Database, Download, Settings, ShieldCheck } from "lucide-react";

import AdminPageShell from "../components/AdminPageShell";
import AdminDataGrid, {
  AdminMetricCard,
  AdminToolbar,
  GhostButton,
  RowActions,
  StatusBadge,
} from "../components/AdminDataGrid";
import { adminSystemSettings } from "../data/adminDummyData";

export default function AdminSettingsPage() {
  const [quickFilter, setQuickFilter] = useState("");

  const columnDefs = useMemo(
    () => [
      { headerName: "Area", field: "area", pinned: "left", minWidth: 190 },
      { headerName: "Key", field: "key", pinned: "left", minWidth: 210 },
      { headerName: "Value", field: "value", minWidth: 520 },
      { headerName: "Status", field: "status", cellRenderer: (params) => <StatusBadge value={params.value} /> },
      { headerName: "Catatan", field: "notes", minWidth: 300 },
      { headerName: "Aksi", field: "id", sortable: false, filter: false, floatingFilter: false, pinned: "right", cellRenderer: () => <RowActions labels={["Detail"]} /> },
    ],
    [],
  );

  return (
    <AdminPageShell
      title="Pengaturan Sistem"
      subtitle="Halaman opsional untuk membaca konfigurasi utama UI yang mengikuti enum/status backend."
    >
      <div className="row g-3 mb-4">
        <div className="col-12 col-md-4"><AdminMetricCard icon={Settings} label="Konfigurasi" value={adminSystemSettings.length} helper="Enum/status penting" /></div>
        <div className="col-12 col-md-4"><AdminMetricCard icon={ShieldCheck} label="Status Aktif" value={adminSystemSettings.filter((item) => item.status === "active").length} helper="Terpakai di UI" tone="primary" /></div>
        <div className="col-12 col-md-4"><AdminMetricCard icon={Database} label="Sumber" value="Backend" helper="Mengikuti enums.constants.js" /></div>
      </div>

      <AdminToolbar searchValue={quickFilter} onSearchChange={setQuickFilter} placeholder="Cari area, key, value, catatan...">
        <GhostButton icon={Download}>Export Setting</GhostButton>
      </AdminToolbar>

      <AdminDataGrid rowData={adminSystemSettings} columnDefs={columnDefs} quickFilterText={quickFilter} />
    </AdminPageShell>
  );
}
