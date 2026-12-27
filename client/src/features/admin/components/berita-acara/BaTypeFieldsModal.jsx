import "./BaTypeModal.css";

import { List } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import Modal from "react-bootstrap/Modal";

import { updateBaType } from "@/features/admin/api/berita-acara/adminBaTypeApi";

import BaTypeFields from "./BaTypeFields";
import { createBaTypeField, prepareBaTypeFields } from "./baTypeFieldUtils";

function getFieldsSnapshot(fields) {
  return JSON.stringify(fields.map(({ key, label, type, required, options, default_source }) => ({
    key, label, type, required, ...(default_source && { default_source }), ...(type === "select" && { options }),
  })));
}

export default function BaTypeFieldsModal({ type, initialAdd, onClose, onSaved }) {
  const [fields, setFields] = useState(() => {
    const current = (type.fields ?? []).map(createBaTypeField);
    return initialAdd ? [...current, createBaTypeField()] : current;
  });
  const [initialExpandedId] = useState(() => initialAdd ? fields.at(-1)?.rowId : null);
  const [initialSnapshot] = useState(() =>
    getFieldsSnapshot(initialAdd ? fields.slice(0, -1) : fields),
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [validationTarget, setValidationTarget] = useState(null);
  const [optionsPanelId, setOptionsPanelId] = useState(null);
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  const errorRef = useRef(null);
  const discardRef = useRef(null);
  const dirty = getFieldsSnapshot(fields) !== initialSnapshot;

  useEffect(() => {
    if (error && !validationTarget) errorRef.current?.focus();
  }, [error, validationTarget]);

  useEffect(() => {
    if (confirmDiscard) discardRef.current?.focus();
  }, [confirmDiscard]);

  function clearValidation() {
    if (error) setError("");
    if (validationTarget) setValidationTarget(null);
  }

  function requestClose() {
    if (dirty) setConfirmDiscard(true);
    else onClose();
  }

  async function save(event) {
    event.preventDefault();
    setError("");
    setValidationTarget(null);
    const { fields: cleanFields, error: fieldError, target } = prepareBaTypeFields(fields);
    if (fieldError) {
      setValidationTarget(target ?? null);
      if (target?.control === "options") setOptionsPanelId(target.rowId);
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
    <Modal
      show
      centered
      scrollable
      size="xl"
      dialogClassName="ba-type-fields-dialog ba-type-editor-dialog"
      aria-labelledby="ba-type-fields-title"
      onHide={saving ? undefined : requestClose}
    >
      <form className="ba-type-modal__form" onSubmit={save}>
        <Modal.Header closeButton={!saving}>
          <Modal.Title id="ba-type-fields-title" className="ba-type-modal__title">
            <List size={21} aria-hidden="true" /> Fields · {type.name}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body className="ba-type-modal__body">
          {confirmDiscard && (
            <div ref={discardRef} className="alert alert-warning mb-0" role="alert" tabIndex={-1}>
              <p className="mb-2">Ada perubahan yang belum disimpan. Buang perubahan ini?</p>
              <div className="d-flex flex-wrap gap-2">
                <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => setConfirmDiscard(false)}>
                  Lanjut mengedit
                </button>
                <button type="button" className="btn btn-sm btn-danger" onClick={onClose}>
                  Buang perubahan
                </button>
              </div>
            </div>
          )}
          {error && <div ref={errorRef} className="alert alert-danger mb-0" role="alert" tabIndex={-1}>{error}</div>}
          <BaTypeFields
            fields={fields}
            setFields={setFields}
            saving={saving}
            initialExpandedId={initialExpandedId}
            validationTarget={validationTarget}
            onChange={clearValidation}
            optionsPanelId={optionsPanelId}
            onOptionsPanelChange={setOptionsPanelId}
          />
        </Modal.Body>
        <Modal.Footer>
          {optionsPanelId ? (
            <button type="button" className="btn btn-outline-secondary" onClick={() => setOptionsPanelId(null)}>
              Kembali ke Fields
            </button>
          ) : (
            <>
              <button type="button" className="btn btn-outline-secondary" disabled={saving} onClick={requestClose}>
                Batal
              </button>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? "Menyimpan..." : "Simpan Fields"}
              </button>
            </>
          )}
        </Modal.Footer>
      </form>
    </Modal>
  );
}
