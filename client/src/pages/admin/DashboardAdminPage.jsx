import AdminLayout from "@/layouts/AdminLayout";
import { Package, Truck, Users, AlertTriangle } from "lucide-react";
import { Breadcrumb } from "react-bootstrap";

export default function DashboardAdminPage() {
  const stats = [
    { label: "Total Pengiriman", value: "1,284", icon: Package, color: "primary" },
    { label: "Driver Aktif", value: "32", icon: Truck, color: "success" },
    { label: "Menunggu Plotting", value: "18", icon: Users, color: "warning" },
    { label: "Kendala / Delay", value: "5", icon: AlertTriangle, color: "danger" },
  ];

  return (
    <AdminLayout title="Dashboard">
      <div className="d-flex flex-column gap-4 h-100" style={{ minHeight: 0 }}>
        <div>
          <Breadcrumb className="mb-3">
            <Breadcrumb.Item active>Admin</Breadcrumb.Item>
            <Breadcrumb.Item active>Dashboard</Breadcrumb.Item>
          </Breadcrumb>
          <h1 className="fs-4 fw-bold text-dark mb-1">Dashboard Overview</h1>
          <p className="text-secondary small">Ringkasan aktivitas sistem SPID hari ini.</p>
        </div>

        {/* Stats Row */}
        <div className="row g-3">
          {stats.map((stat, idx) => (
            <div key={idx} className="col-12 col-sm-6 col-xl-3">
              <div className="card border-0 shadow-sm rounded-4 h-100">
                <div className="card-body d-flex align-items-center justify-content-between p-4">
                  <div>
                    <div className="text-secondary small fw-medium mb-1">{stat.label}</div>
                    <div className="fs-3 fw-bold text-dark">{stat.value}</div>
                  </div>
                  <div
                    className={`d-flex align-items-center justify-content-center rounded-circle bg-${stat.color}-subtle text-${stat.color}`}
                    style={{ width: 56, height: 56 }}
                  >
                    <stat.icon size={28} />
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Placeholder for future charts/tables */}
        <div className="row g-3 flex-grow-1">
          <div className="col-12 col-xl-8 d-flex flex-column">
            <div className="card border-0 shadow-sm rounded-4 flex-grow-1">
              <div className="card-header bg-white border-0 p-4 pb-0">
                <h2 className="fs-6 fw-bold mb-0">Grafik Pengiriman Mingguan</h2>
              </div>
              <div className="card-body d-flex align-items-center justify-content-center">
                <p className="text-secondary small fst-italic">Area Chart Placeholder</p>
              </div>
            </div>
          </div>
          <div className="col-12 col-xl-4 d-flex flex-column">
            <div className="card border-0 shadow-sm rounded-4 flex-grow-1">
              <div className="card-header bg-white border-0 p-4 pb-0">
                <h2 className="fs-6 fw-bold mb-0">Aktivitas Terakhir</h2>
              </div>
              <div className="card-body">
                <p className="text-secondary small fst-italic text-center mt-5">
                  Belum ada aktivitas
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
