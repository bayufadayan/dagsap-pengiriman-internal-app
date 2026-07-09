import { X } from "lucide-react";

export default function ToastApp({ message, tone = "danger", onClose }) {
    if (!message) return null;

    const isDanger = tone === "danger";

    return (
        <div
            className="position-fixed start-50 translate-middle-x"
            style={{
                top: 18,
                zIndex: 1080,
                width: "min(92vw, 520px)",
            }}
        >
            <div
                className="d-flex align-items-start justify-content-between gap-3 body-font"
                style={{
                    borderRadius: 8,
                    border: isDanger ? "1px solid rgba(200, 72, 42, 0.25)" : "1px solid var(--airmail-pale)",
                    backgroundColor: isDanger ? "#fff7f4" : "#fff",
                    color: isDanger ? "#c8482a" : "var(--airmail-ink)",
                    padding: "0.8rem 0.9rem",
                    boxShadow: "0 10px 30px rgba(26,43,76,0.08)",
                    fontSize: "0.84rem",
                }}
            >
                <span>{message}</span>
                <button
                    type="button"
                    onClick={onClose}
                    className="btn p-0 d-flex align-items-center justify-content-center"
                    style={{ color: "inherit" }}
                >
                    <X size={16} />
                </button>
            </div>
        </div>
    );
}