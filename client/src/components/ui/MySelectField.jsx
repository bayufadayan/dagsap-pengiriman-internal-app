import "./MyField.css";

import clsx from "clsx";
import { ChevronDown } from "lucide-react";
import { useId } from "react";

export default function MySelectField({
  id,
  label,
  showLabel = true,
  error,
  helperText,
  options = [],
  placeholder = "Pilih opsi",
  className = "",
  selectClassName = "",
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

      <div className="my-field__control">
        <select
          {...props}
          ref={ref}
          id={fieldId}
          className={clsx("my-field__select", selectClassName)}
          aria-label={!showLabel ? label : props["aria-label"]}
          aria-invalid={error ? true : props["aria-invalid"]}
          aria-describedby={message ? messageId : props["aria-describedby"]}
        >
          {placeholder && <option value="">{placeholder}</option>}
          {options.map((option) => (
            <option key={option.value} value={option.value} disabled={option.disabled}>
              {option.label}
            </option>
          ))}
        </select>
        <span className="my-field__end" aria-hidden="true">
          <ChevronDown size={18} />
        </span>
      </div>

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
