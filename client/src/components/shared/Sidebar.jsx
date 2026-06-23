import LogoutButton from "./LogoutButton";
import { useNavigate, useLocation } from "react-router-dom";

export default function Sidebar({ greeting, navItems = [] }) {
  const navigate = useNavigate();
  const location = useLocation();

  function isActive(path) {
    return location.pathname.startsWith(path);
  }

  return (
    <aside className="main-layout__sidebar d-none d-md-flex flex-column justify-content-between">
      <div>
        {greeting && <div className="mb-4">{greeting}</div>}
        <nav>
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.path);
            return (
              <button
                key={item.path}
                type="button"
                onClick={() => navigate(item.path)}
                className="border-0 bg-transparent p-0 w-100 text-start"
              >
                <div
                  className={`main-layout__nav-item ${
                    active ? "main-layout__nav-item--active" : ""
                  }`}
                >
                  {Icon && <Icon size={16} />}
                  {item.label}
                </div>
              </button>
            );
          })}
        </nav>
      </div>

      <div style={{ borderTop: "1px solid var(--airmail-pale)" }} className="pt-2">
        <LogoutButton variant="sidebar" />
      </div>
    </aside>
  );
}
