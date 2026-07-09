import { fallbackText } from "@/utils/formatters";

export default function InfoRow({ label, value }) {
  return (
    <div className="tracking-row">
      <div className="tracking-code mb-1 fw-medium">{label}</div>
      <div className="body-font" style={{ color: "var(--airmail-ink)", fontSize: "0.84rem" }}>
        {fallbackText(value)}
      </div>
    </div>
  );
}