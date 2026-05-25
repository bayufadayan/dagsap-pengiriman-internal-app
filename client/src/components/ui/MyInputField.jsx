import { Form } from "react-bootstrap";
import cn from "@/utils/cn";

export function MyInputField({
  label,
  id,
  placeholder,
  type = "text",
  className = "",
  isError,
  ...props
}) {
  return (
    <Form.Group className="my-input-group">
      <Form.Control
        type={type}
        id={id}
        placeholder={placeholder || " "}
        {...props}
        className={cn("my-input-control rounded", className, {
          "is-invalid": isError,
        })}
      />

      {label && (
        <Form.Label htmlFor={id} className="my-input-label">
          {label}
        </Form.Label>
      )}
    </Form.Group>
  );
}

export function MyTextAreaField({
  label,
  id,
  placeholder,
  rows = 3,
  className = "",
  isError,
  ...props
}) {
  return (
    <Form.Group className="my-input-group">
      <Form.Control
        as="textarea"
        rows={rows}
        id={id}
        placeholder={placeholder || " "}
        {...props}
        className={cn("my-input-control rounded", className, {
          "is-invalid": isError,
        })}
      />

      {label && (
        <Form.Label htmlFor={id} className="my-input-label">
          {label}
        </Form.Label>
      )}
    </Form.Group>
  );
}
