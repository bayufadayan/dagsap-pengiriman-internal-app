import "./MoreMenu.css";

import { Offcanvas } from "react-bootstrap";

import { getAdminNavigationGroups, roleLabels } from "@/utils/navigation/navigationHelpers";

import AccountPanel from "./AccountPanel";
import LogoutButton from "./LogoutButton";
import NavigationGroup from "./NavigationGroup";
import NavigationModeSwitch from "./NavigationModeSwitch";

export default function MoreMenu({
  show,
  onClose,
  navigation,
  overflowItems,
  activeKey,
  user,
  availableRoles,
  onRoleChange,
  onActionClick,
  navigationModeProps,
  showNavigationModeSwitch,
}) {
  const menuRoleLabel = roleLabels[navigation.activeRole] ?? navigation.activeRole;
  const adminMenuGroups =
    navigation.activeRole === "super_admin" ? getAdminNavigationGroups(overflowItems) : [];
  function handleRoleChange(role) {
    onRoleChange(role);
    onClose();
  }

  return (
    <Offcanvas
      id="more-menu"
      show={show}
      onHide={onClose}
      placement="bottom"
      className="more-menu"
      aria-labelledby="more-menu-title"
    >
      <Offcanvas.Header closeButton closeLabel="Tutup menu lainnya">
        <Offcanvas.Title id="more-menu-title" as="h2">
          Menu lainnya
        </Offcanvas.Title>
      </Offcanvas.Header>
      <Offcanvas.Body>
        <nav className="more-menu__navigation" aria-label="Menu tambahan mobile">
          <NavigationGroup
            title=""
            actions={navigation.actions}
            activeKey={activeKey}
            onSelect={onClose}
            onActionClick={onActionClick}
          />
          {adminMenuGroups.length > 0 ? (
            adminMenuGroups.map((group) => (
              <NavigationGroup
                key={group.title}
                title={group.title}
                items={group.items}
                activeKey={activeKey}
                onSelect={onClose}
              />
            ))
          ) : (
            <NavigationGroup
              title={`Menu utama (${menuRoleLabel})`}
              showHeading={availableRoles.length > 1}
              items={overflowItems}
              activeKey={activeKey}
              onSelect={onClose}
            />
          )}

          {navigation.addonMenus.length > 0 && (
            <section className="more-menu__addons" aria-label="Add-on">
              <h2 className="navigation-group__heading">Add-on</h2>
              {navigation.addonMenus.map((menu) => (
                <NavigationGroup
                  key={menu.role}
                  title={roleLabels[menu.role] ?? menu.role}
                  items={menu.mainMenu}
                  actions={menu.actions}
                  activeKey={activeKey}
                  collapsible={navigation.addonMenus.length > 1}
                  onSelect={onClose}
                  onActionClick={onActionClick}
                />
              ))}
            </section>
          )}
        </nav>

        <div className="more-menu__footer">
          {user && (
            <AccountPanel
              user={user}
              activeRole={navigation.activeRole}
              availableRoles={availableRoles}
              onRoleChange={handleRoleChange}
            />
          )}
          {showNavigationModeSwitch && <NavigationModeSwitch {...navigationModeProps} />}
          <LogoutButton danger={Boolean(user)} />
        </div>
      </Offcanvas.Body>
    </Offcanvas>
  );
}
