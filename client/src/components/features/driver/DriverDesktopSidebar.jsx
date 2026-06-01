import { NavLink } from "react-router-dom";
import { ClipboardList, ScanLine, Clock3, UserRound } from "lucide-react";
import AppLogo from "@/assets/app-logo.svg";

const navItems = [
  { label: "Tugas", path: "/driver", icon: "tasks" },
  { label: "Scan Barang", path: "/driver/scan", icon: "scan" },
  { label: "Riwayat", path: "/driver/history", icon: "history" },
  { label: "Profil", path: "/driver/profile", icon: "profile" },
];

function DriverSidebarIcon({ name }) {
  if (name === "scan") return <ScanLine size={18} />;
  if (name === "history") return <Clock3 size={18} />;
  if (name === "profile") return <UserRound size={18} />;

  return <ClipboardList size={18} />;
}

export default function DriverDesktopSidebar() {
  return (
    <aside
      className="d-none d-lg-flex flex-column bg-white border-end min-vh-100 p-3"
      style={{ width: 270 }}
    >
      <div className="mb-4">
        <img src={AppLogo} alt="SPID" style={{ width: 132 }} />
        <p className="small text-secondary mb-0 mt-2">Driver App</p>
      </div>

      <nav className="d-flex flex-column gap-2">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === "/driver"}
            className={({ isActive }) =>
              [
                "d-flex align-items-center gap-2 px-3 py-2 rounded-3 text-decoration-none fw-medium",
                isActive ? "bg-primary-subtle text-primary" : "text-dark",
              ].join(" ")
            }
          >
            <DriverSidebarIcon name={item.icon} />
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}
