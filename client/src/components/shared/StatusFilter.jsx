export default function StatusFilter({ activeFilter, onChange }) {
    const STATUS_FILTERS = [
        { key: "all", label: "Semua" },
        { key: "pending", label: "Pending" },
        { key: "at_origin", label: "Di Asal" },
        { key: "boxed", label: "Boxed" },
        { key: "ready_for_pickup", label: "Siap Pickup" },
        { key: "picked_up", label: "Dipickup" },
        { key: "in_transit", label: "Berjalan" },
        { key: "at_location", label: "Tiba" },
        { key: "completed", label: "Selesai" },
        { key: "cancelled", label: "Batal" },
    ];
    
    return (
        <div className="d-flex gap-2 overflow-auto pb-1">
            {STATUS_FILTERS.map((filter) => {
                const isActive = activeFilter === filter.key;

                return (
                    <button
                        key={filter.key}
                        type="button"
                        onClick={() => onChange(filter.key)}
                        className="btn body-font fw-semibold flex-shrink-0"
                        style={{
                            backgroundColor: isActive ? "var(--airmail-mid)" : "#fff",
                            color: isActive ? "var(--airmail-white)" : "var(--airmail-ink)",
                            border: "1px solid var(--airmail-pale)",
                            borderRadius: 999,
                            padding: "0.45rem 0.85rem",
                            fontSize: "0.78rem",
                        }}
                    >
                        {filter.label}
                    </button>
                );
            })}
        </div>
    );
}