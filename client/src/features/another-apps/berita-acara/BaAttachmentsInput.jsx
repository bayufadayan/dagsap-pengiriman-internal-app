import { Paperclip, X } from "lucide-react";
import { useRef, useState } from "react";

import { prepareBaAttachment } from "./baAttachments";

export default function BaAttachmentsInput({ attachments, onChange, onProcessingChange, disabled }) {
  const inputRef = useRef(null);
  const nextId = useRef(0);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState("");

  async function handleFiles(event) {
    const files = [...event.target.files];
    event.target.value = "";
    if (!files.length) return;
    setError("");
    setProcessing(true);
    onProcessingChange(true);
    const next = [...attachments];
    const errors = [];
    try {
      for (const file of files) {
        try {
          const pages = await prepareBaAttachment(file, next.flatMap((item) => item.pages));
          nextId.current += 1;
          next.push({ id: nextId.current, name: file.name, pages });
        } catch (fileError) {
          errors.push(`${file.name}: ${fileError.message || "Lampiran gagal diproses."}`);
        }
      }
      onChange(next);
      if (errors.length) setError(errors.join(" "));
    } finally {
      setProcessing(false);
      onProcessingChange(false);
    }
  }

  return (
    <section className="ba-attachments-input" aria-label="Lampiran">
      <div className="ba-attachments-input__heading">
        <div>
          <strong>Lampiran</strong>
          <p>Tambahkan gambar atau PDF jika diperlukan.</p>
        </div>
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,application/pdf"
          multiple
          hidden
          onChange={handleFiles}
        />
        <button
          type="button"
          className="btn btn-outline-primary"
          disabled={disabled || processing}
          onClick={() => inputRef.current?.click()}
        >
          <Paperclip size={16} aria-hidden="true" /> Tambah lampiran
        </button>
      </div>
      {processing && <p role="status">Memproses lampiran...</p>}
      {error && <p className="text-danger" role="alert">{error}</p>}
      {attachments.length > 0 && (
        <ul className="ba-attachments-input__list">
          {attachments.map((item) => (
            <li key={item.id}>
              <Paperclip size={16} aria-hidden="true" />
              <span>{item.name} · {item.pages.length} halaman</span>
              <button
                type="button"
                className="btn btn-sm btn-outline-secondary"
                aria-label={`Hapus ${item.name}`}
                disabled={disabled || processing}
                onClick={() => onChange(attachments.filter((attachment) => attachment.id !== item.id))}
              >
                <X size={16} aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
