import { Form } from "react-bootstrap";
import cn from "@/utils/cn";

export default function FieldLabel({ htmlFor, children, className = "" }) {
    if (!children) return null;

    return (
        <Form.Label
            htmlFor={htmlFor}
            className={cn("body-font mb-1", className)}
            style={{
                fontSize: "0.8rem",
                fontWeight: 600,
                color: "var(--airmail-ink)",
            }}
        >
            {children}
        </Form.Label>
    );
}