import { useLocation, useNavigate } from "react-router-dom";
import { ShieldCheck } from "lucide-react";

import BottomNav from "@/components/shared/BottomNav";
import LogoutButton from "@/components/shared/LogoutButton";
import { NAV_ITEMS_ADMIN } from "@/lib/constants/navAdmin";

function AdminGreeting() {
  return (
    <div style={{ minWidth: 0 }}>
      <p
        className="body-font mb-0"
        style={{ color: "rgba(255,255,255,0.64)", fontSize: "0.75rem" }}
      >
        Dagsap SPID
      </p>
      <h2
        className="header-font fw-bold text-white mb-0 text-truncate"
        style={{ fontSize: "1rem" }}
      >
        Super Admin
      </h2>
    </div>
  );
}

export default function AdminPageShell({
  title,
  subtitle,
  eyebrow = "Admin Panel",
  actions,
  children,
}) {
  const navigate = useNavigate();
  const location = useLocation();

  function isActive(path) {
    if (path === "/admin/dashboard") {
      return location.pathname === "/admin/dashboard";
    }

    return location.pathname.startsWith(path);
  }

  return (
    <div className="d-flex min-vh-100" style={{ backgroundColor: "#f8fafc" }}>
      <aside
        className="d-none d-md-flex flex-column flex-shrink-0 justify-content-between position-sticky top-0"
        style={{
          width: 248,
          height: "100vh",
          backgroundColor: "var(--airmail-ink)",
          overflowY: "auto",
        }}
      >
        <div>
          <div className="px-3 py-4 d-flex align-items-center gap-2">
            <div
              className="rounded-circle d-flex align-items-center justify-content-center flex-shrink-0"
              style={{
                width: 38,
                height: 38,
                backgroundColor: "rgba(255,255,255,0.1)",
                color: "#fff",
                border: "1px solid rgba(255,255,255,0.16)",
              }}
            >
              <ShieldCheck size={18} />
            </div>
            <AdminGreeting />
          </div>

          <nav className="px-2 pb-3">
            {NAV_ITEMS_ADMIN.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.path);

              return (
                <button
                  key={item.path}
                  type="button"
                  onClick={() => navigate(item.path)}
                  className="admin-sidebar__nav-item"
                  style={{
                    color: active ? "#ffffff" : "rgba(255,255,255,0.66)",
                    backgroundColor: active ? "rgba(255,255,255,0.08)" : "transparent",
                    borderLeft: active
                      ? "3px solid var(--airmail-mid)"
                      : "3px solid transparent",
                    fontWeight: active ? 700 : 500,
                  }}
                >
                  <Icon size={16} />
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="px-2 pb-3" style={{ borderTop: "1px solid rgba(255,255,255,0.15)" }}>
          <div className="pt-2">
            <LogoutButton variant="sidebar" labelColor="rgba(255,255,255,0.85)" />
          </div>
        </div>
      </aside>

      <main className="flex-grow-1" style={{ minWidth: 0 }}>
        <div className="airmail-stripe" style={{ height: 5 }} />

        <div className="px-3 px-md-4 py-4 pb-5 pb-md-4">
          <div className="d-flex flex-column flex-lg-row align-items-lg-start justify-content-between gap-3 mb-4">
            <div style={{ minWidth: 0 }}>
              <p
                className="body-font mb-1"
                style={{ color: "var(--airmail-ink)", opacity: 0.58, fontSize: "0.78rem" }}
              >
                {eyebrow}
              </p>
              <h1
                className="header-font fw-bold mb-1"
                style={{ color: "var(--airmail-ink)", fontSize: "1.42rem" }}
              >
                {title}
              </h1>
              {subtitle && (
                <p
                  className="body-font mb-0"
                  style={{ color: "var(--airmail-ink)", opacity: 0.64, fontSize: "0.84rem" }}
                >
                  {subtitle}
                </p>
              )}
            </div>

            {actions && <div className="d-flex flex-wrap align-items-center gap-2">{actions}</div>}
          </div>

          {children}
        </div>
      </main>

      <BottomNav navItems={NAV_ITEMS_ADMIN} />
    </div>
  );
}
