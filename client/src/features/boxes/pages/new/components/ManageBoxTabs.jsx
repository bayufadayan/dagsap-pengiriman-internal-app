import { Boxes, PackageOpen, Route } from "lucide-react";

import { MANAGE_TAB_COUNTS, MANAGE_TABS } from "../manageBoxData";
import styles from "../PicManageBoxPage.module.css";

const TAB_ICONS = {
  location: Boxes,
  incoming: PackageOpen,
  plotting: Route,
};

export default function ManageBoxTabs({ activeTab, onChange }) {
  return (
    <div className={styles.tabsSticky}>
      <div className={styles.tabs} role="tablist" aria-label="Menu kelola box">
        {MANAGE_TABS.map((tab) => {
          const Icon = TAB_ICONS[tab.id];
          const isActive = activeTab === tab.id;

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
              {MANAGE_TAB_COUNTS[tab.id] && (
                <span className={styles.manageTabCount}>{MANAGE_TAB_COUNTS[tab.id]}</span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
