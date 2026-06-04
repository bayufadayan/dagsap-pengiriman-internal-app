import { AlertTriangle, CheckCircle2, Package, Truck } from "lucide-react";

function DriverStatIcon({ variant }) {
  if (variant === "primary") return <Truck size={18} />;
  if (variant === "success") return <CheckCircle2 size={18} />;
  if (variant === "danger") return <AlertTriangle size={18} />;

  return <Package size={18} />;
}

function getClassName(variant) {
  if (variant === "primary") return "bg-primary-subtle text-primary";
  if (variant === "success") return "bg-success-subtle text-success";
  if (variant === "danger") return "bg-danger-subtle text-danger";

  return "bg-warning-subtle text-warning-emphasis";
}

export default function DriverStatCard({ item }) {
  return (
    <div className="bg-white border rounded-4 p-3 flex-fill shadow-sm h-100">
      <div
        className={`rounded-3 d-flex align-items-center justify-content-center mb-2 ${getClassName(
          item.variant,
        )}`}
        style={{ width: 36, height: 36 }}
      >
        <DriverStatIcon variant={item.variant} />
      </div>

      <div className="small fw-semibold">{item.label}</div>
      <div className="fs-3 fw-bold lh-sm">{item.value}</div>
      <div className="small text-secondary">{item.description}</div>
    </div>
  );
}
