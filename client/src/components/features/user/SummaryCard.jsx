import { Package, Clock, CheckCircle2, Truck } from "lucide-react";

const iconMap = {
  primary: Package,
  warning: Clock,
  success: CheckCircle2,
  info: Truck,
};

export default function SummaryCard({ item }) {
  const Icon = iconMap[item.variant] || Package;

  return (
    <div className="bg-white border rounded-4 p-3 flex-fill shadow-sm">
      <div
        className={`rounded-3 d-flex align-items-center justify-content-center bg-${item.variant}-subtle text-${item.variant} mb-3`}
        style={{ width: 36, height: 36 }}
      >
        <Icon size={18} />
      </div>

      <div className="small fw-semibold text-dark">{item.label}</div>
      <div className={`fs-3 fw-bold text-${item.variant} lh-sm`}>{item.value}</div>
      <div className="small text-secondary">{item.description}</div>
    </div>
  );
}
