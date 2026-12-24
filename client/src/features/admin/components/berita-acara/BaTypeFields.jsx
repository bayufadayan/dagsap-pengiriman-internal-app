import "./BaTypeFields.css";

import { ChevronUp, LockKeyhole, Pencil, Plus, Trash2, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { createBaTypeField } from "./baTypeFieldUtils";

const fieldTypes = {
  string: "Text",
  number: "Angka",
  date: "Tanggal",
  select: "Dropdown",
  textarea: "Teks panjang",
};

export default function BaTypeFields({ fields, setFields, saving, showSystem = false, initialExpandedId = null }) {
  const [expandedId, setExpandedId] = useState(initialExpandedId);
  const labelInputRef = useRef(null);

  useEffect(() => {
    if (expandedId) labelInputRef.current?.focus();
  }, [expandedId]);

  function updateField(rowId, changes) {
    setFields((current) =>
      current.map((field) => (field.rowId === rowId ? { ...field, ...changes } : field)),
    );
  }

  function addField() {
    const field = createBaTypeField();
    setFields((current) => [...current, field]);
    setExpandedId(field.rowId);
  }

  function removeField(rowId) {
    setFields((current) => current.filter((field) => field.rowId !== rowId));
    setExpandedId(null);
  }

  return (
    <div className={`ba-type-fields${showSystem ? " ba-type-modal__section" : ""}`}>
      <div className="ba-type-fields__heading">
        <div>
          <h3>Fields Template</h3>
          <p>Key mencocokkan placeholder pada template Word.</p>
        </div>
        <button type="button" className="btn btn-sm btn-outline-primary" disabled={saving} onClick={addField}>
          <Plus size={16} aria-hidden="true" /> Tambah Field
        </button>
      </div>

      <div className="ba-type-fields__list">
        {showSystem && (
          <div className="ba-type-fields__row ba-type-fields__row--system">
            <div className="ba-type-fields__identity">
              <strong>Nomor BA</strong>
              <span className="ba-type-fields__key">{"{ba_number}"}</span>
            </div>
            <span className="ba-type-fields__badge ba-type-fields__badge--system">
              <LockKeyhole size={14} aria-hidden="true" /> Sistem
            </span>
          </div>
        )}
        {fields.map((field, index) => {
          const expanded = expandedId === field.rowId;
          const editorId = `ba-field-editor-${field.rowId}`;
          const options = field.options ?? [];
          return (
            <div className="ba-type-fields__item" key={field.rowId}>
              <div className="ba-type-fields__row">
                <div className="ba-type-fields__identity">
                  <strong>{field.label || field.key || `Field baru ${index + 1}`}</strong>
                  {field.key && <span className="ba-type-fields__key">{`{${field.key}}`}</span>}
                </div>
                <span className="ba-type-fields__badge ba-type-fields__badge--type">
                  {fieldTypes[field.type] ?? field.type}
                </span>
                <span className={`ba-type-fields__badge ba-type-fields__badge--${field.required ? "required" : "optional"}`}>
                  {field.required ? "Wajib" : "Opsional"}
                </span>
                <button
                  type="button"
                  className="ba-type-fields__edit"
                  disabled={saving}
                  aria-label={`${expanded ? "Tutup editor" : "Edit"} ${field.label || field.key || "field baru"}`}
                  aria-expanded={expanded}
                  aria-controls={editorId}
                  onClick={() => setExpandedId(expanded ? null : field.rowId)}
                >
                  {expanded ? <ChevronUp size={17} aria-hidden="true" /> : <Pencil size={16} aria-hidden="true" />}
                </button>
              </div>
              {expanded && (
                <fieldset className="ba-type-fields__editor" id={editorId} disabled={saving}>
                  <div className="ba-type-fields__inputs">
                    <label>
                      Label
                      <input
                        ref={labelInputRef}
                        className="form-control"
                        maxLength={100}
                        placeholder="Contoh: Nama Customer"
                        value={field.label}
                        onChange={(event) => updateField(field.rowId, { label: event.target.value })}
                      />
                    </label>
                    <label>
                      Key placeholder
                      <input
                        className="form-control"
                        maxLength={100}
                        placeholder="Contoh: customer_name"
                        value={field.key}
                        onChange={(event) => updateField(field.rowId, { key: event.target.value })}
                      />
                    </label>
                    <label>
                      Tipe
                      <select
                        className="form-select"
                        value={field.type}
                        onChange={(event) => updateField(field.rowId, { type: event.target.value })}
                      >
                        {Object.entries(fieldTypes).map(([value, label]) => (
                          <option key={value} value={value}>{label}</option>
                        ))}
                      </select>
                    </label>
                    <label className="ba-type-fields__required form-check form-switch">
                      <input
                        className="form-check-input"
                        type="checkbox"
                        checked={field.required}
                        onChange={(event) => updateField(field.rowId, { required: event.target.checked })}
                      />
                      Wajib diisi
                    </label>
                  </div>
                  {field.type === "select" && (
                    <div className="ba-type-fields__options">
                      <strong>Opsi Dropdown</strong>
                      {options.map((option, optionIndex) => (
                        <div className="ba-type-fields__option" key={optionIndex}>
                          <input
                            className="form-control"
                            aria-label={`Opsi ${optionIndex + 1} untuk ${field.label || "field"}`}
                            maxLength={100}
                            value={option}
                            onChange={(event) =>
                              updateField(field.rowId, {
                                options: options.map((value, index) =>
                                  index === optionIndex ? event.target.value : value,
                                ),
                              })
                            }
                          />
                          <button
                            type="button"
                            className="ba-type-fields__edit"
                            aria-label={`Hapus opsi ${optionIndex + 1}`}
                            onClick={() => updateField(field.rowId, {
                              options: options.filter((_, index) => index !== optionIndex),
                            })}
                          >
                            <X size={16} aria-hidden="true" />
                          </button>
                        </div>
                      ))}
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-primary align-self-start"
                        onClick={() => updateField(field.rowId, { options: [...options, ""] })}
                      >
                        <Plus size={15} aria-hidden="true" /> Tambah Opsi
                      </button>
                    </div>
                  )}
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-danger ba-type-fields__remove"
                    onClick={() => removeField(field.rowId)}
                  >
                    <Trash2 size={15} aria-hidden="true" /> Hapus Field
                  </button>
                </fieldset>
              )}
            </div>
          );
        })}
        {!showSystem && fields.length === 0 && (
          <p className="ba-type-fields__empty">Belum ada field. Tambahkan field untuk mulai mengatur.</p>
        )}
      </div>
    </div>
  );
}
