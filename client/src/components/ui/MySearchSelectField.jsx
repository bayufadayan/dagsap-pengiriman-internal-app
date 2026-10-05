import "./MyField.css";
import "./MySearchSelectField.css";

import clsx from "clsx";
import { useId } from "react";
import Select from "react-select";

export default function MySearchSelectField({
  id,
  label,
  showLabel = true,
  error,
  helperText,
  options = [],
  placeholder = "Cari atau pilih opsi",
  noOptionsText = "Pilihan tidak ditemukan.",
  className = "",
  isSearchable = true,
  ref,
  ...props
}) {
  const generatedId = useId();
  const fieldId = id || generatedId;
  const message = error || helperText;
  const messageId = `${fieldId}-message`;

  return (
    <div className={clsx("my-field", className)}>
      {showLabel && label && (
        <label className="my-field__label" htmlFor={fieldId}>
          {label}
        </label>
      )}

      <Select
        {...props}
        ref={ref}
        inputId={fieldId}
        options={options}
        placeholder={placeholder}
        className={clsx("my-search-select z-3", error && "my-search-select--error")}
        classNamePrefix="my-search-select"
        noOptionsMessage={() => noOptionsText}
        aria-label={!showLabel ? label : props["aria-label"]}
        aria-invalid={Boolean(error)}
        aria-describedby={message ? messageId : props["aria-describedby"]}
        isSearchable={isSearchable}
      />

      {message && (
        <p
          id={messageId}
          className={clsx("my-field__message", error && "my-field__message--error")}
          role={error ? "alert" : undefined}
        >
          {message}
        </p>
      )}
    </div>
  );
}
