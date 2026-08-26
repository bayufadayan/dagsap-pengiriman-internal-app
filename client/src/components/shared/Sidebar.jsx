import { useNavigate, useLocation } from "react-router-dom";
import { PanelLeftClose, PanelLeftOpen } from "lucide-react";
import LogoutButton from "./LogoutButton";
import useSidebarStore from "@/stores/sidebarStore";
import styles from "./Sidebar.module.css";
import { Button } from "react-bootstrap";
import appLogo from "@/assets/app-logo.svg";

export default function Sidebar({ greeting, navItems = [], notifications = {}, onMainNavClick }) {
  const navigate = useNavigate();
  const location = useLocation();

  const isCollapsed = useSidebarStore((state) => state.isCollapsed);
  const toggleSidebar = useSidebarStore((state) => state.toggleSidebar);
  const appRelease = import.meta.env.VITE_APP_RELEASE || "-";

  const mainItem = navItems.find((item) => item.isMain);
  const regularItems = navItems.filter((item) => !item.isMain);
  const activePath = navItems
    .filter((item) => location.pathname.startsWith(item.path))
    .sort((firstItem, secondItem) => secondItem.path.length - firstItem.path.length)[0]?.path;

  function isActive(path) {
    return activePath === path;
  }

  function handleMainItemClick() {
    if (onMainNavClick) {
      onMainNavClick(mainItem);
      return;
    }

    navigate(mainItem.path);
  }

  const asideClassName = [styles.sidebar, isCollapsed ? styles.sidebarCollapsed : "", "d-none d-md-block"].join(" ");

  return (
    <aside className={asideClassName}>
      <div className={styles.sidebarInner}>
        <div
          className={`d-flex align-items-center w-100 mb-3 ${isCollapsed ? "justify-content-center" : "justify-content-between"}`}
        >
          {!isCollapsed && (
            <div className="logo-container">
              <img src={appLogo} alt="App Logo" style={{ height: "32px", width: "auto", objectFit: "contain" }} />
            </div>
          )}

          <button
            type="button"
            className={`btn btn-sm btn-outline-secondary rounded-circle ${styles.toggleButton}`}
            onClick={toggleSidebar}
            title={isCollapsed ? "Perluas sidebar" : "Ciutkan sidebar"}
          >
            {isCollapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
          </button>
        </div>

        {mainItem && (
          <Button
            type="button"
            onClick={handleMainItemClick}
            className={`btn-solid w-100 d-flex align-items-center gap-2 rounded-3 font-small ${
              styles.mainNavItem
            } ${isCollapsed ? "justify-content-center" : "justify-content-start"}`}
            title={mainItem.label}
            style={{ "--btn-bg-color": "#0142AF" }}
          >
            {mainItem.icon && <mainItem.icon size={20} />}
            {!isCollapsed && <span>{mainItem.label}</span>}
          </Button>
        )}

        <nav className={styles.navList}>
          {regularItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.path);
            const notification = notifications[item.path];
            const notificationCount =
              typeof notification === "number" ? notification : Number(notification?.count || 0);
            const notificationLabel = notification?.label || "kiriman datang aktif";
            const isSoftOrange = notification?.tone === "soft-orange";
            const hasNotification = Boolean(notification);

            const itemClassName = [
              styles.navItem,
              active ? styles.navItemActive : "",
              isCollapsed ? styles.navItemCollapsed : "",
            ].join(" ");

            return (
              <button
                key={item.path}
                type="button"
                onClick={() => navigate(item.path)}
                className="border-0 bg-transparent p-0 w-100 text-start"
                title={item.label}
              >
                <div className={itemClassName}>
                  {Icon && <Icon size={18} />}
                  {!isCollapsed && <span className={styles.navItemLabel}>{item.label}</span>}
                  {notificationCount > 0 ? (
                    <span
                      className={`${styles.notificationBadge} ${isSoftOrange ? styles.notificationBadgeSoftOrange : ""} ${
                        isCollapsed ? styles.notificationBadgeCollapsed : ""
                      }`}
                      title={`${notificationCount} ${notificationLabel}`}
                      aria-label={`${notificationCount} ${notificationLabel}`}
                    >
                      {notificationCount > 99 ? "99+" : notificationCount}
                    </span>
                  ) : hasNotification ? (
                    <span
                      className={`${styles.notificationDot} ${isCollapsed ? styles.notificationDotCollapsed : ""}`}
                      title={`Ada data baru di ${item.label}`}
                      aria-label={`Ada data baru di ${item.label}`}
                    />
                  ) : null}
                </div>
              </button>
            );
          })}
        </nav>

        {/* Tombol keluar, selalu di bawah karena sidebar fixed */}
        <div className={styles.footer}>
          <div className={styles.sidebarHeader}>
            {greeting && !isCollapsed && <div className={styles.greetingSlot}>{greeting}</div>}
          </div>
          <LogoutButton variant="sidebar" collapsed={isCollapsed} />
          <div
            className={`${styles.releaseVersion} ${isCollapsed ? styles.releaseVersionCollapsed : ""}`}
            title={`${appRelease}`}
          >
            {isCollapsed ? appRelease : `Versi ${appRelease}`}
          </div>
        </div>
      </div>
    </aside>
  );
}
