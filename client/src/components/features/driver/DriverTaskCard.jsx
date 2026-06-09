import { Link } from "react-router-dom";
import { Box, ChevronRight, Clock3, MapPin, Package, ScanLine, UserRound } from "lucide-react";

import { formatAddress, formatLocation } from "@/lib/utils/driverMapper";

function getVariantStyle(variant) {
  const map = {
    warning: {
      border: "#FB923C",
      bg: "#FFF7ED",
      text: "#F97316",
      button: "btn-warning text-white",
    },
    primary: {
      border: "#1D72B8",
      bg: "#E8F3FF",
      text: "#1D72B8",
      button: "btn-primary",
    },
    success: {
      border: "#16A34A",
      bg: "#DCFCE7",
      text: "#16A34A",
      button: "btn-success",
    },
    danger: {
      border: "#DC2626",
      bg: "#FEE2E2",
      text: "#DC2626",
      button: "btn-danger",
    },
    secondary: {
      border: "#6C757D",
      bg: "#F8F9FA",
      text: "#6C757D",
      button: "btn-secondary",
    },
  };

  return map[variant] || map.warning;
}

function TaskVisual({ variant }) {
  if (variant === "primary") return <MapPin size={42} />;
  if (variant === "success") return <Package size={42} />;

  return <ScanLine size={42} />;
}

export default function DriverTaskCard({ task }) {
  const style = getVariantStyle(task.variant);
  const locationText = formatLocation(task.currentLocation);
  const addressText = formatAddress(task.currentLocation);
  const detailPath = `/driver/tasks/${encodeURIComponent(task.assignmentId)}`;

  return (
    <Link to={detailPath} className="text-decoration-none text-dark d-block h-100">
      <article
        className="bg-white rounded-4 p-3 shadow-sm border h-100 d-flex flex-column"
        style={{ borderLeft: `4px solid ${style.border}` }}
      >
        <div className="d-flex justify-content-between gap-2 mb-2">
          <div className="overflow-hidden">
            <div className="fw-bold text-truncate">{task.shipmentCode}</div>
            <div className="fw-bold fs-5 line-clamp-2">{task.title}</div>
          </div>

          <div className="d-flex align-items-start gap-2 flex-shrink-0">
            <span
              className="badge rounded-pill"
              style={{ backgroundColor: style.bg, color: style.text }}
            >
              {task.status}
            </span>
            <ChevronRight size={20} className="text-secondary" />
          </div>
        </div>

        <div className="d-flex flex-grow-1">
          <div className="flex-grow-1" style={{ minWidth: 0 }}>
            <div className="small text-secondary mb-1 text-truncate">
              <UserRound size={16} className="me-1" />
              Dari: <span className="fw-semibold text-dark">{task.sender}</span>
            </div>

            <div className="small text-secondary mb-3">
              <Box size={16} className="me-1" />
              {task.itemCount || 0} barang • {task.routeCount || 0} tujuan
            </div>

            <div className="small text-secondary">
              <MapPin size={16} className="me-1" />
              Tujuan berikutnya
            </div>

            <div className="fw-bold text-truncate">{task.currentDestination || locationText}</div>
            <div className="small text-secondary line-clamp-2">{addressText}</div>

            <div className="small text-secondary mt-2">
              <Clock3 size={16} className="me-1" />
              Ditugaskan: {task.time}
            </div>
          </div>

          <div
            className="d-flex align-items-center justify-content-center flex-shrink-0"
            style={{ width: 72, color: style.text }}
          >
            <TaskVisual variant={task.variant} />
          </div>
        </div>

        <span className={`btn w-100 rounded-3 mt-3 fw-semibold ${style.button}`}>
          {task.action}
        </span>
      </article>
    </Link>
  );
}
