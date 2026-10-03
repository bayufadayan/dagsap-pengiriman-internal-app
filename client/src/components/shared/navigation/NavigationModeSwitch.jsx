import "./NavigationModeSwitch.css";

export default function NavigationModeSwitch({
  isV2,
  isSubmitting,
  errorMessage,
  onChange,
  collapsed = false,
}) {
  return (
    <div className={`navigation-mode${collapsed ? " navigation-mode--collapsed" : ""}`}>
      <div className="navigation-mode__row">
        <span className="navigation-mode__label">
          {isSubmitting ? "Menyimpan..." : "Coba tampilan menu baru"}
        </span>
        <span className="navigation-mode__control">
          <input
            className="navigation-mode__input"
            type="checkbox"
            role="switch"
            aria-label="Tampilan menu baru"
            aria-checked={isV2}
            aria-busy={isSubmitting}
            checked={isV2}
            disabled={isSubmitting}
            title={isV2 ? "Kembali ke menu lama" : "Gunakan menu baru"}
            onChange={(event) => onChange(event.target.checked ? "menu_v2610" : "menu_v2609")}
          />
          <span className="navigation-mode__track" aria-hidden="true">
            <span className="navigation-mode__thumb" />
          </span>
        </span>
      </div>
      {errorMessage && (
        <p className="navigation-mode__error" role="alert">
          {errorMessage}
        </p>
      )}
    </div>
  );
}
