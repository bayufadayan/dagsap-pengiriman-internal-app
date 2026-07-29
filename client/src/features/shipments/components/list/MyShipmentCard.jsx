import {
  ArrowRight,
  CalendarDays,
  ChevronDown,
  Eye,
  MapPin,
  MoreVertical,
  PackageSearch,
  Trash2,
} from "lucide-react";

import { formatDate, safeText } from "@/utils/formatters";

import { getLocationName } from "../../utils/locationHelpers";
import { getStatusMeta } from "../../utils/shipmentMeta";

function ActionMenu({
  shipment,
  isOpen,
  onToggle,
  onDetail,
  onTrack,
  onCancel,
}) {
  const isCancelled =
    String(shipment?.status || "").toLowerCase() === "cancelled";

  return (
    <div
      className="position-relative"
      onClick={(event) => event.stopPropagation()}
    >
      <button
        type="button"
        onClick={onToggle}
        className="btn d-flex align-items-center justify-content-center"
        style={{
          width: 34,
          height: 34,
          borderRadius: 6,
          border: "1px solid #c3c6d6",
          color: "var(--airmail-ink)",
          backgroundColor: "#fff",
        }}
      >
        <MoreVertical size={16} />
      </button>

      {isOpen && (
        <div
          className="position-absolute bg-white"
          style={{
            right: 0,
            top: "calc(100% + 6px)",
            width: 190,
            zIndex: 20,
            border: "1px solid #c3c6d6",
            borderRadius: 8,
            overflow: "hidden",
            boxShadow: "0 10px 28px rgba(26,43,76,0.1)",
          }}
        >
          <button
            type="button"
            onClick={onDetail}
            className="btn w-100 d-flex align-items-center gap-2 text-start"
            style={{
              borderRadius: 0,
              color: "var(--airmail-ink)",
              fontSize: "0.82rem",
            }}
          >
            <Eye size={15} />
            Detail Shipment
          </button>

          <button
            type="button"
            onClick={onTrack}
            className="btn w-100 d-flex align-items-center gap-2 text-start"
            style={{
              borderRadius: 0,
              color: "var(--airmail-ink)",
              fontSize: "0.82rem",
            }}
          >
            <PackageSearch size={15} />
            Lacak Shipment
          </button>

          <button
            type="button"
            onClick={onCancel}
            disabled={isCancelled}
            className="btn w-100 d-flex align-items-center gap-2 text-start"
            style={{
              borderRadius: 0,
              color: "#c8482a",
              fontSize: "0.82rem",
              opacity: isCancelled ? 0.45 : 1,
            }}
          >
            <Trash2 size={15} />
            Batalkan
          </button>
        </div>
      )}
    </div>
  );
}

