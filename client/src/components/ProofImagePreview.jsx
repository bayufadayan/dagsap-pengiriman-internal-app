import { useEffect, useState } from "react";
import { Download, Maximize2, X } from "lucide-react";

import { downloadFileFromUrl } from "@/utils/assetHelpers";

export default function ProofImagePreview({ src, alt, width = 132, height = 88 }) {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (!isOpen) return undefined;

    const previousOverflow = document.body.style.overflow;
    const handleKeyDown = (event) => {
      if (event.key === "Escape") setIsOpen(false);
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  if (!src) return null;

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="position-relative overflow-hidden p-0 flex-shrink-0"
        style={{
          width,
          height,
          border: "1px solid #c3c6d6",
          borderRadius: 8,
          backgroundColor: "#f6f9fd",
        }}
        aria-label="Perbesar foto bukti"
      >
        <img src={src} alt={alt} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
        <span
          className="position-absolute d-flex align-items-center justify-content-center"
          style={{
            right: 6,
            bottom: 6,
            width: 28,
            height: 28,
            borderRadius: 6,
            color: "#fff",
            backgroundColor: "rgba(8, 35, 78, 0.78)",
          }}
        >
          <Maximize2 size={15} />
        </span>
      </button>

      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Pratinjau foto bukti"
          onClick={(event) => {
            if (event.target === event.currentTarget) setIsOpen(false);
          }}
          className="position-fixed d-flex align-items-center justify-content-center p-3"
          style={{ inset: 0, zIndex: 2000, backgroundColor: "rgba(4, 18, 39, 0.82)" }}
        >
          <div className="position-absolute d-flex align-items-center gap-2" style={{ top: 18, right: 18 }}>
            <button
              type="button"
              onClick={() => downloadFileFromUrl(src, `bukti-foto-${Date.now()}.jpg`)}
              className="d-flex align-items-center justify-content-center gap-2 fw-semibold"
              style={{
                minHeight: 42,
                padding: "0 0.9rem",
                border: 0,
                borderRadius: 999,
                color: "#fff",
                backgroundColor: "var(--airmail-mid)",
                fontSize: "0.82rem",
              }}
            >
              <Download size={17} />
              Unduh
            </button>

            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="d-flex align-items-center justify-content-center"
              style={{
                width: 42,
                height: 42,
                border: 0,
                borderRadius: 999,
                color: "#fff",
                backgroundColor: "rgba(255, 255, 255, 0.16)",
              }}
              aria-label="Tutup foto"
            >
              <X size={24} />
            </button>
          </div>

          <img
            src={src}
            alt={alt}
            style={{
              maxWidth: "min(1100px, 94vw)",
              maxHeight: "88vh",
              objectFit: "contain",
              borderRadius: 10,
              backgroundColor: "#fff",
              boxShadow: "0 22px 70px rgba(0, 0, 0, 0.42)",
            }}
          />
        </div>
      )}
    </>
  );
}
