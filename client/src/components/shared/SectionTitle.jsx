export default function SectionTitle({ icon: Icon, title, description }) {
    return (
        <div className="d-flex align-items-start gap-2 mb-3">
            <div
                className="d-flex align-items-center justify-content-center flex-shrink-0"
                style={{
                    width: 34,
                    height: 34,
                    borderRadius: 6,
                    backgroundColor: "var(--airmail-pale)",
                    color: "var(--airmail-ink)",
                }}
            >
                <Icon size={17} strokeWidth={2.1} />
            </div>

            <div>
                <h2 className="header-font fw-bold mb-1" style={{ color: "var(--airmail-ink)", fontSize: "1.02rem" }}>
                    {title}
                </h2>
                {description && (
                    <p className="body-font mb-0" style={{ color: "var(--airmail-ink)", opacity: 0.62, fontSize: "0.8rem" }}>
                        {description}
                    </p>
                )}
            </div>
        </div>
    );
}