import { useMemo, useState } from "react";
import { Download, Plus, ShieldCheck, UserCheck, Users } from "lucide-react";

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
import { adminUsers } from "../data/adminDummyData";

export default function AdminUsersPage() {
  const [quickFilter, setQuickFilter] = useState("");

  const columnDefs = useMemo(
    () => [
      { headerName: "Employee ID", field: "employee_id", pinned: "left", minWidth: 150 },
      { headerName: "Nama", field: "name", pinned: "left", minWidth: 180 },
      { headerName: "Email", field: "email", minWidth: 230 },
      { headerName: "Role", field: "role", cellRenderer: (params) => <StatusBadge value={params.value} label={humanize(params.value)} /> },
      { headerName: "Telepon", field: "phone" },
      { headerName: "Posisi", field: "position" },
      { headerName: "Lokasi Default", field: "default_location", minWidth: 180 },
      { headerName: "Status Akun", field: "is_active", cellRenderer: (params) => <StatusBadge value={params.value ? "active" : "inactive"} label={params.value ? "Aktif" : "Nonaktif"} /> },
      { headerName: "Dibuat", field: "created_at", valueFormatter: (params) => formatDateTime(params.value), minWidth: 180 },
      { headerName: "Aksi", field: "id", sortable: false, filter: false, floatingFilter: false, pinned: "right", cellRenderer: () => <RowActions /> },
    ],
    [],
  );

  return (
    <AdminPageShell
      title="Manajemen User"
      subtitle="Kelola user, PIC, driver, dan super admin sesuai struktur users pada backend."
      actions={<PrimaryButton icon={Plus}>Tambah User</PrimaryButton>}
    >
      <div className="row g-3 mb-4">
        <div className="col-12 col-md-4"><AdminMetricCard icon={Users} label="Total Pengguna" value={adminUsers.length} helper="Semua role" /></div>
        <div className="col-12 col-md-4"><AdminMetricCard icon={UserCheck} label="Akun Aktif" value={adminUsers.filter((item) => item.is_active).length} helper="Bisa login ke sistem" tone="primary" /></div>
        <div className="col-12 col-md-4"><AdminMetricCard icon={ShieldCheck} label="Admin/PIC" value={adminUsers.filter((item) => ["pic", "super_admin"].includes(item.role)).length} helper="Role operasional sistem" /></div>
      </div>

      <AdminToolbar searchValue={quickFilter} onSearchChange={setQuickFilter} placeholder="Cari nama, email, role, lokasi...">
        <GhostButton icon={Download}>Export</GhostButton>
      </AdminToolbar>

      <AdminDataGrid rowData={adminUsers} columnDefs={columnDefs} quickFilterText={quickFilter} />
    </AdminPageShell>
  );
}
