import "./BaTypeFields.css";

import { LockKeyhole } from "lucide-react";
import { Fragment } from "react";

const fieldTypes = [
  ["string", "Text"],
  ["number", "Number"],
  ["date", "Date"],
  ["select", "Dropdown"],
  ["textarea", "Textarea"],
];

export default function BaTypeFields({ fields, setFields, addField, updateField, updateOption, saving }) {
  return (
    <div className="ba-type-modal__section">
      <div className="ba-type-modal__section-heading">
        <div>
          <h3>Fields Template</h3>
          <p>Key digunakan untuk mencocokkan placeholder pada template Word.</p>
        </div>
        <button
          type="button"
          className="btn btn-sm btn-outline-primary"
          onClick={addField}
          disabled={saving}
        >
          Tambah Field
        </button>
      </div>

      <div className="table-responsive">
        <table className="table align-middle ba-type-modal__fields-table">
          <thead>
            <tr>
              <th scope="col">Key</th>
              <th scope="col">Label</th>
              <th scope="col">Tipe</th>
              <th scope="col">Wajib</th>
              <th scope="col">Aksi</th>
            </tr>
          </thead>
          <tbody>
            <tr className="ba-type-modal__system-field">
              <td>
                <input
                  className="form-control"
                  value="ba_number"
                  readOnly
                  aria-label="Key sistem"
                />
              </td>
              <td>
                <input
                  className="form-control"
                  value="Nomor BA"
                  readOnly
                  aria-label="Label sistem"
                />
              </td>
              <td>
                <input
                  className="form-control"
                  value="Text"
                  readOnly
                  aria-label="Tipe sistem"
                />
              </td>
              <td className="text-muted">Otomatis</td>
              <td>
                <span className="ba-type-modal__system-badge">
                  <LockKeyhole size={15} aria-hidden="true" />
                  Sistem
                </span>
              </td>
            </tr>
            {fields.map((field, index) => (
              <Fragment key={field.rowId}>
                <tr key={field.rowId}>
                  <td>
                    <input
                      className="form-control"
                      aria-label={`Key field ${index + 1}`}
                      required
                      maxLength={100}
                      placeholder="Contoh: customer_name"
                      value={field.key}
                      onChange={(event) =>
                        updateField(field.rowId, "key", event.target.value)
                      }
                    />
                  </td>
                  <td>
                    <input
                      className="form-control"
                      aria-label={`Label field ${index + 1}`}
                      required
                      maxLength={100}
                      placeholder="Contoh: Nama Customer"
                      value={field.label}
                      onChange={(event) =>
                        updateField(field.rowId, "label", event.target.value)
                      }
                    />
                  </td>
                  <td>
                    <select
                      className="form-select"
                      aria-label={`Tipe field ${index + 1}`}
                      value={field.type}
                      onChange={(event) =>
                        updateField(field.rowId, "type", event.target.value)
                      }
                    >
                      {fieldTypes.map(([value, label]) => (
                        <option key={value} value={value}>
                          {label}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="text-center">
                    <input
                      className="form-check-input mt-0"
                      type="checkbox"
                      aria-label={`Field ${field.key || index + 1} wajib diisi`}
                      checked={field.required}
                      onChange={(event) =>
                        updateField(field.rowId, "required", event.target.checked)
                      }
                    />
                  </td>
                  <td>
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-danger"
                      aria-label={`Hapus field ${field.label || field.key || "baru"}`}
                      disabled={saving}
                      onClick={() =>
                        setFields((current) =>
                          current.filter((item) => item.rowId !== field.rowId),
                        )
                      }
                    >
                      Hapus
                    </button>
                  </td>
                </tr>
                {field.type === "select" && (
                  <tr key={`${field.rowId}-options`}>
                    <td colSpan={5}>
                      <div className="ba-type-modal__select-options">
                        <strong>Opsi Dropdown</strong>
                        {field.options.map((option, optionIndex) => (
                          <div key={`${field.rowId}-option-${optionIndex}`}>
                            <input
                              className="form-control"
                              aria-label={`Opsi ${optionIndex + 1} untuk ${field.label || field.key || "field"}`}
                              maxLength={100}
                              placeholder="Contoh: Disetujui"
                              value={option}
                              onChange={(event) =>
                                updateOption(field.rowId, optionIndex, event.target.value)
                              }
                            />
                            <button
                              type="button"
                              className="btn btn-sm btn-outline-danger"
                              disabled={saving}
                              onClick={() =>
                                updateField(
                                  field.rowId,
                                  "options",
                                  field.options.filter((_, i) => i !== optionIndex),
                                )
                              }
                            >
                              Hapus
                            </button>
                          </div>
                        ))}
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-primary align-self-start"
                          disabled={saving}
                          onClick={() =>
                            updateField(field.rowId, "options", [...field.options, ""])
                          }
                        >
                          Tambah Opsi
                        </button>
                      </div>
                    </td>
                  </tr>
                )}
              </Fragment>
            ))}
          </tbody>
        </table>
      </div>
    </div>

  );
}
