import "./SearchShipmentTabs.css";

const TABS = [
  {
    id: "mine",
    label: "Kiriman Saya",
  },
  {
    id: "incoming",
    label: "Kiriman Masuk",
  },
];

export default function SearchShipmentTabs({ activeTab, onChange }) {
  return (
    <div
      className={`search-shipment-tabs search-shipment-tabs--${activeTab}`}
      role="tablist"
      aria-label="Jenis kiriman"
    >
      {TABS.map((tab) => {
        const isActive = activeTab === tab.id;

        return (
          <button
            key={tab.id}
            id={`search-shipment-tab-${tab.id}`}
            type="button"
            role="tab"
            aria-selected={isActive}
            aria-controls="search-shipment-tabpanel"
            onClick={() => onChange(tab.id)}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}
