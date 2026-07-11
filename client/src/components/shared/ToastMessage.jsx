import {
    AlertCircle,
    CheckCircle2,
    Info,
    TriangleAlert,
    X,
} from "lucide-react";

const TOAST_CONFIG = {
    success: {
        title: "Berhasil",
        icon: CheckCircle2,
        color: "#2f855a",
        borderColor: "rgba(47, 133, 90, 0.25)",
        backgroundColor: "#f4fff8",
    },
    error: {
        title: "Gagal",
        icon: AlertCircle,
        color: "#c8482a",
        borderColor: "rgba(200, 72, 42, 0.25)",
        backgroundColor: "#fff8f5",
    },
    warning: {
        title: "Perhatian",
        icon: TriangleAlert,
        color: "#b7791f",
        borderColor: "rgba(183, 121, 31, 0.25)",
        backgroundColor: "#fffaf0",
    },
    info: {
        title: "Informasi",
        icon: Info,
        color: "var(--airmail-mid)",
        borderColor: "var(--airmail-pale)",
        backgroundColor: "#ffffff",
    },
};

export default function ToastMessage({
    type = "success",
    title,
    message,
    onClose,
}) {
    if (!message) return null;

    const config = TOAST_CONFIG[type] || TOAST_CONFIG.info;
    const Icon = config.icon;

    return (
        <div
            className="position-fixed end-0 top-0 p-3"
            style={{
                zIndex: 1300,
                width: "100%",
                maxWidth: 420,
                pointerEvents: "none",
            }}
        >
            <div
                role="alert"
                aria-live="polite"
                className="d-flex align-items-start gap-3"
                style={{
                    backgroundColor: config.backgroundColor,
                    border: `1px solid ${config.borderColor}`,
                    borderLeft: `4px solid ${config.color}`,
                    borderRadius: 10,
                    padding: "0.9rem 0.95rem",
                    boxShadow: "0 12px 32px rgba(26, 43, 76, 0.12)",
                    pointerEvents: "auto",
                }}
            >
                <Icon
                    size={18}
                    color={config.color}
                    className="flex-shrink-0 mt-1"
                />

                <div
                    className="flex-grow-1 body-font"
                    style={{
                        minWidth: 0,
                        color: "var(--airmail-ink)",
                    }}
                >
                    <div
                        className="fw-semibold mb-1"
                        style={{
                            fontSize: "0.86rem",
                        }}
                    >
                        {title || config.title}
                    </div>

                    <div
                        style={{
                            fontSize: "0.8rem",
                            lineHeight: 1.5,
                            opacity: 0.72,
                            overflowWrap: "anywhere",
                        }}
                    >
                        {message}
                    </div>
                </div>

                {onClose && (
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Tutup notifikasi"
                        className="btn p-0 d-flex align-items-center justify-content-center flex-shrink-0"
                        style={{
                            width: 24,
                            height: 24,
                            color: "var(--airmail-ink)",
                            opacity: 0.55,
                        }}
                    >
                        <X size={16} />
                    </button>
                )}
            </div>
        </div>
    );
}