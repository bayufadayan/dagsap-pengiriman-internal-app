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
  function handleKeyDown(event, currentIndex) {
    let nextIndex = currentIndex;

    if (event.key === "ArrowRight") {
      nextIndex = (currentIndex + 1) % TABS.length;
    } else if (event.key === "ArrowLeft") {
      nextIndex = (currentIndex - 1 + TABS.length) % TABS.length;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = TABS.length - 1;
    } else {
      return;
    }

    event.preventDefault();
    onChange(TABS[nextIndex].id);

    window.requestAnimationFrame(() => {
      document.getElementById(`pic-tab-${TABS[nextIndex].id}`)?.focus();
    });
  }

  return (
    <div className="pic-dashboard__tabs" role="tablist" aria-label="Kelola box">
      {TABS.map((tab, index) => {
        const Icon = tab.icon;

        return (
          <button
            key={tab.id}
            id={`pic-tab-${tab.id}`}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.id}
            aria-controls={`pic-panel-${tab.id}`}
            tabIndex={activeTab === tab.id ? 0 : -1}
            className={`pic-dashboard__tab ${
              activeTab === tab.id ? "pic-dashboard__tab--active" : ""
            }`}
            onClick={() => onChange(tab.id)}
            onKeyDown={(event) => handleKeyDown(event, index)}
          >
            <Icon size={17} aria-hidden="true" />

            <span>{tab.label}</span>

            {tab.id !== "plotting" && typeof counts?.[tab.id] === "number" && (
              <span className="pic-dashboard__tab-count">{counts[tab.id]}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}
