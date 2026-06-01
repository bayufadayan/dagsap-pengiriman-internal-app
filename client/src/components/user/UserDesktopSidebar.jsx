import { NavLink } from "react-router-dom";
import { Home, Package, Plus, Inbox, UserRound } from "lucide-react";
import AppLogo from "@/assets/app-logo.svg";

const navItems = [
  { label: "Beranda", path: "/user", icon: Home },
  { label: "Pengiriman", path: "/user/shipments", icon: Package },
  { label: "Buat Pengiriman", path: "/user/create-shipment", icon: Plus },
  { label: "Penerimaan", path: "/user/incoming", icon: Inbox },
  { label: "Profil", path: "/user/profile", icon: UserRound },
];

export default function UserDesktopSidebar() {
  return (
    <aside
      className="d-none d-lg-flex flex-column bg-white border-end min-vh-100 p-3"
      style={{ width: 270 }}
    >
      <div className="mb-4">
        <img src={AppLogo} alt="SPID" style={{ width: 132 }} />
        <p className="small text-secondary mb-0 mt-2">
          Sistem Pengiriman Internal
        </p>
      </div>

      <nav className="d-flex flex-column gap-2">
        {navItems.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/user"}
              className={({ isActive }) =>
                [
                  "d-flex align-items-center gap-2 px-3 py-2 rounded-3 text-decoration-none fw-medium",
                  isActive ? "bg-primary-subtle text-primary" : "text-dark",
                ].join(" ")
              }
            >
              <Icon size={18} />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>
    </aside>
  );
}