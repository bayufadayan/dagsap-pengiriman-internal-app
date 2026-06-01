import { NavLink } from "react-router-dom";
import { Home, Package, Plus, Inbox, UserRound } from "lucide-react";

const navItems = [
  { label: "Beranda", path: "/user", icon: Home },
  { label: "Pengiriman", path: "/user/shipments", icon: Package },
  { label: "Buat", path: "/user/create-shipment", icon: Plus, isMain: true },
  { label: "Penerimaan", path: "/user/incoming", icon: Inbox },
  { label: "Profil", path: "/user/profile", icon: UserRound },
];

export default function UserBottomNav() {
  return (
    <nav className="d-lg-none position-fixed bottom-0 start-0 w-100 bg-white border-top shadow-sm z-3">
      <div className="d-flex justify-content-around align-items-center px-2 pt-2 pb-3">
        {navItems.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/user"}
              className={({ isActive }) =>
                [
                  "text-decoration-none d-flex flex-column align-items-center small",
                  isActive ? "text-primary fw-semibold" : "text-secondary",
                ].join(" ")
              }
            >
              {item.isMain ? (
                <span
                  className="d-flex align-items-center justify-content-center rounded-circle bg-primary text-white shadow"
                  style={{ width: 48, height: 48, marginTop: -26 }}
                >
                  <Icon size={24} />
                </span>
              ) : (
                <Icon size={22} />
              )}

              <span style={{ fontSize: 11, marginTop: 4 }}>{item.label}</span>
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
}
