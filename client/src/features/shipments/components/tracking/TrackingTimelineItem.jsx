import {
  getArrivalLocationLabel,
  getEventMeta,
  getStatusMeta,
} from "../../utils/shipmentMeta";
import { fallbackText } from "@/utils/formatters";
import { getLocationName } from "../../utils/locationHelpers";
import { formatDate } from "@/utils/formatters";
import { UserRound } from "lucide-react";

export default function TrackingTimelineItem({ log, isLast, shipment }) {
    const meta = getEventMeta(log?.event_type);
    const Icon = meta.icon;
    const statusMeta = getStatusMeta(log?.shipment_status);
    const locationName = getLocationName(log?.location);

    const arrivalLabel = getArrivalLocationLabel(log, shipment);
    const displayLabel = arrivalLabel || meta.label;
    const isInTransit = statusMeta.label === "Dalam Perjalanan";
    const actorName = log?.actor?.name || "-";

    return (
        <div className="d-flex gap-3">
            <div className="d-flex flex-column align-items-center">
                <div
                    className="d-flex align-items-center justify-content-center rounded-circle border"
                    style={{
                        width: 30,
                        height: 30,
                        backgroundColor: meta.isDanger ? "rgba(200, 72, 42, 0.1)" : "var(--airmail-pale)",
                        color: meta.isDanger ? "#c8482a" : "var(--airmail-ink)",
                        borderColor: "var(--airmail-pale)",
                    }}
                >
                    <Icon size={15} />
                </div>

                {!isLast && (
                    <div style={{ width: 1, minHeight: 42, backgroundColor: "var(--airmail-pale)" }} />
                )}
            </div>

            <div className="pb-3 flex-grow-1" style={{ minWidth: 0 }}>
                <div className="d-flex flex-column gap-1">
                    {/* Header */}
                    <div className="d-flex align-items-start justify-content-between gap-2">
                        <div
                            className="body-font fw-semibold flex-grow-1"
                            style={{ color: "var(--airmail-ink)", fontSize: "0.86rem", minWidth: 0 }}
                        >
                            {displayLabel}
                        </div>

                        <span className={`status-stamp status-stamp--${statusMeta.variant} flex-shrink-0 ms-auto`}>
                            {statusMeta.label}
                        </span>
                    </div>

                    {/* Notes */}
                    <div
                        className="body-font opacity-75"
                        style={{ color: "var(--airmail-ink)", fontSize: "0.76rem", lineHeight: 1.45 }}
                    >
                        {fallbackText(log?.notes)}
                    </div>

                    {/* Meta info */}
                    <div className="d-flex align-items-center gap-2 flex-wrap mt-1">
                        <span className="tracking-code">
                            {formatDate(log?.created_at)}
                        </span>

                        {locationName !== "-" && (
                            <span
                                className="d-inline-flex align-items-center gap-1 body-font fw-medium rounded-pill px-2 py-1"
                                style={{
                                    backgroundColor: "rgba(111, 66, 193, 0.07)",
                                    color: "var(--airmail-ink)",
                                    fontSize: "0.72rem",
                                    maxWidth: "100%",
                                }}
                            >
                                <span className="opacity-50">Lokasi</span>
                                <span className="text-truncate" style={{ maxWidth: 180 }}>
                                    {locationName}
                                </span>
                            </span>
                        )}
                    </div>

                    {/* Driver */}
                    {isInTransit && actorName !== "-" && (
                        <div
                            className="d-flex align-items-center gap-2 mt-2 body-font rounded-3 border"
                            style={{
                                width: "fit-content",
                                maxWidth: "100%",
                                padding: "8px 10px",
                                backgroundColor: "rgba(248, 249, 250, 0.95)",
                                borderColor: "rgba(111, 66, 193, 0.16)",
                                boxShadow: "0 2px 8px rgba(17, 24, 39, 0.04)",
                                color: "var(--airmail-ink)",
                            }}
                        >
                            <div
                                className="d-inline-flex align-items-center justify-content-center rounded-2 flex-shrink-0"
                                style={{
                                    width: 26,
                                    height: 26,
                                    backgroundColor: "rgba(111, 66, 193, 0.1)",
                                    color: "rgb(111, 66, 193)",
                                }}
                            >
                                <UserRound size={15} strokeWidth={2.2} />
                            </div>

                            <div style={{ minWidth: 0 }}>
                                <div className="opacity-50 lh-1 mb-1" style={{ fontSize: "0.68rem" }}>
                                    Driver
                                </div>

                                <div
                                    className="text-truncate fw-semibold"
                                    style={{ fontSize: "0.78rem", maxWidth: 190, lineHeight: 1.25 }}
                                >
                                    {actorName}
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
