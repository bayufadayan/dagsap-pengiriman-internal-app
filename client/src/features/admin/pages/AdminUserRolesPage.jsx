import "./AdminMasterPage.css";

import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import PageHeader from "@/components/shared/page-header/PageHeader";

import { getAdminRoleSummary } from "../api/adminMasterApi";

export default function AdminUserRolesPage() {
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError("");
    getAdminRoleSummary({ signal: controller.signal })
      .then((data) => { if (!controller.signal.aborted) setSummary(data); })
      .catch((requestError) => { if (!controller.signal.aborted) setError(requestError.response?.data?.message ?? "Daftar role gagal dimuat."); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [retry]);

  return (
    <div className="admin-master">
      <PageHeader title="User Role" description="Ringkasan role yang tersedia dalam SPID. Pilih role untuk mengelola pengguna yang memilikinya." breadcrumbs={[{ label: "Dashboard", to: "/admin/dashboard" }, { label: "User Role" }]} />
      <section className="admin-master__panel">
        <div className="admin-master__table-top"><h2>Daftar Role</h2><button className="btn btn-outline-primary btn-sm" disabled={loading} type="button" onClick={() => setRetry((value) => value + 1)}>Muat ulang</button></div>
        {loading && <p role="status">Memuat role...</p>}
        {error && <p className="alert alert-danger" role="alert">{error}</p>}
        {!loading && !error && <div className="admin-master__role-list">
          {['user', 'pic', 'driver', 'courier', 'super_admin'].map((role) => (
            <Link className="admin-master__role-row" to={`/admin/users?role=${role}`} key={role}>
              <strong>{role}</strong><span>{summary?.[role]?.total ?? 0} user ({summary?.[role]?.active ?? 0} aktif)</span><span>Lihat user</span>
            </Link>
          ))}
        </div>}
        <p className="admin-master__hint">Untuk menambah, mencabut, atau mengubah primary role, buka detail user lalu pilih Kelola Role. Jenis role mengikuti enum Backend yang tersedia.</p>
      </section>
    </div>
  );
}
