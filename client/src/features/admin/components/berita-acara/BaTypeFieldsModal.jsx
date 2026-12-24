import "./BaTypeModal.css";

import { List } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import Modal from "react-bootstrap/Modal";

import { updateBaType } from "@/features/admin/api/berita-acara/adminBaTypeApi";

import BaTypeFields from "./BaTypeFields";
import { createBaTypeField, prepareBaTypeFields } from "./baTypeFieldUtils";

export default function BaTypeFieldsModal({ type, initialAdd, onClose, onSaved }) {
  const [fields, setFields] = useState(() => {
    const current = (type.fields ?? []).map(createBaTypeField);
    return initialAdd ? [...current, createBaTypeField()] : current;
  });
  const [initialExpandedId] = useState(() => initialAdd ? fields.at(-1)?.rowId : null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const errorRef = useRef(null);

  useEffect(() => {
    if (error) errorRef.current?.focus();
  }, [error]);

  async function save(event) {
    event.preventDefault();
    setError("");
    const { fields: cleanFields, error: fieldError } = prepareBaTypeFields(fields);
    if (fieldError) {
      setError(fieldError);
      return;
    }

    setSaving(true);
    try {
      const result = await updateBaType(type.id, { fields: cleanFields });
      onSaved(result?.cleanup_warning);
    } catch (requestError) {
      setError(requestError.response?.data?.message ?? "Fields gagal disimpan. Coba lagi.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal show centered scrollable size="lg" onHide={saving ? undefined : onClose}>
      <form className="ba-type-modal__form" onSubmit={save}>
        <Modal.Header closeButton={!saving}>
          <Modal.Title className="ba-type-modal__title">
            <List size={21} aria-hidden="true" /> Fields · {type.name}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body className="ba-type-modal__body">
          {error && <div ref={errorRef} className="alert alert-danger mb-0" role="alert" tabIndex={-1}>{error}</div>}
          <BaTypeFields
            fields={fields}
            setFields={setFields}
            saving={saving}
            initialExpandedId={initialExpandedId}
          />
        </Modal.Body>
        <Modal.Footer>
          <button type="button" className="btn btn-outline-secondary" disabled={saving} onClick={onClose}>
            Batal
          </button>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? "Menyimpan..." : "Simpan Fields"}
          </button>
        </Modal.Footer>
      </form>
    </Modal>
  );
}
