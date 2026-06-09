import { useState } from "react";
import { Form } from "react-bootstrap";
import { Eye, EyeOff } from "lucide-react";
import cn from "@/lib/utils/cn";

export function MyInputField({
  label,
  id,
  placeholder,
  type = "text",
  className = "",
  isError,
  showPasswordToggle = true,
  ...props
}) {
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);

  const isPassword = type === "password";
  const inputType = isPassword && isPasswordVisible ? "text" : type;

  return (
    <Form.Group className={cn("my-input-group", label && "is-floating")}>
      <Form.Control
        id={id}
        type={inputType}
        placeholder={placeholder || label || " "}
        className={cn(
          "my-input-control rounded-3",
          isError && "is-invalid",
          isPassword && showPasswordToggle && "pe-5",
          className,
        )}
        {...props}
      />

      {label && (
        <Form.Label htmlFor={id} className="my-input-label">
          {label}
        </Form.Label>
      )}

      {isPassword && showPasswordToggle && (
        <button
          type="button"
          className="my-input-password-toggle"
          onClick={() => setIsPasswordVisible((current) => !current)}
          aria-label={isPasswordVisible ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
        >
          {isPasswordVisible ? <EyeOff size={20} /> : <Eye size={20} />}
        </button>
      )}
    </Form.Group>
  );
}

export function MyTextAreaField({
  label,
  id,
  placeholder,
  rows = 4,
  className = "",
  isError,
  style,
  ...props
}) {
  return (
    <Form.Group className={cn("my-input-group", label && "is-floating")}>
      <Form.Control
        as="textarea"
        id={id}
        rows={rows}
        placeholder={placeholder || label || " "}
        className={cn("my-input-control rounded-3", isError && "is-invalid", className)}
        style={{
          minHeight: rows * 24,
          height: "auto",
          resize: "vertical",
          ...style,
        }}
        {...props}
      />

      {label && (
        <Form.Label htmlFor={id} className="my-input-label label-textarea">
          {label}
        </Form.Label>
      )}
    </Form.Group>
  );
}
