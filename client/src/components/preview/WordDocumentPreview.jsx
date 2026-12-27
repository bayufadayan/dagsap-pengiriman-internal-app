import "./WordDocumentPreview.css";

import { useEffect, useRef, useState } from "react";

// User-provided DOCX content renders in a sandboxed iframe with a restrictive CSP.
const blankDocument = `<!doctype html><html><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data: blob:; font-src data:; style-src 'unsafe-inline'"><style>body{margin:0;background:#e9eef3}.docx-wrapper{padding:18px !important}a{color:inherit;text-decoration:none;pointer-events:none}</style></head><body></body></html>`;

export default function WordDocumentPreview({ blob, className = "", title = "Pratinjau dokumen Word" }) {
  const activeRef = useRef(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    activeRef.current = true;
    return () => {
      activeRef.current = false;
    };
  }, []);

  async function renderWord(event) {
    const frame = event.currentTarget;
    try {
      const target = frame.contentDocument;
      if (!target?.body || !target.head) throw new Error("Pratinjau tidak tersedia");
      const { renderAsync } = await import("docx-preview");
      if (!activeRef.current) return;
      await renderAsync(blob, target.body, target.head, {
        inWrapper: true,
        breakPages: true,
        useBase64URL: true,
        ignoreFonts: true,
        renderAltChunks: false,
      });
      if (activeRef.current) setLoading(false);
    } catch {
      if (activeRef.current) {
        setLoading(false);
        setError("Dokumen Word gagal ditampilkan. Silakan unduh untuk membukanya.");
      }
    }
  }

  return (
    <div className={`word-document-preview ${className}`.trim()}>
      {loading && (
        <div className="word-document-preview__status" role="status">
          Membuka dokumen Word...
        </div>
      )}
      {error && (
        <div className="alert alert-warning m-3" role="alert">
          {error}
        </div>
      )}
      <iframe
        title={title}
        sandbox="allow-same-origin"
        srcDoc={blankDocument}
        onLoad={renderWord}
        hidden={Boolean(error)}
      />
    </div>
  );
}
