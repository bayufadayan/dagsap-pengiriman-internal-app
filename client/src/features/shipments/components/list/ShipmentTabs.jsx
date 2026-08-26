import { Inbox, Package } from "lucide-react";

import styles from "./ShipmentTabs.module.css";

const TABS = [
  { id: "mine", label: "Kiriman Saya", icon: Package },
  { id: "incoming", label: "Kiriman Datang", icon: Inbox },
];

export default function ShipmentTabs({ activeTab, onChange, counts = {} }) {
  return (
    <div className={styles.tabsSticky}>
      <div className={styles.tabs} role="tablist" aria-label="Daftar pengiriman">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;

          return (
            <button
              key={tab.id}
              id={`shipment-tab-${tab.id}`}
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-controls={`shipment-panel-${tab.id}`}
              className={`${styles.tabButton} ${isActive ? styles.tabButtonActive : ""}`}
              onClick={() => onChange(tab.id)}
            >
              <Icon size={17} />
              {tab.label}
              {counts[tab.id] > 0 && (
                <span className={styles.tabCount} aria-label={`${counts[tab.id]} shipment aktif`}>
                  {counts[tab.id] > 99 ? "99+" : counts[tab.id]}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
