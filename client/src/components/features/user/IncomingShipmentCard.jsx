import { Link } from "react-router-dom";
import {
  ChevronRight,
  Package,
  FileCheck2,
  Folder,
  TriangleAlert,
  Box,
  Target,
  Clock,
  CheckCircle2,
} from "lucide-react";

function IncomingTypeIcon({ type }) {
  if (type === "document") return <FileCheck2 size={28} />;
  if (type === "folder") return <Folder size={28} />;
  if (type === "problem") return <TriangleAlert size={28} />;
  return <Package size={28} />;
}

function getIconStyle(variant) {
  const map = {
    purple: {
      backgroundColor: "#F3E8FF",
      color: "#7C3AED",
    },
    success: {
      backgroundColor: "#DCFCE7",
      color: "#16A34A",
    },
    danger: {
      backgroundColor: "#FEE2E2",
      color: "#DC2626",
    },
  };

  return (
    map[variant] || {
      backgroundColor: "#E8F3FF",
      color: "#1D72B8",
    }
  );
}

function StatusBadge({ status, variant }) {
  if (variant === "purple") {
    return (
      <span
        className="badge rounded-pill"
        style={{
          backgroundColor: "#F3E8FF",
          color: "#7C3AED",
        }}
      >
        {status}
      </span>
    );
  }

  const classMap = {
    success: "bg-success-subtle text-success",
    danger: "bg-danger-subtle text-danger",
    warning: "bg-warning-subtle text-warning-emphasis",
  };

  return (
    <span className={`badge rounded-pill ${classMap[variant] || "bg-primary-subtle text-primary"}`}>
      {status}
    </span>
  );
}

export default function IncomingShipmentCard({ item }) {
  const isDone = item.statusVariant === "success";
  const isProblem = item.statusVariant === "danger";

  return (
    <Link
      to={`/user/incoming/${encodeURIComponent(item.detailId || item.id)}`}
      className="text-decoration-none text-dark"
    >
      <article className="bg-white border rounded-4 p-3 shadow-sm">
        <div className="d-flex align-items-center gap-3">
          <div
            className="rounded-4 d-flex align-items-center justify-content-center flex-shrink-0"
            style={{
              width: 76,
              height: 76,
              ...getIconStyle(item.statusVariant),
            }}
          >
            <IncomingTypeIcon type={item.type} />
          </div>

          <div className="flex-grow-1">
            <div className="d-flex justify-content-between align-items-start gap-2">
              <div>
                <div className="fw-bold fs-6 lh-sm">{item.shipmentCode || item.id}</div>
                <div className="fw-semibold">{item.shipmentTitle || item.title}</div>
              </div>

              <StatusBadge status={item.status} variant={item.statusVariant} />
            </div>

            <div className="text-secondary mt-1">
              Dari: <span className="text-primary fw-medium">{item.sender}</span>
            </div>

            <div className="d-flex align-items-center gap-2 small text-secondary mt-2 flex-wrap">
              <span>
                <Box size={16} className="me-1" />
                {item.itemCount} barang
              </span>
              <span>•</span>
              <span>
                <Target size={16} className="me-1" />
                {item.currentPosition}
              </span>
            </div>

            <div
              className={`small mt-2 ${
                isProblem ? "text-danger" : isDone ? "text-success" : "text-secondary"
              }`}
            >
              {isDone ? (
                <CheckCircle2 size={16} className="me-1" />
              ) : (
                <Clock size={16} className="me-1" />
              )}
              {isDone ? "Diterima: " : isProblem ? "" : "Estimasi tiba: "}
              <span className="fw-semibold">{item.eta}</span>
            </div>
          </div>

          <ChevronRight size={24} className="text-secondary flex-shrink-0" />
        </div>
      </article>
    </Link>
  );
}
