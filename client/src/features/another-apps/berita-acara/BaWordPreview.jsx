import { useEffect, useRef, useState } from "react";

import { renderBaDocument } from "./baWordDocument";

export default function BaWordPreview({ template, data, onError }) {
  const documentRef = useRef(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!template) return undefined;

    let cancelled = false;
    const timeout = setTimeout(async () => {
      try {
        setError("");
        const container = await renderBaDocument(template, data);
        if (!cancelled) {
          documentRef.current?.replaceChildren(...container.childNodes);
          onError?.(null);
        }
      } catch (renderError) {
        console.error(renderError);
        if (!cancelled) {
          setError("Gagal menampilkan preview dokumen.");
          onError?.(renderError);
        }
      }
    }, 300);

    return () => {
      cancelled = true;
      clearTimeout(timeout);
    };
  }, [data, onError, template]);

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
