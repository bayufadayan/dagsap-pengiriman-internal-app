import "./BottomNav.css";

import { MoreHorizontal } from "lucide-react";
import { useState } from "react";

import { getNavigationKey } from "@/utils/navigation/navigationHelpers";

import MoreMenu from "./MoreMenu";
import NavigationItem from "./NavigationItem";

const MAX_VISIBLE_ITEMS = 4;

export default function BottomNav({
  navigation,
  activeKey,
  user,
  availableRoles,
  onRoleChange,
  onActionClick,
  navigationModeProps,
  showNavigationModeSwitch,
}) {
  const [showMore, setShowMore] = useState(false);
  const visibleItems = navigation.mainMenu.slice(0, MAX_VISIBLE_ITEMS - 1);
  const overflowItems = navigation.mainMenu.slice(visibleItems.length);
  const remainingItems = [
    ...navigation.actions,
    ...overflowItems,
    ...navigation.addonMenus.flatMap((menu) => [...menu.mainMenu, ...menu.actions]),
  ];
  const moreIsActive = remainingItems.some((item) => getNavigationKey(item) === activeKey);

  return (
    <>
      <nav
        className="bottom-nav"
        aria-label="Menu utama mobile"
        style={{
          "--bottom-nav-columns": visibleItems.length + 1,
        }}
      >
        {visibleItems.map((item) => (
          <NavigationItem
            key={getNavigationKey(item)}
            item={item}
            activeKey={activeKey}
            variant="bottom"
          />
        ))}
        <button
          className={`navigation-item navigation-item--bottom${
            moreIsActive ? " navigation-item--active" : ""
          }`}
          type="button"
          onClick={() => setShowMore(true)}
          aria-label={moreIsActive ? "Lainnya, menu aktif ada di sini" : "Lainnya"}
          aria-haspopup="dialog"
          aria-expanded={showMore}
          aria-controls={showMore ? "more-menu" : undefined}
        >
          <MoreHorizontal size={20} aria-hidden="true" />
          <span className="navigation-item__label">Lainnya</span>
        </button>
      </nav>

      <MoreMenu
        show={showMore}
        onClose={() => setShowMore(false)}
        navigation={navigation}
        overflowItems={overflowItems}
        activeKey={activeKey}
        user={user}
        availableRoles={availableRoles}
        onRoleChange={onRoleChange}
        onActionClick={onActionClick}
        navigationModeProps={navigationModeProps}
        showNavigationModeSwitch={showNavigationModeSwitch}
      />
    </>
  );
}
