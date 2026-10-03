import "./MyField.css";

import clsx from "clsx";
import { useId } from "react";

export default function MyTextField({
  id,
  label,
  showLabel = true,
  error,
  helperText,
  startAdornment,
  endAdornment,
  className = "",
  inputClassName = "",
  type = "text",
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

      <div
        className={clsx(
          "my-field__control",
          startAdornment && "my-field__control--with-start",
          endAdornment && "my-field__control--with-end",
        )}
      >
        {startAdornment && <span className="my-field__start">{startAdornment}</span>}

        <input
          {...props}
          ref={ref}
          id={fieldId}
          type={type}
          className={clsx("my-field__input", inputClassName)}
          aria-label={!showLabel ? label : props["aria-label"]}
          aria-invalid={error ? true : props["aria-invalid"]}
          aria-describedby={message ? messageId : props["aria-describedby"]}
        />

        {endAdornment && <span className="my-field__end">{endAdornment}</span>}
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
