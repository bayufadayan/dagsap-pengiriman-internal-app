import "./BeritaAcaraForm.css";

function BaFieldInput({ field, value, onChange }) {
  const fieldId = `ba-field-${field.key}`;
  const inputProps = {
    id: fieldId,
    className: "form-control",
    value: value ?? "",
    required: field.required,
    onChange: (event) => onChange(field.key, event.target.value),
    placeholder: `Masukkan ${field.label.toLowerCase()}`,
  };

  return (
    <label htmlFor={fieldId}>
      <span>
        {field.label} {field.required && <span className="text-danger">*</span>}
      </span>
      {field.type === "textarea" ? (
        <textarea {...inputProps} rows={3} />
      ) : field.type === "select" ? (
        <select {...inputProps} className="form-select">
          <option value="">Pilih {field.label.toLowerCase()}</option>
          {(field.options ?? []).map((option) => <option key={option} value={option}>{option}</option>)}
        </select>
      ) : (
        <input
          {...inputProps}
          type={field.type === "number" || field.type === "date" ? field.type : "text"}
          step={field.type === "number" ? "any" : undefined}
        />
      )}
    </label>
  );
}

export default function BeritaAcaraForm({ type, fields, fieldValues, onChange }) {
  return (
    <div className="ba-form">
      <div className="ba-form__heading">
        <h2>{type.name}</h2>
        <p>Isi kolom yang dibutuhkan.</p>
      </div>
      <div className="ba-form__fields">
        {fields.map((field) => (
          <BaFieldInput
            key={field.key}
            field={field}
            value={fieldValues[field.key]}
            onChange={onChange}
          />
        ))}
      </div>
    </div>
  );
}

