import { useEffect, useRef, useState } from "react";

export default function BarPdfPreview({ blob }) {
  const canvasRef = useRef(null);
  const [document, setDocument] = useState(null);
  const [pageNumber, setPageNumber] = useState(1);
  const [error, setError] = useState("");
  const [rendering, setRendering] = useState(true);

  useEffect(() => {
    let active = true;
    let task;
    Promise.all([import("pdfjs-dist"), import("pdfjs-dist/build/pdf.worker.min.mjs?url"), blob.arrayBuffer()])
      .then(([pdfjs, worker, buffer]) => {
        if (!active) return null;
        pdfjs.GlobalWorkerOptions.workerSrc = worker.default;
        task = pdfjs.getDocument({ data: new Uint8Array(buffer) });
        return task.promise;
      }).then((pdf) => { if (active && pdf) setDocument(pdf); })
      .catch(() => { if (active) setError("PDF gagal ditampilkan. Pastikan file tidak terkunci atau unduh untuk membukanya."); });
    return () => { active = false; task?.destroy(); };
  }, [blob]);

  useEffect(() => {
    if (!document) return undefined;
    let active = true;
    let renderTask;
    document.getPage(pageNumber).then((page) => {
      if (!active || !canvasRef.current) return null;
      const base = page.getViewport({ scale: 1 });
      const scale = Math.min(1.6, 2400 / Math.max(base.width, base.height));
      const viewport = page.getViewport({ scale });
      const canvas = canvasRef.current;
      canvas.width = Math.ceil(viewport.width);
      canvas.height = Math.ceil(viewport.height);
      const context = canvas.getContext("2d");
      if (!context) throw new Error("Canvas tidak tersedia");
      renderTask = page.render({ canvasContext: context, canvas, viewport, background: "#fff" });
      return renderTask.promise;
    }).then(() => { if (active) setRendering(false); })
      .catch(() => { if (active) setError("Halaman PDF gagal ditampilkan. Silakan unduh untuk membukanya."); });
    return () => { active = false; renderTask?.cancel(); };
  }, [document, pageNumber]);

  if (error) return <div className="alert alert-warning m-3" role="alert">{error}</div>;
  return <div className="bar-pdf-preview">
    <div className="bar-pdf-preview__toolbar">
      <button type="button" disabled={!document || rendering || pageNumber <= 1} onClick={() => { setRendering(true); setPageNumber((value) => value - 1); }}>Sebelumnya</button>
      <span>{document ? `Halaman ${pageNumber} dari ${document.numPages}` : "Membuka PDF..."}</span>
      <button type="button" disabled={!document || rendering || pageNumber >= document.numPages} onClick={() => { setRendering(true); setPageNumber((value) => value + 1); }}>Berikutnya</button>
    </div>
    <div className="bar-pdf-preview__scroll" tabIndex={0} aria-label="Pratinjau PDF">
      {rendering && <p role="status">Memuat halaman PDF...</p>}
      <canvas ref={canvasRef} aria-label={`Halaman PDF ${pageNumber}`} />
    </div>
  </div>;
}
