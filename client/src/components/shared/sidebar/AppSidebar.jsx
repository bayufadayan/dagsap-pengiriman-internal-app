import AppIcon from "@/assets/app-icon.svg";
import { CircleUserRound, LogOut } from "lucide-react";
import { useNavigate } from "react-router-dom";

import SidebarGroup from "./SidebarGroup";
import SidebarItem from "./SidebarItem";

import useAuthStore from "@/stores/authStore";

function formatRole(role) {
  const roleMap = {
    ADMIN: "Administrator",
    USER: "User",
    DRIVER: "Driver",
  };

  return roleMap[role] || "User";
}

function getInitialName(name = "") {
  return name
    .split(" ")
    .filter(Boolean)
    .map((word) => word[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

function getSidebarClassName(variant) {
  const baseClass =
    "flex-column justify-content-between background-light bg-light border-end shadow-sm p-3 flex-shrink-0 overflow-y-auto overflow-x-hidden scrollbar-thin-y";

  if (variant === "mobile") {
    return `d-flex ${baseClass} h-100`;
  }

  return `d-none d-lg-flex ${baseClass} vh-100 position-sticky top-0 align-self-start`;
}

export default function AppSidebar({
  navigation = [],
  grouped = false,
  variant = "desktop",
  onNavigate,
}) {
  const navigate = useNavigate();

  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);

  const mainMenu = !grouped ? navigation.find((item) => item.isMain) : null;
  const regularMenus = !grouped ? navigation.filter((item) => !item.isMain) : [];

  const username = user?.fullname || "User";
  const role = formatRole(user?.role);
  const initialName = getInitialName(username) || "U";

  function handleLogout() {
    logout();
    onNavigate?.();
    navigate("/login", { replace: true });
  }

  return (
    <aside
      className={getSidebarClassName(variant)}
      style={{
        width: variant === "mobile" ? "100%" : 262,
        scrollbarGutter: "stable",
      }}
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
          {grouped ? (
            navigation.map((group) => (
              <SidebarGroup key={group.title} group={group} onNavigate={onNavigate} />
            ))
          ) : (
            <>
              {mainMenu && <SidebarItem item={mainMenu} onNavigate={onNavigate} />}

              <div className="d-flex flex-column gap-1">
                {regularMenus.map((item) => (
                  <SidebarItem key={item.path} item={item} onNavigate={onNavigate} />
                ))}
              </div>
            </>
          )}
        </nav>
      </div>

      <div className="rounded-4 border bg-white p-3 shadow-sm mt-3">
        <div className="d-flex align-items-center gap-3">
          <div
            className="d-flex align-items-center justify-content-center rounded-circle border bg-primary-subtle text-primary fw-bold flex-shrink-0"
            style={{ width: 52, height: 52 }}
            title={username}
          >
            {initialName || <CircleUserRound size={30} strokeWidth={1.75} />}
          </div>

          <div className="flex-grow-1 lh-sm" style={{ minWidth: 0 }}>
            <div className="fw-semibold text-dark text-truncate" title={username}>
              {username}
            </div>

            <div className="text-secondary" style={{ fontSize: 12 }}>
              {role}
            </div>
          </div>
        </div>

        <button
          type="button"
          className="btn btn-outline-secondary w-100 d-flex align-items-center justify-content-center gap-2 mt-3 rounded-3"
          onClick={handleLogout}
        >
          <LogOut size={16} />
          <span>Keluar</span>
        </button>
      </div>
    </aside>
  );
}
