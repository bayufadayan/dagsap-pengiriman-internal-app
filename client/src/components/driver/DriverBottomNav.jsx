import { NavLink } from "react-router-dom";
import { ClipboardList, ScanLine, Clock3, UserRound } from "lucide-react";

const navItems = [
  {
    label: "Tugas",
    path: "/driver",
    icon: "tasks",
  },
  {
    label: "Scan",
    path: "/driver/scan",
    icon: "scan",
  },
  {
    label: "Riwayat",
    path: "/driver/history",
    icon: "history",
  },
  {
    label: "Profil",
    path: "/driver/profile",
    icon: "profile",
  },
];

function DriverNavIcon({ name, size = 22 }) {
  if (name === "scan") return <ScanLine size={size} />;
  if (name === "history") return <Clock3 size={size} />;
  if (name === "profile") return <UserRound size={size} />;

  return <ClipboardList size={size} />;
}

export default function DriverBottomNav() {
  return (
    <nav className="d-lg-none position-fixed bottom-0 start-0 w-100 bg-white border-top shadow-sm z-3">
      <div className="d-flex justify-content-around align-items-center px-2 pt-2 pb-3">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === "/driver"}
            className={({ isActive }) =>
              [
                "text-decoration-none d-flex flex-column align-items-center small",
                isActive ? "text-primary fw-semibold" : "text-secondary",
              ].join(" ")
            }
          >
            <DriverNavIcon name={item.icon} />
            <span style={{ fontSize: 11, marginTop: 4 }}>{item.label}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
