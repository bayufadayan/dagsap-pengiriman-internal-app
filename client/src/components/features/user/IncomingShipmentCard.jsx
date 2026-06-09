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
  MapPin,
} from "lucide-react";

function IncomingTypeIcon({ type }) {
  if (type === "document") return <FileCheck2 size={26} />;
  if (type === "folder") return <Folder size={26} />;
  if (type === "problem") return <TriangleAlert size={26} />;
  return <Package size={26} />;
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
    primary: {
      backgroundColor: "#E8F3FF",
      color: "#1D72B8",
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
    success: "bg-success-subtle text-success border border-success-subtle",
    danger: "bg-danger-subtle text-danger border border-danger-subtle",
    warning: "bg-warning-subtle text-warning-emphasis border border-warning-subtle",
    primary: "bg-primary-subtle text-primary border border-primary-subtle",
  };

  return (
    <span
      className={`badge rounded-pill ${classMap[variant] || "bg-secondary-subtle text-secondary border"}`}
    >
      {status}
    </span>
  );
}

export default function IncomingShipmentCard({ item }) {
  const isDone = item.statusVariant === "success";
  const isProblem = item.statusVariant === "danger";
  const isReady = item.status === "Menunggu Konfirmasi";

  return (
    <Link
      to={`/user/incoming/${encodeURIComponent(item.detailId || item.id)}`}
      className="text-decoration-none text-dark d-block h-100"
    >
      <article className="bg-white border rounded-4 p-3 p-lg-4 shadow-sm h-100 d-flex flex-column">
        <div className="d-flex align-items-start gap-3 flex-grow-1">
          <div
            className="rounded-4 d-flex align-items-center justify-content-center flex-shrink-0"
            style={{
              width: 58,
              height: 58,
              ...getIconStyle(item.statusVariant),
            }}
          >
            <IncomingTypeIcon type={item.type} />
          </div>

          <div className="flex-grow-1" style={{ minWidth: 0 }}>
            <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
              <div style={{ minWidth: 0 }}>
                <div className="fw-bold small text-primary text-truncate">
                  {item.shipmentCode || item.id}
                </div>
                <div className="fw-bold fs-6 lh-sm line-clamp-2">
                  {item.shipmentTitle || item.title}
                </div>
              </div>

              <StatusBadge status={item.status} variant={item.statusVariant} />
            </div>

            <div className="text-secondary small">
              Dari: <span className="text-dark fw-semibold">{item.sender}</span>
            </div>

            <div className="d-flex align-items-center gap-2 small text-secondary mt-2 flex-wrap">
              <span className="d-inline-flex align-items-center gap-1">
                <Box size={15} />
                {item.itemCount} barang
              </span>
              <span>•</span>
              <span className="d-inline-flex align-items-center gap-1">
                <MapPin size={15} />
                {item.locationName}
              </span>
            </div>

            <div className="d-flex align-items-start gap-1 small text-secondary mt-2">
              <Target size={15} className="mt-1 flex-shrink-0" />
              <span className="line-clamp-2">{item.currentPosition}</span>
            </div>
          </div>

          <ChevronRight size={20} className="text-secondary flex-shrink-0 mt-1" />
        </div>

        <div
          className={`small mt-3 pt-3 border-top ${
            isProblem ? "text-danger" : isDone ? "text-success" : isReady ? "text-primary" : "text-secondary"
          }`}
        >
          {isDone ? <CheckCircle2 size={16} className="me-1" /> : <Clock size={16} className="me-1" />}
          {isDone ? "Diterima: " : isReady ? "Siap dikonfirmasi: " : isProblem ? "" : "Update: "}
          <span className="fw-semibold">{item.eta}</span>
        </div>
      </article>
    </Link>
  );
}
