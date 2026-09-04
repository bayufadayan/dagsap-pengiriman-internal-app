import ModalShell from "@/components/shared/ModalShell";
import { AlertTriangle, Download, X } from "lucide-react";

export default function PrintFallbackModal({ message, onClose, onDownloadPdf }) {
  return (
    <ModalShell maxWidth={500} onClose={onClose}>
      <div className="p-3 p-md-4">
        <div className="d-flex align-items-start justify-content-between gap-3 mb-3">
          <div className="d-flex align-items-start gap-3">
            <div
              className="d-flex align-items-center justify-content-center flex-shrink-0"
              style={{
                width: 42,
                height: 42,
                color: "#b45309",
                backgroundColor: "#fff7ed",
                borderRadius: 8,
              }}
            >
              <AlertTriangle size={21} />
            </div>
            <div>
              <h2
                className="header-font fw-bold mb-1"
                style={{ color: "var(--airmail-ink)", fontSize: "1.05rem" }}
              >
                Preview print tidak dapat dibuka
              </h2>
              <p
                className="body-font mb-0"
                style={{ color: "var(--airmail-ink)", opacity: 0.65, fontSize: "0.82rem", lineHeight: 1.55 }}
              >
                {message ||
                  "Browser mungkin memblokir pop-up atau tidak mendukung preview print otomatis. Download PDF, lalu buka dan print file tersebut secara manual."}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="btn d-flex align-items-center justify-content-center flex-shrink-0"
            style={{
              width: 34,
              height: 34,
              borderRadius: 6,
              border: "1px solid var(--airmail-pale)",
              color: "var(--airmail-ink)",
            }}
            aria-label="Tutup pemberitahuan print"
          >
            <X size={16} />
          </button>
        </div>

        <div
          className="body-font mb-4"
          style={{
            color: "var(--airmail-ink)",
            backgroundColor: "rgba(234, 241, 251, 0.45)",
            border: "1px solid var(--airmail-pale)",
            borderRadius: 8,
            padding: "0.85rem",
            fontSize: "0.8rem",
          }}
        >
          File PDF memiliki isi yang sama dengan dokumen print dan dapat dicetak melalui aplikasi pembaca PDF.
        </div>

        <div className="d-flex flex-column-reverse flex-sm-row justify-content-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="btn d-flex align-items-center justify-content-center fw-semibold"
            style={{
              border: "1px solid var(--airmail-pale)",
              color: "var(--airmail-ink)",
              borderRadius: 6,
              minHeight: 44,
              padding: "0 1rem",
              fontSize: "0.84rem",
            }}
          >
            Tutup
          </button>
          <button
            type="button"
            onClick={onDownloadPdf}
            className="btn d-flex align-items-center justify-content-center gap-2 fw-semibold"
            style={{
              color: "var(--airmail-white)",
              backgroundColor: "var(--airmail-mid)",
              border: "none",
              borderRadius: 6,
              minHeight: 44,
              padding: "0 1rem",
              fontSize: "0.84rem",
            }}
          >
            <Download size={16} />
            Download PDF
          </button>
        </div>
      </div>
    </ModalShell>
  );
}
