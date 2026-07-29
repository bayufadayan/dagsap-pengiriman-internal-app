import { Lock } from "lucide-react";

export default function DisabledNotice({ message }) {
    if (!message) return null;

    return (
        <div
            className="body-font d-flex align-items-center gap-2"
            style={{
                fontSize: "0.78rem",
                color: "#d4840a",
                backgroundColor: "rgba(212, 132, 10, 0.08)",
                border: "1px solid rgba(212, 132, 10, 0.2)",
                borderRadius: 6,
                padding: "0.5rem 0.75rem",
                marginTop: "0.75rem",
            }}
        >
            <Lock size={13} style={{ flexShrink: 0 }} />
            <span>{message}</span>
        </div>
    );
}
