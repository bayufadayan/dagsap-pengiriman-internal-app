import "./BaSettingsTabs.css";

export default function BaSettingsTabs({ tabs, activeTab, onChange, idPrefix = "ba-settings", label = "Pengaturan Berita Acara" }) {
  function handleKeyDown(event, currentIndex) {
    let nextIndex = currentIndex;

    if (event.key === "ArrowRight") {
      nextIndex = (currentIndex + 1) % tabs.length;
    } else if (event.key === "ArrowLeft") {
      nextIndex = (currentIndex - 1 + tabs.length) % tabs.length;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = tabs.length - 1;
    } else {
      return;
    }

    event.preventDefault();
    onChange(tabs[nextIndex].id);
    window.requestAnimationFrame(() => {
      document.getElementById(`${idPrefix}-tab-${tabs[nextIndex].id}`)?.focus();
    });
  }

  return (
    <div className="ba-settings__tabs mb-3" role="tablist" aria-label={label}>
      {tabs.map((tab, index) => {
        const Icon = tab.icon;
        const isActive = activeTab === tab.id;

        return (
          <button
            key={tab.id}
            id={`${idPrefix}-tab-${tab.id}`}
            type="button"
            role="tab"
            aria-selected={isActive}
            aria-controls={`${idPrefix}-panel-${tab.id}`}
            tabIndex={isActive ? 0 : -1}
            className={`ba-settings__tab${isActive ? " ba-settings__tab--active" : ""}`}
            onClick={() => onChange(tab.id)}
            onKeyDown={(event) => handleKeyDown(event, index)}
          >
            <Icon size={17} aria-hidden="true" />
            <span>{tab.label}</span>
          </button>
        );
      })}
    </div>
  );
}
