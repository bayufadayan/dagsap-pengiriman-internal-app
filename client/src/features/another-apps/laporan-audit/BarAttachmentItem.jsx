import { Download, File, FileImage, FileSpreadsheet, FileText, Trash2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { downloadAuditAttachment } from "./auditReportApi";
import { formatAttachmentSize, getAttachmentKind } from "./barAttachmentType";

const icons = { image: FileImage, pdf: FileText, word: FileText, "legacy-word": FileText, excel: FileSpreadsheet, other: File };
const labels = { image: "JPG", pdf: "PDF", word: "WORD", "legacy-word": "WORD", excel: "EXCEL", other: "FILE" };

export default function BarAttachmentItem({ recordId, sectionId, attachment, canEdit, saving, onPreview, onDownload, onDelete }) {
  const kind = getAttachmentKind(attachment.file_name);
  const Icon = icons[kind];
  const itemRef = useRef(null);
  const [visible, setVisible] = useState(false);
  const [thumbnail, setThumbnail] = useState("");
  const size = formatAttachmentSize(attachment.file_size);

  useEffect(() => {
    if (kind !== "image") return undefined;
    if (!("IntersectionObserver" in window)) {
      const timer = window.setTimeout(() => setVisible(true), 0);
      return () => window.clearTimeout(timer);
    }
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) { setVisible(true); observer.disconnect(); }
    }, { rootMargin: "150px" });
    if (itemRef.current) observer.observe(itemRef.current);
    return () => observer.disconnect();
  }, [kind]);

  useEffect(() => {
    if (kind !== "image" || !visible) return undefined;
    const controller = new AbortController();
    let objectUrl;
    downloadAuditAttachment(recordId, sectionId, attachment.id, { signal: controller.signal }).then((blob) => {
      if (!controller.signal.aborted) { objectUrl = URL.createObjectURL(blob); setThumbnail(objectUrl); }
    }).catch(() => {});
    return () => { controller.abort(); if (objectUrl) URL.revokeObjectURL(objectUrl); };
  }, [attachment.id, kind, recordId, sectionId, visible]);

  return (
    <div ref={itemRef} id={`bar-attachment-${attachment.id}`} className="bar-attachment-item">
      <button type="button" className="bar-attachment-item__open" onClick={onPreview} aria-label={`Lihat ${attachment.file_name}`}>
        <span className={`bar-attachment-item__thumbnail bar-attachment-item__thumbnail--${kind}`}>
          {thumbnail ? <img src={thumbnail} alt="" /> : <><Icon size={20} aria-hidden="true" /><span>{labels[kind]}</span></>}
        </span>
        <span className="bar-attachment-item__description"><strong>{attachment.file_name}</strong><small>{size || labels[kind]}</small></span>
      </button>
      <button type="button" className="btn btn-sm btn-outline-primary" aria-label={`Unduh ${attachment.file_name}`} onClick={onDownload}>
        <Download size={16} aria-hidden="true" />
      </button>
      {canEdit && <button type="button" className="btn btn-sm btn-outline-danger" disabled={saving}
        aria-label={`Hapus ${attachment.file_name}`} onClick={onDelete}><Trash2 size={16} aria-hidden="true" /></button>}
    </div>
  );
}
