import AppIcon from "@/assets/app-icon.svg";
import {
  Menu,
  Bell,
  LayoutGrid,
  Package,
  Route,
  ClipboardList,
  Truck,
  Users,
  FileText,
  Settings,
  LogOut,
  CircleUserRound,
} from "lucide-react";

const menuGroups = [
  {
    title: "Menu Utama",
    items: [
      { label: "Dashboard", icon: LayoutGrid, active: false },
      { label: "Pengiriman", icon: Package, active: false },
      { label: "Tracking", icon: Route, active: false },
      { label: "Assignment", icon: ClipboardList, active: false },
    ],
  },
  {
    title: "Manajemen",
    items: [
      { label: "Driver", icon: Truck, active: false },
      { label: "Pengguna", icon: Users, active: false },
    ],
  },
  {
    title: "Sistem",
    items: [
      { label: "Laporan", icon: FileText, active: true },
      { label: "Pengaturan", icon: Settings, active: false },
    ],
  },
];

export default function DashboardAdminPage() {
  return (
    <div className="d-flex min-vh-100">
      <aside
        className="d-flex flex-column justify-content-between background-light border-end shadow-sm vh-100 p-3"
        style={{ width: 260 }}
      >
        <div className="d-flex flex-column gap-4">
          <div
            className="d-flex align-items-center gap-2 rounded-4 border py-1 px-2 shadow-sm bg-white"
            style={{ minHeight: 50 }}
          >
            <img
              src={AppIcon}
              alt="Sistem Pengiriman Internal Dagsap"
              style={{ width: 52, height: 52, objectFit: "contain" }}
            />
            <div className="d-flex flex-column lh-sm">
              <span
                className="fw-bold fst-italic primary-font-color text-uppercase"
                style={{ fontSize: 14 }}
              >
                Sistem Pengiriman Internal Dagsap
              </span>
            </div>
          </div>

          <nav className="d-flex flex-column gap-3">
            {menuGroups.map((group) => (
              <div key={group.title} className="d-flex flex-column gap-2">
                <div className="text-secondary fw-medium" style={{ fontSize: 12 }}>
                  {group.title}
                </div>

                <div className="d-flex flex-column">
                  {group.items.map((item) => {
                    const Icon = item.icon;

                    return (
                      <a
                        key={item.label}
                        href="#"
                        className={`d-flex align-items-center gap-2 rounded-3 text-decoration-none px-3 py-2 fw-medium ${
                          item.active ? "bg-primary-subtle text-primary" : "text-dark"
                        }`}
                        style={{ transition: "background-color 0.2s ease, color 0.2s ease" }}
                      >
                        <Icon size={18} strokeWidth={2} />
                        <span>{item.label}</span>
                      </a>
                    );
                  })}
                </div>
              </div>
            ))}
          </nav>
        </div>

        <div className="rounded-4 border bg-white p-3 shadow-sm">
          <div className="d-flex align-items-center gap-3">
            <div
              className="d-flex align-items-center justify-content-center rounded-circle border"
              style={{ width: 52, height: 52 }}
            >
              <CircleUserRound size={30} strokeWidth={1.75} />
            </div>

            <div className="grow lh-sm">
              <div className="fw-semibold text-dark">Bayu Fadayan</div>
              <div className="text-secondary" style={{ fontSize: 12 }}>
                Administrator
              </div>
            </div>
          </div>

          <button
            type="button"
            className="btn btn-outline-secondary w-100 d-flex align-items-center justify-content-center gap-2 mt-3 rounded-3"
          >
            <LogOut size={16} />
            <span>Keluar</span>
          </button>
        </div>
      </aside>

      <div className="grow d-flex flex-column">
        <nav className="d-flex align-items-center justify-content-between bg-white border-bottom shadow-sm px-4 py-3">
          <div className="d-flex align-items-center gap-3">
            <button
              type="button"
              className="btn btn-link p-0 text-dark text-decoration-none d-inline-flex align-items-center justify-content-center"
              aria-label="Buka menu"
            >
              <Menu size={24} strokeWidth={2.25} />
            </button>

            <h1 className="h5 mb-0 fw-semibold text-dark">Pengiriman</h1>
          </div>

          <button
            type="button"
            className="btn btn-light position-relative rounded-circle d-inline-flex align-items-center justify-content-center"
            style={{ width: 40, height: 40 }}
            aria-label="Notifikasi"
          >
            <Bell size={20} strokeWidth={2} />
            <span
              className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-warning text-dark"
              style={{ fontSize: 10 }}
            >
              4
            </span>
          </button>
        </nav>
      </div>
    </div>
  );
}
