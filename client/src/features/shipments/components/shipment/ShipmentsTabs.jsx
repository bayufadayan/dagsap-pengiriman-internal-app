import "./ShipmentsTabs.css";

import { Inbox, Package } from "lucide-react";

const TABS = [
  {
    id: "mine",
    label: "Kiriman Saya",
    icon: Package,
  },
  {
    id: "incoming",
    label: "Kiriman Datang",
    icon: Inbox,
  },
];

export default function ShipmentsTabs({ activeTab, onChange }) {
  return (
    <div className="shipments-tabs" role="tablist" aria-label="Jenis pengiriman">
      {TABS.map((tab) => {
        const Icon = tab.icon;
        const isActive = activeTab === tab.id;

        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            className={
              isActive
                ? "shipments-tabs__item shipments-tabs__item--active"
                : "shipments-tabs__item"
            }
            onClick={() => onChange(tab.id)}
          >
            <Icon size={17} aria-hidden="true" />

            <span>{tab.label}</span>
          </button>
        );
      })}
    </div>
  );
}
