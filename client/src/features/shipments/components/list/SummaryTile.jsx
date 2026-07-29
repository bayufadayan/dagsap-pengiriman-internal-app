export default function SummaryTile({ label, value, icon: Icon, tone = "info" }) {
    const tones = {
        info: { bg: "var(--airmail-pale)", color: "var(--airmail-ink)" },
        done: { bg: "rgba(46, 125, 90, 0.12)", color: "#2e7d5a" },
        urgent: { bg: "rgba(200, 72, 42, 0.1)", color: "#c8482a" },
    };
    const selectedTone = tones[tone] || tones.info;

    return (
        <div className="tracking-row d-flex align-items-center justify-content-between gap-3" style={{ borderRadius: 8 }}>
            <div>
                <div className="tracking-code mb-1">{label}</div>
                <div
                    className="header-font fw-bold"
                    style={{ color: "var(--airmail-ink)", fontSize: "1.05rem", lineHeight: 1 }}
                >
                    {value}
                </div>
            </div>

            <div
                className="d-flex align-items-center justify-content-center"
                style={{
                    width: 34,
                    height: 34,
                    borderRadius: 6,
                    backgroundColor: selectedTone.bg,
                    color: selectedTone.color,
                }}
            >
                <Icon size={16} />
            </div>
        </div>
    );
}
