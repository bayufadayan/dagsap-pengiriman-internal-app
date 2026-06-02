import AdminLayout from "@/layouts/AdminLayout";
import { UserCircle, LogOut } from "lucide-react";
import { Breadcrumb } from "react-bootstrap";
import useAuthStore from "@/stores/authStore";
import { useNavigate } from "react-router-dom";

export default function ProfileAdminPage() {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    if (confirm("Yakin ingin keluar?")) {
      logout();
      navigate("/login", { replace: true });
    }
  };

  return (
    <AdminLayout title="Profil Admin">
      <div className="d-flex flex-column gap-4 h-100" style={{ minHeight: 0 }}>
        <div>
          <Breadcrumb className="mb-3">
            <Breadcrumb.Item href="/admin">Admin</Breadcrumb.Item>
            <Breadcrumb.Item active>Profil</Breadcrumb.Item>
          </Breadcrumb>
          <div className="d-flex align-items-center gap-3">
            <div
              className="d-flex align-items-center justify-content-center rounded-4 bg-primary-subtle text-primary"
              style={{ width: 48, height: 48 }}
            >
              <UserCircle size={24} />
            </div>
            <div>
              <h1 className="fs-5 fw-bold mb-0 text-dark">Profil Akun</h1>
              <div className="text-secondary small">Informasi akun administrator Anda.</div>
            </div>
          </div>
        </div>

        <div className="row g-4">
          <div className="col-12 col-md-6 col-xl-4">
            <div className="card border-0 shadow-sm rounded-4 p-4 text-center">
              <div
                className="rounded-circle bg-primary text-white d-flex align-items-center justify-content-center mx-auto mb-3 fw-bold fs-3"
                style={{ width: 80, height: 80 }}
              >
                {user?.fullname?.charAt(0) || "A"}
              </div>
              <h2 className="fs-5 fw-bold mb-1">{user?.fullname || "Admin SPID"}</h2>
              <p className="text-secondary small mb-3">{user?.email || "admin@spid.com"}</p>
              <span className="badge bg-danger-subtle text-danger rounded-pill px-4 py-2">
                ADMINISTRATOR
              </span>
            </div>
          </div>

          <div className="col-12 col-md-6 col-xl-8">
            <div className="card border-0 shadow-sm rounded-4 p-4 mb-4">
              <h3 className="fs-6 fw-bold mb-3">Detail Kontak</h3>
              <div className="row g-3">
                <div className="col-12 col-xl-6">
                  <div className="bg-light rounded-3 p-3 border">
                    <div className="small text-secondary mb-1">Nomor Telepon</div>
                    <div className="fw-semibold">{user?.phone || "-"}</div>
                  </div>
                </div>
                <div className="col-12 col-xl-6">
                  <div className="bg-light rounded-3 p-3 border">
                    <div className="small text-secondary mb-1">Status Akun</div>
                    <div className="fw-semibold text-success">Aktif</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="card border-0 shadow-sm rounded-4 p-4 border border-danger-subtle bg-danger-subtle">
              <div className="d-flex align-items-center justify-content-between">
                <div>
                  <h3 className="fs-6 fw-bold text-danger mb-1">Keluar Aplikasi</h3>
                  <div className="small text-danger opacity-75">
                    Akhiri sesi Anda di perangkat ini.
                  </div>
                </div>
                <button onClick={handleLogout} className="btn btn-danger rounded-pill px-4 fw-bold">
                  <LogOut size={16} className="me-2" /> Logout
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
