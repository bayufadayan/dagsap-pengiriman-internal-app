import { NavLink } from "react-router-dom";

import driverNavigation from "@/lib/constants/driverNavigation";

export default function DriverBottomNav() {
  return (
    <nav className="d-lg-none position-fixed bottom-0 start-0 w-100 bg-white border-top shadow-sm z-3">
      <div className="d-flex justify-content-around align-items-center px-2 pt-2 pb-3">
        {driverNavigation.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.end}
              className={({ isActive }) =>
                [
                  "text-decoration-none d-flex flex-column align-items-center small",
                  isActive ? "text-primary fw-semibold" : "text-secondary",
                ].join(" ")
              }
            >
              <Icon size={22} />
              <span style={{ fontSize: 11, marginTop: 4 }}>{item.label}</span>
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
}
