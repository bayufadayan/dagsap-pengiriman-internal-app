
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
    <Link
      to={`/user/shipments/${encodeURIComponent(shipment.detailId || shipment.id || shipment.shipment_code)}`}
      className="text-decoration-none text-dark d-block h-100"
    >
      <article className="bg-white border rounded-4 p-3 shadow-sm h-100 d-flex flex-column">
        <div
          className={`badge rounded-pill flex-shrink-0 mb-2 ${getStatusBadgeClass(
            shipment.statusVariant,
          )}`}
          style={{
            fontSize: "0.65rem",
            maxWidth: 110,
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
          }}
        >
          {shipment.status}
        </div>
        <div className="d-flex gap-3 align-items-start flex-grow-1">
          {/* Icon */}
          <div
            className={`rounded-4 d-flex align-items-center justify-content-center flex-shrink-0 ${getIconClass(
              shipment.statusVariant,
            )}`}
            style={{ width: 48, height: 48 }}
          >
            <ShipmentTypeIcon type={shipment.type} />
          </div>

          {/* Konten */}
          <div className="flex-grow-1 d-flex flex-column" style={{ minWidth: 0 }}>
            {/* Baris atas: ID + badge */}
            <div className="d-flex justify-content-between align-items-start">
              <div className="fw-regular font-small text-secondary">{shipment.shipment_code}</div>
            </div>

            {/* Title dengan truncate */}
            <div
              className="fw-bold mt-1"
              style={{
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {shipment.title}
            </div>

            {/* Info barang & tujuan */}
            <div className="small text-secondary mt-1">
              {shipment.itemCount} barang • {shipment.routeCount} tujuan
            </div>

            {/* Rute saat ini */}
            <div className="d-flex align-items-center gap-1 small mt-2 text-primary">
              <ShipmentStatusIcon variant={shipment.statusVariant} />
              <span
                style={{
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                }}
              >
                {shipment.currentRoute}
              </span>
            </div>

            {/* Footer driver (non-compact) */}
            {!compact && (
              <div className="border-top mt-auto pt-2 d-flex align-items-center justify-content-between small">
                <div className="d-flex align-items-center gap-2" style={{ minWidth: 0 }}>
                  <span
                    className="rounded-circle bg-light border d-flex align-items-center justify-content-center flex-shrink-0"
                    style={{ width: 28, height: 28 }}
                  >
                    <UserRound size={15} />
                  </span>
                  <div style={{ minWidth: 0 }}>
                    <div
                      className="fw-semibold"
                      style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}
                    >
                      {shipment.driver ? `Driver: ${shipment.driver}` : "Belum ada driver"}
                    </div>
                    <div className="text-secondary">{shipment.time}</div>
                  </div>
                </div>
                <ChevronRight size={20} className="text-secondary flex-shrink-0" />
              </div>
            )}
          </div>

          {/* Arrow compact */}
          {compact && (
            <ChevronRight size={20} className="text-secondary flex-shrink-0 align-self-center" />
          )}
        </div>
      </article>
    </Link>
  );
}

