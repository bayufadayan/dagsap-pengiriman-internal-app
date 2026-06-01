import { Link } from "react-router-dom";
import {
  ChevronRight,
  FileText,
  Package,
  CircleCheck,
  CircleX,
  MapPin,
  Clock,
  UserRound,
} from "lucide-react";

function ShipmentTypeIcon({ type, size = 24 }) {
  if (type === "package") return <Package size={size} />;
  if (type === "cancelled") return <CircleX size={size} />;

  return <FileText size={size} />;
}

function getIconClass(variant) {
  const map = {
    primary: "bg-primary-subtle text-primary",
    warning: "bg-warning-subtle text-warning-emphasis",
    success: "bg-success-subtle text-success",
    danger: "bg-danger-subtle text-danger",
  };

  return map[variant] || "bg-secondary-subtle text-secondary";
}

function ShipmentStatusIcon({ variant }) {
  if (variant === "warning") return <Clock size={14} />;
  if (variant === "success") return <CircleCheck size={14} />;
  if (variant === "danger") return <CircleX size={14} />;

  return <MapPin size={14} />;
}

function getStatusBadgeClass(variant) {
  const map = {
    primary: "bg-primary-subtle text-primary",
    warning: "bg-warning-subtle text-warning-emphasis",
    success: "bg-success-subtle text-success",
    danger: "bg-danger-subtle text-danger",
  };

  return map[variant] || "bg-secondary-subtle text-secondary";
}

export default function ShipmentCard({ shipment, compact = false }) {
  return (
    <Link to={`/user/shipments/${shipment.id}`} className="text-decoration-none text-dark">
      <article className="bg-white border rounded-4 p-3 shadow-sm">
        <div className="d-flex gap-3 align-items-start">
          <div
            className={`rounded-4 d-flex align-items-center justify-content-center flex-shrink-0 ${getIconClass(
              shipment.statusVariant,
            )}`}
            style={{ width: 52, height: 52 }}
          >
            <ShipmentTypeIcon type={shipment.type} />
          </div>

          <div className="flex-grow-1">
            <div className="d-flex justify-content-between gap-2">
              <div>
                <div className="fw-bold">{shipment.id}</div>
                <div className="fw-semibold small">{shipment.title}</div>
              </div>

              <span
                className={`badge rounded-pill align-self-start ${getStatusBadgeClass(
                  shipment.statusVariant,
                )}`}
              >
                {shipment.status}
              </span>
            </div>

            <div className="small text-secondary mt-1">
              {shipment.itemCount} barang • {shipment.routeCount} tujuan
            </div>

            <div className="d-flex align-items-center gap-1 small mt-2 text-primary">
              <ShipmentStatusIcon variant={shipment.statusVariant} />
              <span>{shipment.currentRoute}</span>
            </div>

            {!compact && (
              <div className="border-top mt-3 pt-2 d-flex align-items-center justify-content-between small">
                <div className="d-flex align-items-center gap-2">
                  <span
                    className="rounded-circle bg-light border d-flex align-items-center justify-content-center"
                    style={{ width: 28, height: 28 }}
                  >
                    <UserRound size={15} />
                  </span>

                  <div>
                    <div className="fw-semibold">
                      {shipment.driver ? `Driver: ${shipment.driver}` : "Belum ada driver"}
                    </div>
                    <div className="text-secondary">{shipment.time}</div>
                  </div>
                </div>

                <ChevronRight size={20} className="text-secondary" />
              </div>
            )}
          </div>

          {compact && <ChevronRight size={20} className="text-secondary mt-4" />}
        </div>
      </article>
    </Link>
  );
}
