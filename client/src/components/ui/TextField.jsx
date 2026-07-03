import { useState } from "react";
import { Form } from "react-bootstrap";
import { Eye, EyeOff } from "lucide-react";

import FieldLabel from "./FieldLabel";
import cn from "@/utils/cn";

export default function TextField({
    label,
    id,
    placeholder,
    type = "text",
    className = "",
    style,
    isError,
    showPasswordToggle = true,
    ...props
}) {
    const [isPasswordVisible, setIsPasswordVisible] = useState(false);

    const isPassword = type === "password";
    const inputType = isPassword && isPasswordVisible ? "text" : type;

    return (
        <Form.Group className="my-input-group">
            <FieldLabel htmlFor={id}>{label}</FieldLabel>

            <div className="position-relative">
                <Form.Control
                    id={id}
                    type={inputType}
                    placeholder={placeholder}
                    className={cn(
                        "form-control body-font",
                        "text-field",
                        isError && "is-invalid",
                        isPassword && showPasswordToggle && "pe-5",
                        className,
                    )}
                    style={{
                        ...style,
                    }}
                    {...props}
                />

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
            </div>
        </Form.Group>
    );
}