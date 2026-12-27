import "./BarAttachmentPreviewModal.css";

import { Download, Maximize2, Minimize2 } from "lucide-react";
import { useEffect, useState } from "react";
import Modal from "react-bootstrap/Modal";

import { downloadAuditAttachment } from "./auditReportApi";
import { getAttachmentKind } from "./barAttachmentType";
import BarPdfPreview from "./BarPdfPreview";
import BarSpreadsheetPreview from "./BarSpreadsheetPreview";
import BarWordPreview from "./BarWordPreview";

export default function BarAttachmentPreviewModal({ recordId, sectionId, attachment, full, sheet, onFullChange, onSheetChange, onClose }) {
  const [blob, setBlob] = useState(null);
  const [imageUrl, setImageUrl] = useState("");
  const [error, setError] = useState("");
  const [downloading, setDownloading] = useState(false);
  const attachmentId = attachment?.id;
  const kind = attachment ? getAttachmentKind(attachment.file_name) : "other";

  useEffect(() => {
    if (!attachmentId || ["legacy-word", "other"].includes(kind)) return undefined;
    const controller = new AbortController();
    let image;
    downloadAuditAttachment(recordId, sectionId, attachmentId, { signal: controller.signal }).then((file) => {
      if (controller.signal.aborted) return;
      setBlob(file);
      if (kind === "image") { image = URL.createObjectURL(file); setImageUrl(image); }
    }).catch((requestError) => {
      if (!controller.signal.aborted) setError(requestError.response?.data?.message ?? "Lampiran gagal dimuat. Coba lagi atau unduh file.");
    });
    return () => { controller.abort(); if (image) URL.revokeObjectURL(image); };
  }, [attachmentId, kind, recordId, sectionId]);

  async function download() {
    setDownloading(true);
    setError("");
    try {
      const file = blob ?? await downloadAuditAttachment(recordId, sectionId, attachment.id);
      const url = URL.createObjectURL(file);
      const link = document.createElement("a");
      link.href = url;
      link.download = attachment.file_name;
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      setError("Lampiran gagal diunduh. Coba lagi.");
    } finally {
      setDownloading(false);
    }
  }

  return <Modal show centered onHide={onClose} dialogClassName={`bar-attachment-dialog${full ? " bar-attachment-dialog--full" : ""}`}>
    <Modal.Header closeButton>
      <Modal.Title className="bar-attachment-preview__title">{attachment?.file_name ?? "Lampiran tidak tersedia"}</Modal.Title>
    </Modal.Header>
    <div className="bar-attachment-preview__toolbar">
      <span>{attachment ? "Pratinjau lampiran" : "Periksa akses atau pilih lampiran lain."}</span>
      <div>
        {attachment && <button type="button" className="btn btn-sm btn-outline-primary" disabled={downloading} onClick={download}>
          <Download size={16} aria-hidden="true" /> {downloading ? "Mengunduh..." : "Unduh"}
        </button>}
        <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => onFullChange(!full)}>
          {full ? <Minimize2 size={16} aria-hidden="true" /> : <Maximize2 size={16} aria-hidden="true" />} {full ? "Ukuran awal" : "Lihat Penuh"}
        </button>
      </div>
    </div>
    <Modal.Body className="bar-attachment-preview__body">
      {!attachment ? <div className="bar-attachment-preview__message">Lampiran tidak ditemukan atau tidak dapat diakses.</div>
        : error ? <div className="alert alert-warning m-3" role="alert">{error}</div>
          : kind === "legacy-word" ? <div className="bar-attachment-preview__message">Pratinjau Word .doc belum tersedia. Silakan unduh untuk membukanya.</div>
            : kind === "other" ? <div className="bar-attachment-preview__message">Jenis file ini belum dapat ditampilkan. Silakan unduh untuk membukanya.</div>
              : !blob ? <div className="bar-attachment-preview__message" role="status">Memuat lampiran...</div>
                : kind === "image" ? <div className="bar-image-preview"><img src={imageUrl} alt={attachment.file_name} /></div>
                  : kind === "pdf" ? <BarPdfPreview blob={blob} />
                    : kind === "word" ? <BarWordPreview blob={blob} />
                      : <BarSpreadsheetPreview blob={blob} selectedSheet={sheet} onSheetChange={onSheetChange} />}
    </Modal.Body>
  </Modal>;
}
