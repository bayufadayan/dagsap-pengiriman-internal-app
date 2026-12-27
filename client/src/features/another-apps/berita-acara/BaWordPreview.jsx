import { useEffect, useRef, useState } from "react";

import { renderBaDocument } from "./baWordDocument";

export default function BaWordPreview({ template, data, signatures, steps, onError }) {
  const documentRef = useRef(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!template) return undefined;

    let cancelled = false;
    const timeout = setTimeout(async () => {
      try {
        setError("");
        const container = await renderBaDocument(template, data, signatures, steps);
        if (!cancelled) {
          documentRef.current?.replaceChildren(...container.childNodes);
          onError?.(null);
        }
      } catch (renderError) {
        console.error(renderError);
        if (!cancelled) {
          const reason = String(renderError.message ?? "Kesalahan tidak diketahui").slice(0, 180);
          setError(
            reason.includes("Tanda tangan")
              ? reason
              : import.meta.env.DEV
                ? `Gagal menampilkan preview dokumen. ${reason}`
                : "Gagal menampilkan preview dokumen.",
          );
          onError?.(renderError);
        }
      }
    }, 300);

    return () => {
      cancelled = true;
      clearTimeout(timeout);
    };
  }, [data, onError, signatures, steps, template]);

  return (
    <div className="ba-preview">
      {error && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}
      <div className="ba-docx-content" ref={documentRef} />
    </div>
  );
}
