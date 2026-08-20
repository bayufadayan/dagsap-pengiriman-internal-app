import { Boxes, PackageOpen, Route } from "lucide-react";

import { MANAGE_TAB_COUNTS, MANAGE_TABS } from "../manageBoxData";
import styles from "../PicManageBoxPage.module.css";

const TAB_ICONS = {
  location: Boxes,
  incoming: PackageOpen,
  plotting: Route,
};

export default function ManageBoxTabs({
  activeTab,
  onChange,
  counts = MANAGE_TAB_COUNTS,
  notifications = {},
  showPlotting = true,
}) {
  const visibleTabs = showPlotting ? MANAGE_TABS : MANAGE_TABS.filter((tab) => tab.id !== "plotting");

  return (
    <div className={styles.tabsSticky}>
      <div className={styles.tabs} role="tablist" aria-label="Menu kelola box">
        {visibleTabs.map((tab) => {
          const Icon = TAB_ICONS[tab.id];
          const isActive = activeTab === tab.id;
          const hasNotification = Boolean(notifications[tab.id]);

          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              className={`${styles.tabButton} ${isActive ? styles.tabButtonActive : ""}`}
              onClick={() => onChange(tab.id)}
            >
              <Icon size={17} />
              {tab.label}
              {typeof counts[tab.id] === "number" && (
                <span className={styles.manageTabCount}>{counts[tab.id]}</span>
              )}
              {hasNotification && (
                <span
                  className={styles.manageTabNotificationDot}
                  title={`Ada data baru di ${tab.label}`}
                  aria-label={`Ada data baru di ${tab.label}`}
                />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
