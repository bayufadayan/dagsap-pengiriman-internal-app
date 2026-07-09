import { AlertCircle, X } from "lucide-react";

export default function ToastMessage({ type = "error", message, onClose }) {
    if (!message) return null;

    const isError = type === "error";

    return (
        <div className="position-fixed end-0 top-0 m-3" style={{ zIndex: 1060, maxWidth: 360, width: "calc(100% - 2rem)" }}>
            <div
                className="d-flex align-items-start gap-2"
                style={{
                    backgroundColor: "#fff",
                    border: `1px solid ${isError ? "rgba(200, 72, 42, 0.25)" : "var(--airmail-pale)"}`,
                    borderRadius: 10,
                    padding: "0.85rem",
                    boxShadow: "0 10px 28px rgba(26,43,76,0.1)",
                }}
            >
                <AlertCircle size={18} color={isError ? "#c8482a" : "var(--airmail-mid)"} />
                <div className="body-font flex-grow-1" style={{ color: "var(--airmail-ink)", fontSize: "0.84rem" }}>
                    {message}
                </div>
                <button
                    type="button"
                    onClick={onClose}
                    className="btn p-0"
                    style={{ color: "var(--airmail-ink)", opacity: 0.55 }}
                >
                    <X size={16} />
                </button>
            </div>
        </div>
    );
}
