import "./BaTypeTemplatePreviewModal.css";

import { Download, FileText, Maximize2, Minimize2 } from "lucide-react";
import { useEffect, useState } from "react";
import Modal from "react-bootstrap/Modal";

import WordDocumentPreview from "@/components/preview/WordDocumentPreview";
import { getBaTypeTemplate } from "@/features/admin/api/berita-acara/adminBaTypeApi";

import { getTemplateFileName } from "./baTypeTemplate";

export default function BaTypeTemplatePreviewModal({ type, onClose }) {
  const [blob, setBlob] = useState(null);
  const [loadError, setLoadError] = useState("");
  const [actionError, setActionError] = useState("");
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);
  const [full, setFull] = useState(false);
  const fileName = getTemplateFileName(type.template_url);

  useEffect(() => {
    const controller = new AbortController();
    getBaTypeTemplate(type.id, { signal: controller.signal })
      .then((file) => {
        if (controller.signal.aborted) return;
        setBlob(file);
        setLoadError("");
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setLoadError("Template Word gagal dimuat. Periksa koneksi lalu coba lagi.");
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [type.id]);

  async function download() {
    setDownloading(true);
    setActionError("");
    try {
      const file = blob ?? (await getBaTypeTemplate(type.id));
      if (!blob) setBlob(file);
      const url = URL.createObjectURL(file);
      const link = document.createElement("a");
      link.href = url;
      link.download = fileName;
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      setActionError("Template gagal diunduh. Coba lagi.");
    } finally {
      setDownloading(false);
    }
  }

  async function retryPreview() {
    setLoading(true);
    setLoadError("");
    try {
      setBlob(await getBaTypeTemplate(type.id));
    } catch {
      setLoadError("Template Word gagal dimuat. Periksa koneksi lalu coba lagi.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Modal
      show
      centered
      onHide={onClose}
      dialogClassName={`ba-template-preview-dialog${full ? " ba-template-preview-dialog--full" : ""}`}
    >
      <Modal.Header closeButton>
        <Modal.Title className="ba-template-preview__title">
          <span className="ba-template-preview__icon" aria-hidden="true">
            <FileText size={18} />
          </span>
          <span>
            <span className="ba-template-preview__heading">
              <strong>Pratinjau Template</strong>
              <span className="ba-template-preview__format">DOCX</span>
            </span>
            <small>{fileName}</small>
          </span>
        </Modal.Title>
      </Modal.Header>
      <div className="ba-template-preview__toolbar">
        <span className="ba-template-preview__type-chip">
          <span>Tipe</span> {type.name}
        </span>
        <div>
          <button
            type="button"
            className="btn btn-sm btn-outline-primary"
            disabled={downloading || loading}
            onClick={download}
          >
            <Download size={16} aria-hidden="true" />
            {downloading ? "Mengunduh..." : "Unduh"}
          </button>
          <button
            type="button"
            className="btn btn-sm btn-outline-secondary"
            onClick={() => setFull((value) => !value)}
          >
            {full ? (
              <Minimize2 size={16} aria-hidden="true" />
            ) : (
              <Maximize2 size={16} aria-hidden="true" />
            )}
            {full ? "Ukuran Awal" : "Lihat Penuh"}
          </button>
        </div>
      </div>
      {actionError && (
        <div className="alert alert-warning m-2" role="alert">
          {actionError}
        </div>
      )}
      <Modal.Body className="ba-template-preview__body">
        {blob ? (
          <WordDocumentPreview blob={blob} title={`Pratinjau ${fileName}`} />
        ) : loadError ? (
          <div className="ba-template-preview__message" role="alert">
            <p>{loadError}</p>
            <button type="button" className="btn btn-sm btn-outline-primary" onClick={retryPreview}>
              Coba Lagi
            </button>
          </div>
        ) : (
          <div className="ba-template-preview__message" role="status">
            Memuat template Word...
          </div>
        )}
      </Modal.Body>
    </Modal>
  );
}
