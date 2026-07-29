import { XCircle, X } from "lucide-react";

export default function ToastNotice({ message, onClose }) {
    if (!message) return null;

    return (
        <div className="position-fixed end-0 top-0 p-3" style={{ zIndex: 1080, maxWidth: 420, width: "100%" }}>
            <div
                className="bg-white d-flex align-items-start gap-3"
                style={{
                    border: "1px solid rgba(200, 72, 42, 0.25)",
                    borderLeft: "4px solid #c8482a",
                    borderRadius: 8,
                    boxShadow: "0 14px 35px rgba(26,43,76,0.12)",
                    padding: "0.85rem 0.9rem",
                }}
            >
                <XCircle size={18} color="#c8482a" className="flex-shrink-0 mt-1" />
                <div className="flex-grow-1" style={{ minWidth: 0 }}>
                    <div className="body-font fw-semibold mb-1" style={{ color: "var(--airmail-ink)", fontSize: "0.86rem" }}>
                        Data belum sesuai
                    </div>
                    <div className="body-font" style={{ color: "var(--airmail-ink)", opacity: 0.68, fontSize: "0.8rem" }}>
                        {message}
                    </div>
                </div>
                <button
                    type="button"
                    onClick={onClose}
                    className="btn p-0 d-flex align-items-center justify-content-center flex-shrink-0"
                    style={{ width: 24, height: 24, color: "var(--airmail-ink)", opacity: 0.65 }}
                >
                    <X size={16} />
                </button>
            </div>
        </div>
    );
}