export default function MyShipmentCard({
  shipment,
  isActionOpen,
  isSummaryOpen,
  onActionToggle,
  onSummaryToggle,
  onDetail,
  onTrack,
  onCancel,
}) {
  const statusMeta = getStatusMeta(shipment.status);
  const StatusIcon = statusMeta.icon;
  const originName = getLocationName(
    shipment.origin_location || shipment.originLocation,
  );
  const destinationName = getLocationName(
    shipment.destination_location || shipment.destinationLocation,
  );
  const currentName = getLocationName(
    shipment.current_location || shipment.currentLocation,
  );

  return (
    <div
      className="tracking-row w-100"
      style={{
        backgroundColor: "#fff",
        borderRadius: 8,
        padding: "1rem",
        border: "1px solid #c3c6d6",
      }}
    >
      <div className="d-flex align-items-start justify-content-between gap-3">
        <button
          type="button"
          onClick={onDetail}
          className="border-0 bg-transparent text-start p-0 flex-grow-1"
          style={{ minWidth: 0 }}
        >
          <div className="tracking-code mb-1 fw-medium">
            {safeText(shipment.code)}
          </div>

          <div
            className="body-font fw-semibold mb-2 text-truncate"
            style={{ color: "var(--airmail-ink)", fontSize: "0.92rem" }}
          >
            {safeText(shipment.sender_name)} →{" "}
            {safeText(shipment.recipient_name)}
          </div>
        </button>

        <div className="d-flex align-items-center gap-2 flex-shrink-0">
          <span
            className={`status-stamp status-stamp--${statusMeta.variant} d-none d-md-inline-flex`}
          >
            {statusMeta.label}
          </span>

          <ActionMenu
            shipment={shipment}
            isOpen={isActionOpen}
            onToggle={onActionToggle}
            onDetail={onDetail}
            onTrack={onTrack}
            onCancel={onCancel}
          />
        </div>
      </div>

      <div
        className="d-flex align-items-center gap-2 mb-2 body-font"
        style={{
          color: "var(--airmail-ink)",
          fontSize: "0.8rem",
          minWidth: 0,
        }}
      >
        <MapPin size={15} style={{ opacity: 0.65, flexShrink: 0 }} />
        <span className="text-truncate">{originName}</span>
        <ArrowRight size={14} style={{ opacity: 0.5, flexShrink: 0 }} />
        <span className="text-truncate">{destinationName}</span>
      </div>

      <div className="d-flex align-items-center justify-content-between gap-2 d-md-none mb-2">
        <span className={`status-stamp status-stamp--${statusMeta.variant}`}>
          {statusMeta.label}
        </span>

        <button
          type="button"
          onClick={onSummaryToggle}
          className="btn d-flex align-items-center gap-1 fw-semibold"
          style={{
            border: "1px solid var(--airmail-pale)",
            color: "var(--airmail-ink)",
            borderRadius: 6,
            padding: "0.35rem 0.55rem",
            fontSize: "0.76rem",
          }}
        >
          Ringkasan
          <ChevronDown
            size={14}
            style={{
              transform: isSummaryOpen ? "rotate(180deg)" : "none",
            }}
          />
        </button>
      </div>

      <div
        className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-2 mt-3 pt-3"
        style={{ borderTop: "1px solid var(--airmail-pale)" }}
      >
        <div className="d-flex align-items-center gap-2" style={{ minWidth: 0 }}>
          <StatusIcon
            size={16}
            color="var(--airmail-ink)"
            style={{ opacity: 0.7, flexShrink: 0 }}
          />
          <span
            className="body-font text-truncate"
            style={{
              color: "var(--airmail-ink)",
              opacity: 0.68,
              fontSize: "0.78rem",
            }}
          >
            Posisi: <span className="fw-bold">{currentName}</span>
          </span>
        </div>

        <div
          className="d-flex align-items-center gap-1 body-font flex-shrink-0"
          style={{
            color: "var(--airmail-ink)",
            opacity: 0.62,
            fontSize: "0.76rem",
          }}
        >
          <CalendarDays size={14} />
          {formatDate(shipment.created_at)}
        </div>
      </div>

      {isSummaryOpen && (
        <div
          className="d-md-none mt-3 pt-3"
          style={{ borderTop: "1px solid var(--airmail-pale)" }}
        >
          <div className="row g-2">
            <div className="col-12">
              <div className="tracking-code mb-1">KETERANGAN STATUS</div>
              <p
                className="body-font mb-0"
                style={{
                  color: "var(--airmail-ink)",
                  opacity: 0.66,
                  fontSize: "0.8rem",
                }}
              >
                {statusMeta.description}
              </p>
            </div>
            <div className="col-6">
              <div className="tracking-code mb-1">ASAL</div>
              <div
                className="body-font text-truncate"
                style={{ color: "var(--airmail-ink)", fontSize: "0.82rem" }}
              >
                {originName}
              </div>
            </div>
            <div className="col-6">
              <div className="tracking-code mb-1">TUJUAN</div>
              <div
                className="body-font text-truncate"
                style={{ color: "var(--airmail-ink)", fontSize: "0.82rem" }}
              >
                {destinationName}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
