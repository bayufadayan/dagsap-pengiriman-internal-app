import "./HistoryTabs.css";

export default function HistoryTabs({ tabs, active, onChange }) {
  return (
    <div
      className="history-tabs"
      role="tablist"
      aria-label="Jenis riwayat"
      onKeyDown={(event) => {
        const index = tabs.findIndex((tab) => tab.value === active);
        let next;
        if (event.key === "ArrowRight") next = (index + 1) % tabs.length;
        if (event.key === "ArrowLeft") next = (index + tabs.length - 1) % tabs.length;
        if (event.key === "Home") next = 0;
        if (event.key === "End") next = tabs.length - 1;
        if (next === undefined) return;
        event.preventDefault();
        onChange(tabs[next].value);
        event.currentTarget.querySelectorAll('[role="tab"]')[next].focus();
      }}
    >
      {tabs.map((tab) => (
        <button
          type="button"
          role="tab"
          key={tab.value}
          id={`history-tab-${tab.value}`}
          aria-selected={active === tab.value}
          aria-controls="history-results"
          tabIndex={active === tab.value ? 0 : -1}
          onClick={() => onChange(tab.value)}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}
