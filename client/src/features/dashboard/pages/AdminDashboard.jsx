import { Link } from "react-router-dom";

import DashboardHome from "../components/DashboardHome";

export default function AdminDashboardPage() {
  return (
    <>
      <DashboardHome
        roleLabel="admin"
        description="Ruang kerja administrasi pengiriman internal Dagsap."
      />
      <div className="mt-3">
        <Link className="btn btn-outline-primary" to="/admin/activity">
          Lihat Aktivitas Admin
        </Link>
      </div>
    </>
  );
}
