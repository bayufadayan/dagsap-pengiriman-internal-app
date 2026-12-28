import "./Sidebar.css";

import { House, PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { Link } from "react-router-dom";

import AppIcon from "@/assets/app-icon.svg";
import AppLogo from "@/assets/app-logo.svg";
import { getAdminNavigationGroups, roleLabels } from "@/utils/navigation/navigationHelpers";

import AccountPanel from "./AccountPanel";
import LogoutButton from "./LogoutButton";
import NavigationGroup from "./NavigationGroup";
import NavigationModeSwitch from "./NavigationModeSwitch";

export default function Sidebar({
  navigation,
  activeKey,
  isCollapsed,
  onToggle,
  user,
  showAccountPanel = true,
  availableRoles,
  onRoleChange,
  onActionClick,
  navigationModeProps,
  showNavigationModeSwitch,
}) {
  const release = import.meta.env.VITE_APP_RELEASE;
  const menuRoleLabel = roleLabels[navigation.activeRole] ?? navigation.activeRole;
  const adminMenuGroups =
    navigation.activeRole === "super_admin" ? getAdminNavigationGroups(navigation.mainMenu) : [];

  return (
    <aside
      className={`sidebar${isCollapsed ? " sidebar--collapsed" : ""}`}
      aria-label="Navigasi SPID"
    >
      <header className="sidebar__header">
        {user?.navigation_mode === "menu_v2610" && !isCollapsed ? (
          <div className="sidebar__account-header">
            <span className="sidebar__account-logo" aria-hidden="true">
              <img src={AppLogo} alt="" />
            </span>
            <div className="sidebar__account-links">
              <Link className="sidebar__home-link" to="/dashboard" aria-label="Ke dashboard" title="Dashboard">
                <House size={19} aria-hidden="true" />
              </Link>
              <Link className="sidebar__profile-link" to="/profile/me" title="Buka profil">
                <span className="sidebar__account-name">{user.name || "Akun Anda"}</span>
                <span className="sidebar__account-position">{user.employee_id || "–"} - {user.position || "–"}</span>
              </Link>
            </div>
          </div>
        ) : (
          <Link className="sidebar__brand" to={navigation.mainMenu[0]?.path ?? "/dashboard"} aria-label="Beranda SPID">
            <span className="sidebar__brand-logo" aria-hidden="true">
              <img src={isCollapsed ? AppIcon : AppLogo} alt="" />
            </span>
          </Link>
        )}
        <button
          className={`sidebar__toggle ${isCollapsed && "sidebar__toggle--collapsed"}`}
          type="button"
          onClick={onToggle}
          aria-label={isCollapsed ? "Perluas sidebar" : "Ciutkan sidebar"}
          aria-expanded={!isCollapsed}
          aria-controls="sidebar-navigation"
          title={isCollapsed ? "Perluas sidebar" : "Ciutkan sidebar"}
        >
          {isCollapsed ? (
            <PanelLeftOpen size={19} aria-hidden="true" />
          ) : (
            <PanelLeftClose size={19} aria-hidden="true" />
          )}
        </button>
      </header>

      <nav id="sidebar-navigation" className="sidebar__navigation" aria-label="Menu desktop">
        <NavigationGroup
          title=""
          actions={navigation.actions}
          activeKey={activeKey}
          onActionClick={onActionClick}
        />
        {adminMenuGroups.length > 0 ? (
          adminMenuGroups.map((group) => (
            <NavigationGroup
              key={group.title}
              title={group.title}
              items={group.items}
              activeKey={activeKey}
            />
          ))
        ) : (
          <NavigationGroup
            title={`Menu utama (${menuRoleLabel})`}
            showHeading={availableRoles.length > 1}
            items={navigation.mainMenu}
            activeKey={activeKey}
          />
        )}

        {navigation.addonMenus.length > 0 && (
          <section className="sidebar__addons" aria-label="Add-on">
            <h2 className="navigation-group__heading">Add-on</h2>
            {navigation.addonMenus.map((menu) => (
              <NavigationGroup
                key={menu.role}
                title={roleLabels[menu.role] ?? menu.role}
                items={menu.mainMenu}
                actions={menu.actions}
                activeKey={activeKey}
                collapsible={navigation.addonMenus.length > 1}
                onActionClick={onActionClick}
              />
            ))}
          </section>
        )}

        {!navigation.mainMenu.length && (
          <p className="sidebar__empty">Menu belum tersedia untuk akun ini.</p>
        )}
      </nav>

      <footer className="sidebar__footer">
        {user && showAccountPanel && (
          <AccountPanel
            user={user}
            activeRole={navigation.activeRole}
            availableRoles={availableRoles}
            onRoleChange={onRoleChange}
            collapsed={isCollapsed}
          />
        )}
        {showNavigationModeSwitch && (
          <NavigationModeSwitch {...navigationModeProps} collapsed={isCollapsed} />
        )}
        <LogoutButton collapsed={isCollapsed} danger={Boolean(user)} />
        {release && !isCollapsed && <p className="sidebar__release">{release}</p>}
      </footer>
    </aside>
  );
}
