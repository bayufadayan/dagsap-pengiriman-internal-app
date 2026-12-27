import "./BaTypeFields.css";

import { ArrowLeft, List, LockKeyhole, Plus, Trash2, X } from "lucide-react";
import { Fragment, useEffect, useLayoutEffect, useRef, useState } from "react";

import { createBaTypeField } from "./baTypeFieldUtils";

const fieldTypes = {
  string: "Text",
  number: "Angka",
  date: "Tanggal",
  select: "Dropdown",
  textarea: "Teks panjang",
};

function getKeyFromLabel(label) {
  const key = label
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9_]+/g, "_")
    .replace(/^_+|_+$/g, "");
  return (/^\d/.test(key) ? `field_${key}` : key).slice(0, 100);
}

export default function BaTypeFields({
  fields, setFields, saving, showSystem = false, initialExpandedId = null, validationTarget, onChange,
  optionsPanelId, onOptionsPanelChange,
}) {
  const autoKeyIds = useRef(new Set(fields.filter((field) => !field.key && !field.label).map((field) => field.rowId)));
  const labelRef = useRef(null);
  const optionRef = useRef(null);
  const tableRef = useRef(null);
  const rootRef = useRef(null);
  const optionsTitleRef = useRef(null);
  const previousPanelId = useRef(null);
  const tableScrollTop = useRef(null);
  const [focusId, setFocusId] = useState(initialExpandedId);
  const [optionFocus, setOptionFocus] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [removed, setRemoved] = useState(null);
  const activeOptionsField = fields.find((field) => field.rowId === optionsPanelId && field.type === "select");

  useEffect(() => {
    if (focusId) labelRef.current?.focus();
  }, [focusId]);

  useEffect(() => {
    if (optionFocus) optionRef.current?.focus();
  }, [optionFocus]);

  useLayoutEffect(() => {
    const previousId = previousPanelId.current;
    if (previousId === optionsPanelId) return;
    previousPanelId.current = optionsPanelId;
    const modalBody = rootRef.current?.closest(".modal-body");
    if (optionsPanelId) {
      if (modalBody) modalBody.scrollTop = 0;
      optionsTitleRef.current?.focus({ preventScroll: true });
    } else if (previousId) {
      const trigger = tableRef.current?.querySelector(`[data-options-trigger="${previousId}"]`);
      if (tableScrollTop.current !== null) {
        trigger?.focus({ preventScroll: true });
        if (modalBody) modalBody.scrollTop = tableScrollTop.current;
      } else {
        trigger?.focus();
      }
      tableScrollTop.current = null;
    }
  }, [optionsPanelId]);

  useEffect(() => {
    if (!validationTarget) return;
    rootRef.current
      ?.querySelector(`[data-field-id="${validationTarget.rowId}"] [data-field-control="${validationTarget.control}"]`)
      ?.focus();
  }, [validationTarget, optionsPanelId]);

  function updateField(rowId, changes) {
    onChange?.();
    setFields((current) =>
      current.map((field) => (field.rowId === rowId ? { ...field, ...changes } : field)),
    );
  }

  function addField() {
    onChange?.();
    const field = createBaTypeField();
    autoKeyIds.current.add(field.rowId);
    setFields((current) => [...current, field]);
    setFocusId(field.rowId);
  }

  function removeField(rowId) {
    const index = fields.findIndex((field) => field.rowId === rowId);
    if (index < 0) return;
    onChange?.();
    setRemoved({ field: fields[index], index });
    setFields((current) => current.filter((field) => field.rowId !== rowId));
    setDeletingId(null);
    if (optionsPanelId === rowId) onOptionsPanelChange(null);
  }

  function undoRemove() {
    if (!removed) return;
    onChange?.();
    setFields((current) => {
      const next = [...current];
      next.splice(removed.index, 0, removed.field);
      return next;
    });
    setRemoved(null);
  }

  function addOption(field) {
    const options = field.options ?? [];
    updateField(field.rowId, { options: [...options, ""] });
    setOptionFocus({ rowId: field.rowId, index: options.length });
  }

  function openOptions(rowId) {
    tableScrollTop.current = rootRef.current?.closest(".modal-body")?.scrollTop ?? 0;
    onOptionsPanelChange(rowId);
  }

  if (activeOptionsField) {
    const name = activeOptionsField.label || activeOptionsField.key || "Field baru";
    const options = activeOptionsField.options ?? [];
    return (
      <div ref={rootRef} className="ba-type-fields ba-type-fields--options" data-field-id={activeOptionsField.rowId}>
        <div className="ba-type-fields__options-view">
          <button type="button" className="ba-type-fields__back" onClick={() => onOptionsPanelChange(null)} disabled={saving}>
            <ArrowLeft size={16} aria-hidden="true" /> Kembali ke Fields
          </button>
          <div className="ba-type-fields__options-title">
            <h3 ref={optionsTitleRef} tabIndex={-1}>Opsi Dropdown</h3>
            <p>{name} · {options.length} opsi</p>
          </div>
          <div className="ba-type-fields__option-scroll">
            <div className="ba-type-fields__option-list">
              {options.map((option, optionIndex) => (
                <div className="ba-type-fields__option" key={optionIndex}>
                  <span className="ba-type-fields__option-number">{optionIndex + 1}</span>
                  <input
                    ref={optionFocus?.rowId === activeOptionsField.rowId && optionFocus.index === optionIndex ? optionRef : undefined}
                    className="form-control form-control-sm"
                    data-field-control="options"
                    aria-invalid={validationTarget?.rowId === activeOptionsField.rowId && validationTarget.control === "options" || undefined}
                    aria-label={`Opsi ${optionIndex + 1} untuk ${name}`}
                    placeholder="Nama opsi"
                    maxLength={100}
                    disabled={saving}
                    value={option}
                    onChange={(event) => updateField(activeOptionsField.rowId, {
                      options: options.map((value, i) => i === optionIndex ? event.target.value : value),
                    })}
                    onKeyDown={(event) => {
                      if (event.key === "Enter") {
                        event.preventDefault();
                        addOption(activeOptionsField);
                      }
                    }}
                  />
                  <button
                    type="button"
                    className="ba-type-fields__delete"
                    aria-label={`Hapus opsi ${optionIndex + 1} untuk ${name}`}
                    disabled={saving}
                    onClick={() => updateField(activeOptionsField.rowId, {
                      options: options.filter((_, i) => i !== optionIndex),
                    })}
                  >
                    <X size={16} aria-hidden="true" />
                  </button>
                </div>
              ))}
            </div>
            {!options.length && <p className="ba-type-fields__options-empty">Belum ada opsi.</p>}
          </div>
          <button
            type="button"
            className="btn btn-sm btn-outline-primary ba-type-fields__add-option"
            data-field-control={!options.length ? "options" : undefined}
            disabled={saving}
            onClick={() => addOption(activeOptionsField)}
          >
            <Plus size={15} aria-hidden="true" /> Tambah Opsi
          </button>
        </div>
      </div>
    );
  }

  return (
    <div ref={rootRef} className={`ba-type-fields${showSystem ? " ba-type-modal__section" : ""}`}>
      <div className="ba-type-fields__heading">
        <div>
          <h3>Fields Template</h3>
          <p>Key field baru mengikuti label sampai kamu mengubahnya sendiri.</p>
        </div>
        <button type="button" className="btn btn-sm btn-outline-primary" disabled={saving} onClick={addField}>
          <Plus size={16} aria-hidden="true" /> Tambah Field
        </button>
      </div>

      {removed && (
        <div className="ba-type-fields__undo" role="status">
          <span>Field {removed.field.label || removed.field.key || "baru"} dihapus dari daftar.</span>
          <button type="button" className="btn btn-sm btn-link" disabled={saving} onClick={undoRemove}>
            Urungkan
          </button>
        </div>
      )}

      <div className="ba-type-fields__table-wrap">
        <table ref={tableRef} className="ba-type-fields__table">
          <thead>
            <tr>
              <th scope="col">No</th>
              <th scope="col">Label</th>
              <th scope="col">Key placeholder</th>
              <th scope="col">Tipe</th>
              <th scope="col">Wajib</th>
              <th scope="col"><span className="visually-hidden">Aksi</span></th>
            </tr>
          </thead>
          <tbody>
            {showSystem && (
              <tr className="ba-type-fields__system">
                <td data-label="No" className="ba-type-fields__number">1</td>
                <td data-label="Label">Nomor BA</td>
                <td data-label="Key placeholder"><code>{"{ba_number}"}</code></td>
                <td data-label="Tipe">Text</td>
                <td data-label="Wajib">Otomatis</td>
                <td><span className="ba-type-fields__system-label"><LockKeyhole size={14} aria-hidden="true" /> Sistem</span></td>
              </tr>
            )}
            {fields.map((field, index) => {
              const name = field.label || field.key || `field ${index + 1}`;
              const options = field.options ?? [];
              return (
                <Fragment key={field.rowId}>
                  <tr data-field-id={field.rowId}>
                    <td data-label="No" className="ba-type-fields__number">{index + (showSystem ? 2 : 1)}</td>
                    <td data-label="Label">
                      <input
                        ref={focusId === field.rowId ? labelRef : undefined}
                        className="form-control form-control-sm"
                        data-field-control="label"
                        aria-invalid={validationTarget?.rowId === field.rowId && validationTarget.control === "label" || undefined}
                        aria-label={`Label ${name}`}
                        placeholder="Nama field"
                        maxLength={100}
                        disabled={saving}
                        value={field.label}
                        onChange={(event) => {
                          const label = event.target.value;
                          updateField(field.rowId, {
                            label,
                            ...(autoKeyIds.current.has(field.rowId) && { key: getKeyFromLabel(label) }),
                          });
                        }}
                      />
                    </td>
                    <td data-label="Key placeholder">
                      <input
                        className="form-control form-control-sm ba-type-fields__key"
                        data-field-control="key"
                        aria-invalid={validationTarget?.rowId === field.rowId && validationTarget.control === "key" || undefined}
                        aria-label={`Key ${name}`}
                        placeholder="nama_field"
                        maxLength={100}
                        disabled={saving}
                        value={field.key}
                        onChange={(event) => {
                          autoKeyIds.current.delete(field.rowId);
                          updateField(field.rowId, { key: event.target.value });
                        }}
                      />
                    </td>
                    <td data-label="Tipe">
                      <div className="ba-type-fields__type-control">
                        <select
                          className="form-select form-select-sm"
                          aria-label={`Tipe ${name}`}
                          disabled={saving}
                          value={field.type}
                          onChange={(event) => updateField(field.rowId, {
                            type: event.target.value,
                            default_source: "",
                            ...(event.target.value === "select" && !options.length && { options: [""] }),
                          })}
                        >
                          {Object.entries(fieldTypes).map(([value, label]) => (
                            <option key={value} value={value}>{label}</option>
                          ))}
                        </select>
                        {field.type === "select" && (
                          <button
                            type="button"
                            className="ba-type-fields__options-button"
                            data-options-trigger={field.rowId}
                            aria-label={`Kelola opsi ${name}`}
                            title={`Kelola opsi (${options.filter((option) => option.trim()).length})`}
                            disabled={saving}
                            onClick={() => openOptions(field.rowId)}
                          >
                            <List size={15} aria-hidden="true" />
                          </button>
                        )}
                      </div>
                      {(field.type === "string" || field.type === "date") && (
                        <select
                          className="form-select form-select-sm ba-type-fields__default-source"
                          aria-label={`Nilai awal ${name}`}
                          disabled={saving}
                          value={field.default_source ?? ""}
                          onChange={(event) => updateField(field.rowId, { default_source: event.target.value })}
                        >
                          <option value="">Nilai awal kosong</option>
                          {field.type === "date" && <option value="today">Tanggal hari ini</option>}
                          {field.type === "string" && <option value="user_location_city">Kota lokasi pengguna</option>}
                        </select>
                      )}
                    </td>
                    <td data-label="Wajib">
                      <label className="ba-type-fields__required">
                        <input
                          className="visually-hidden"
                          type="checkbox"
                          role="switch"
                          aria-label={`${name} wajib diisi`}
                          checked={Boolean(field.required)}
                          disabled={saving}
                          onChange={(event) => updateField(field.rowId, { required: event.target.checked })}
                        />
                        <span className="ba-type-fields__required-track" aria-hidden="true" />
                        <span aria-hidden="true">{field.required ? "Ya" : "Tidak"}</span>
                      </label>
                    </td>
                    <td className="ba-type-fields__actions">
                      <button
                        type="button"
                        className="ba-type-fields__delete"
                        aria-label={`Hapus ${name}`}
                        title="Hapus field"
                        disabled={saving}
                        onClick={() => setDeletingId(field.rowId)}
                      >
                        <Trash2 size={16} aria-hidden="true" />
                      </button>
                    </td>
                  </tr>
                  {deletingId === field.rowId && (
                    <tr className="ba-type-fields__detail-row">
                      <td colSpan={6}>
                        <div className="ba-type-fields__confirm">
                          <span>Hapus field {name} dari daftar?</span>
                          <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => setDeletingId(null)}>
                            Batal
                          </button>
                          <button type="button" className="btn btn-sm btn-danger" disabled={saving} onClick={() => removeField(field.rowId)}>
                            Hapus
                          </button>
                        </div>
                      </td>
                    </tr>
                  )}
                </Fragment>
              );
            })}
          </tbody>
        </table>
        {!showSystem && !fields.length && (
          <p className="ba-type-fields__empty">Belum ada field. Gunakan Tambah Field untuk mulai mengisi.</p>
        )}
      </div>
    </div>
  );
}
