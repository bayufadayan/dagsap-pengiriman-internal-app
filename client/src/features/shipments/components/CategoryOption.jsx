export default function CategoryOption({ icon: Icon, label, description, value, name, checked, onChange }) {
  return (
    <label
      htmlFor={`${name}-${value}`}
      className="d-flex align-items-center gap-3 flex-fill"
      style={{
        border: `1px solid ${checked ? "var(--airmail-mid)" : "#c3c6d6"}`,
        backgroundColor: checked ? "rgba(37, 99, 235, 0.06)" : "#fff",
        borderRadius: 8,
        padding: "0.85rem 1rem",
        cursor: "pointer",
        minWidth: 160,
        transition: "border-color 0.15s ease, background-color 0.15s ease",
      }}
    >
      <input
        type="radio"
        name={name}
        id={`${name}-${value}`}
        value={value}
        checked={checked}
        onChange={onChange}
        className="visually-hidden"
      />

      <div
        className="d-flex align-items-center justify-content-center flex-shrink-0"
        style={{
          width: 38,
          height: 38,
          borderRadius: 8,
          backgroundColor: checked ? "var(--airmail-mid)" : "var(--airmail-pale)",
          color: checked ? "var(--airmail-white)" : "var(--airmail-ink)",
          transition: "background-color 0.15s ease, color 0.15s ease",
        }}
      >
        <Icon size={18} />
      </div>

      <div style={{ minWidth: 0 }}>
        <div className="body-font fw-semibold" style={{ color: "var(--airmail-ink)", fontSize: "0.86rem" }}>
          {label}
        </div>
        {description && (
          <div className="body-font" style={{ color: "var(--airmail-ink)", opacity: 0.6, fontSize: "0.76rem" }}>
            {description}
          </div>
        )}
      </div>

      <div
        className="d-flex align-items-center justify-content-center flex-shrink-0 ms-auto"
        style={{
          width: 20,
          height: 20,
          borderRadius: "50%",
          border: `2px solid ${checked ? "var(--airmail-mid)" : "#c3c6d6"}`,
          backgroundColor: checked ? "var(--airmail-mid)" : "transparent",
        }}
      >
        {checked && (
          <div
            style={{
              width: 8,
              height: 8,
              borderRadius: "50%",
              backgroundColor: "var(--airmail-white)",
            }}
          />
        )}
      </div>
    </label>
  );
}
