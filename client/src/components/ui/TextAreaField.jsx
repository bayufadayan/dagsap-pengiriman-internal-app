import { Form } from "react-bootstrap";
import FieldLabel from "./FieldLabel";
import cn from "@/utils/cn";

export default function TextAreaField({
    label,
    id,
    placeholder,
    className = "",
    style,
    isError,
    ...props
}) {
    return (
        <Form.Group className="my-input-group">
            <FieldLabel htmlFor={id}>{label}</FieldLabel>
            <Form.Control
                as="textarea"
                id={id}
                placeholder={placeholder}
                className={cn("form-control body-font", isError && "is-invalid", className, "text-field")}
                style={{
                    minHeight: 98,
                    resize: "vertical",
                    ...style,
                }}
                {...props}
            />
        </Form.Group>
    );
}