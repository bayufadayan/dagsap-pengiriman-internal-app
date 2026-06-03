import { Construction } from "lucide-react";

export default function FeatureInDevelopment({
  title = "Fitur dalam pengembangan",
  description = "Fitur ini sedang disiapkan dan akan segera tersedia.",
}) {
  return (
    <div className="bg-white border rounded-4 p-4 shadow-sm text-center">
      <div
        className="rounded-circle bg-warning-subtle text-warning-emphasis d-inline-flex align-items-center justify-content-center mb-3"
        style={{ width: 58, height: 58 }}
      >
        <Construction size={28} />
      </div>

      <h2 className="h5 fw-bold mb-2">{title}</h2>
      <p className="text-secondary small mb-0">{description}</p>
    </div>
  );
}
