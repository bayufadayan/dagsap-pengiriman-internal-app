import { Check, ChevronRight, Star } from "lucide-react";
import { useEffect, useId, useRef } from "react";

export function DefaultSelectionPreview({ children, confirmation, closing = false }) {
  return (
    <div className={`ba-type-flow__preview${confirmation ? " ba-type-flow__preview--confirming" : ""}${closing ? " ba-type-flow__preview--closing" : ""}`}>
      <div className="ba-type-flow__preview-content" inert={Boolean(confirmation)}>
        {children}
      </div>
      {confirmation}
    </div>
  );
}

export default function BaTypeDefaultConfirmation({ title, description, sequenceLabel, items = [], sequenceText, saving, closing, error, onCancel, onConfirm }) {
  const titleId = useId();
  const descriptionId = useId();
  const panelRef = useRef(null);
  const cancelRef = useRef(null);
  const confirmRef = useRef(null);

  useEffect(() => { cancelRef.current?.focus({ preventScroll: true }); }, []);
  useEffect(() => {
    if (saving || closing) panelRef.current?.focus({ preventScroll: true });
  }, [saving, closing]);

  return (
    <div
      ref={panelRef}
      className={`ba-type-flow__confirm-overlay${closing ? " ba-type-flow__confirm-overlay--closing" : ""}`}
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      tabIndex={-1}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          event.stopPropagation();
          if (!saving && !closing) onCancel();
        }
        if (event.key === "Tab") {
          if (saving || closing) {
            event.preventDefault();
            panelRef.current?.focus();
          } else if (document.activeElement === panelRef.current) {
            event.preventDefault();
            (event.shiftKey ? confirmRef : cancelRef).current?.focus();
          } else if (event.shiftKey && document.activeElement === cancelRef.current) {
            event.preventDefault();
            confirmRef.current?.focus();
          } else if (!event.shiftKey && document.activeElement === confirmRef.current) {
            event.preventDefault();
            cancelRef.current?.focus();
          }
        }
      }}
    >
      <div className="ba-type-flow__confirm-content">
        <div className="ba-type-flow__confirm-heading">
          <h3 id={titleId}><Star size={18} aria-hidden="true" />{title}</h3>
          <svg className="ba-type-flow__confirm-heading-art" viewBox="0 0 108 32" aria-hidden="true" focusable="false">
            <path d="M15 16H93" fill="none" stroke="currentColor" strokeWidth="1.5" strokeDasharray="3 3" />
            <circle cx="15" cy="16" r="7" fill="#e7f2ff" stroke="currentColor" strokeWidth="1.5" />
            <circle cx="54" cy="16" r="7" fill="#e7f2ff" stroke="currentColor" strokeWidth="1.5" />
            <circle cx="93" cy="16" r="9" fill="#d5e8fc" stroke="currentColor" strokeWidth="1.5" />
            <path d="m89 16 3 3 5-6" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        <div id={descriptionId} className="ba-type-flow__confirm-description">
          <p>{description}</p>
          {sequenceText ? <p>{sequenceText}</p> : <div className="ba-type-flow__confirm-sequence">
            <span className="ba-type-flow__confirm-count">{sequenceLabel}</span>
            <div className="ba-type-flow__confirm-steps">
              {items.map((item, index) => (
                <span className="ba-type-flow__confirm-role" key={item.id ?? index}>
                  {index > 0 && <ChevronRight size={14} aria-hidden="true" />}
                  <span className="ba-type-flow__confirm-role-chip">{item.label}</span>
                </span>
              ))}
              {items.length > 0 && (
                <span className="ba-type-flow__confirm-role ba-type-flow__confirm-end">
                  <ChevronRight size={14} aria-hidden="true" />
                  <span className="ba-type-flow__confirm-end-chip">Selesai</span>
                </span>
              )}
              {!items.length && <span className="ba-type-flow__confirm-count">Belum ada langkah</span>}
            </div>
          </div>}
        </div>
        {error && <p className="ba-type-flow__confirm-error" role="alert">{error}</p>}
        <div className="ba-type-flow__confirm-footer">
          <button ref={cancelRef} type="button" className="ba-type-flow__confirm-cancel" disabled={saving || closing} onClick={onCancel}>Batal</button>
          <button ref={confirmRef} type="button" className="ba-type-flow__confirm-submit" disabled={saving || closing} onClick={onConfirm}>
            {!saving && <Check size={15} aria-hidden="true" />}{saving ? "Menyimpan..." : "Jadikan Default"}
          </button>
        </div>
      </div>
    </div>
  );
}
