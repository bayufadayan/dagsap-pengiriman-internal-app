import "./AdminMasterPage.css";

import { useCallback, useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";

import PageHeader from "@/components/shared/page-header/PageHeader";

import { getAdminUsers } from "../api/adminMasterApi";
import AdminMasterTable from "../components/AdminMasterTable";
import AdminUserFormModal from "../components/AdminUserFormModal";

export default function AdminUsersPage() {
  const [searchParams] = useSearchParams();
  const initialRole = searchParams.get("role") ?? "";
  const [query, setQuery] = useState("");
  const [role, setRole] = useState(initialRole);
  const [status, setStatus] = useState("");
  const [filters, setFilters] = useState(() => initialRole ? { has_role: initialRole } : {});
  const [refresh, setRefresh] = useState(0);
  const [editing, setEditing] = useState(false);
  const loadData = useCallback((params, options) => getAdminUsers(params, options), []);

  useEffect(() => {
    setRole(initialRole);
    setFilters(initialRole ? { has_role: initialRole } : {});
  }, [initialRole]);
  const columns = [
    { field: "employee_id", headerName: "NIK", minWidth: 150 },
    { field: "name", headerName: "Nama", minWidth: 195 },
    { field: "email", headerName: "Email", minWidth: 205 },
    { field: "role", headerName: "Role utama", minWidth: 145 },
    { headerName: "Semua role", minWidth: 220, sortable: false, valueGetter: (params) => [...new Set([params.data?.role, ...(params.data?.userRoles ?? []).map((item) => item.role)])].filter(Boolean).join(", ") },
    { headerName: "Lokasi", minWidth: 160, sortable: false, valueGetter: (params) => params.data?.defaultLocation?.name ?? "Tanpa lokasi" },
    { field: "is_active", headerName: "Status", minWidth: 110, valueFormatter: (params) => params.value ? "Aktif" : "Nonaktif" },
    { headerName: "Detail", minWidth: 120, maxWidth: 125, sortable: false, cellRenderer: (params) => params.data ? <Link to={`/admin/users/${params.data.id}`} className="btn btn-sm btn-outline-primary">Lihat</Link> : null },
  ];

  function search(event) {
    event.preventDefault();
    setFilters({ ...(query.trim() && { q: query.trim() }), ...(role && { has_role: role }), ...(status && { is_active: status }) });
  }

  function reset() {
    setQuery(""); setRole(""); setStatus(""); setFilters({});
  }

  return (
    <div className="admin-master">
      <PageHeader title="Manajemen User" description="Kelola akun dan role, serta lihat seluruh aktivitas dan relasi pengguna." breadcrumbs={[{ label: "Dashboard", to: "/admin/dashboard" }, { label: "User" }]} action={<button type="button" className="btn btn-primary" onClick={() => setEditing(true)}>Tambah User</button>} />
      <section className="admin-master__panel" aria-label="Daftar user">
        <form className="admin-master__filters" onSubmit={search}>
          <label>Cari user<input className="form-control" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="NIK, nama, email..." /></label>
          <label>Memiliki role<select className="form-select" value={role} onChange={(event) => setRole(event.target.value)}><option value="">Semua role</option>{['user', 'pic', 'driver', 'courier', 'super_admin'].map((item) => <option key={item} value={item}>{item}</option>)}</select></label>
          <label>Status<select className="form-select" value={status} onChange={(event) => setStatus(event.target.value)}><option value="">Semua status</option><option value="true">Aktif</option><option value="false">Nonaktif</option></select></label>
          <div className="admin-master__filter-actions"><button className="btn btn-primary" type="submit">Cari</button><button className="btn btn-outline-secondary" type="button" onClick={reset}>Reset</button></div>
        </form>
        <AdminMasterTable loadData={loadData} columns={columns} filters={filters} refreshKey={refresh} emptyMessage="Belum ada user yang cocok. Periksa filter atau tambahkan user baru." />
      </section>
      {editing && <AdminUserFormModal onClose={() => setEditing(false)} onSaved={() => { setEditing(false); setRefresh((value) => value + 1); }} />}
    </div>
  );
}
