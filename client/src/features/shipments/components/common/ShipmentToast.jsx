import { AlertTriangle, CheckCircle2, X } from "lucide-react";

export default function ShipmentToast({ toast, onClose }) {
  if (!toast) return null;

  const isError = toast.type === "error";

  return (
    <div
      className="position-fixed"
      style={{
        right: 16,
        top: 16,
        zIndex: 1090,
        width: "min(360px, calc(100vw - 32px))",
      }}
    >
      <div
        className="bg-white d-flex align-items-start gap-3"
        style={{
          border: `1px solid ${isError ? "rgba(200, 72, 42, 0.25)" : "var(--airmail-pale)"}`,
          borderRadius: 8,
          padding: "0.9rem",
          boxShadow: "0 10px 30px rgba(26,43,76,0.1)",
        }}
      >
        <div
          className="d-flex align-items-center justify-content-center flex-shrink-0"
          style={{
            width: 32,
            height: 32,
            borderRadius: 6,
            backgroundColor: isError
              ? "rgba(200, 72, 42, 0.1)"
              : "var(--airmail-pale)",
            color: isError ? "#c8482a" : "var(--airmail-ink)",
          }}
        >
          {isError ? (
            <AlertTriangle size={16} />
          ) : (
            <CheckCircle2 size={16} />
          )}
        </div>

        <div className="flex-grow-1" style={{ minWidth: 0 }}>
          <div
            className="body-font fw-semibold mb-1"
            style={{ color: "var(--airmail-ink)", fontSize: "0.86rem" }}
          >
            {isError ? "Terjadi Kesalahan" : "Berhasil"}
          </div>
          <div
            className="body-font"
            style={{
              color: "var(--airmail-ink)",
              opacity: 0.68,
              fontSize: "0.8rem",
            }}
          >
            {toast.message}
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="btn p-0 d-flex align-items-center justify-content-center"
          style={{ color: "var(--airmail-ink)", opacity: 0.55 }}
        >
          <X size={16} />
        </button>
      </div>
    </div>
  );
}
