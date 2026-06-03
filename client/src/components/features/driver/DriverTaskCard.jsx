import { Link } from "react-router-dom";
import { ChevronRight, Package, ScanLine, MapPin, UserRound, Box, Clock3 } from "lucide-react";

function getVariantStyle(variant) {
  const map = {
    warning: {
      border: "#FB923C",
      bg: "#FFF7ED",
      text: "#F97316",
      button: "btn-warning text-white",
    },
    purple: {
      border: "#8B5CF6",
      bg: "#F3E8FF",
      text: "#7C3AED",
      button: "text-white",
      buttonStyle: { backgroundColor: "#7C3AED", borderColor: "#7C3AED" },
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
  };

  return map[variant] || map.primary;
}

function TaskVisual({ variant }) {
  if (variant === "purple") return <ScanLine size={42} />;
  if (variant === "primary") return <MapPin size={42} />;

  return <Package size={42} />;
}

export default function DriverTaskCard({ task }) {
  const style = getVariantStyle(task.variant);

  return (
    <Link to={`/driver/tasks/${task.assignmentId}`} className="text-decoration-none text-dark">
      <article
        className="bg-white rounded-4 p-3 shadow-sm border h-100"
        style={{
          borderLeft: `4px solid ${style.border}`,
        }}
      >
        <div className="d-flex justify-content-between gap-2 mb-2">
          <div>
            <div className="fw-bold">{task.id}</div>
            <div className="fw-bold fs-5">{task.title}</div>
          </div>

          <div className="d-flex align-items-start gap-2">
            <span
              className="badge rounded-pill"
              style={{ backgroundColor: style.bg, color: style.text }}
            >
              {task.status}
            </span>
            <ChevronRight size={20} className="text-secondary" />
          </div>
        </div>

        <div className="d-flex">
          <div className="flex-grow-1">
            <div className="small text-secondary mb-1">
              <UserRound size={16} className="me-1" />
              Dari: <span className="fw-semibold text-dark">{task.sender}</span>
            </div>

            <div className="small text-secondary mb-3">
              <Box size={16} className="me-1" />
              {task.itemCount} barang • {task.routeCount} tujuan
            </div>

            {task.variant === "primary" ? (
              <>
                <div className="small text-secondary">Tujuan saat ini</div>
                <div className="fw-bold">{task.currentDestination}</div>
                <div className="small text-secondary">{task.address}</div>
                <div className="small text-secondary mt-2">
                  <Clock3 size={16} className="me-1" />
                  Estimasi tiba: {task.eta}
                </div>
              </>
            ) : (
              <>
                <div className="small text-secondary">
                  <MapPin size={16} className="me-1" />
                  Pickup di
                </div>
                <div className="fw-bold">{task.pickupLocation}</div>
                <div className="small text-secondary">{task.address}</div>
              </>
            )}
          </div>

          <div
            className="d-flex align-items-center justify-content-center"
            style={{ width: 80, color: style.text }}
          >
            <TaskVisual variant={task.variant} />
          </div>
        </div>

        <button
          type="button"
          className={`btn w-100 rounded-3 mt-3 fw-semibold ${style.button}`}
          style={style.buttonStyle}
        >
          {task.action}
        </button>
      </article>
    </Link>
  );
}
