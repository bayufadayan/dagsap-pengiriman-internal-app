import "./PicDashboardTabs.css";

import { Boxes, PackageOpen, Route } from "lucide-react";

const TABS = [
  {
    id: "location",
    label: "Box Lokasi",
    icon: Boxes,
  },
  {
    id: "incoming",
    label: "Box Masuk",
    icon: PackageOpen,
  },
  {
    id: "plotting",
    label: "Plotting Driver",
    icon: Route,
  },
];

export default function PicDashboardTabs({ activeTab, onChange, counts }) {
  return (
    <div className="pic-dashboard__tabs" role="tablist" aria-label="Kelola box">
      {TABS.map((tab) => {
        const Icon = tab.icon;

        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.id}
            className={`pic-dashboard__tab ${
              activeTab === tab.id ? "pic-dashboard__tab--active" : ""
            }`}
            onClick={() => onChange(tab.id)}
          >
            <Icon size={17} aria-hidden="true" />

            <span>{tab.label}</span>

            {typeof counts?.[tab.id] === "number" && (
              <span className="pic-dashboard__tab-count">{counts[tab.id]}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}
