import { getEventMeta, getStatusMeta, getArrivalLocationLabel } from "../utils/shipmentMeta";
import { fallbackText } from "@/utils/formatters";
import { getLocationName } from "../utils/locationHelpers";
import { formatDate } from "@/utils/formatters";

export default function TrackingTimelineItem({ log, isLast, shipment }) {
    const meta = getEventMeta(log?.event_type);
    const Icon = meta.icon;
    const statusMeta = getStatusMeta(log?.shipment_status);
    const locationName = getLocationName(log?.location);

    const arrivalLabel = getArrivalLocationLabel(log, shipment);
    const displayLabel = arrivalLabel || meta.label;

    return (
        <div className="d-flex gap-3">
            <div className="d-flex flex-column align-items-center">
                <div
                    className="d-flex align-items-center justify-content-center"
                    style={{
                        width: 30,
                        height: 30,
                        borderRadius: 999,
                        backgroundColor: meta.isDanger ? "rgba(200, 72, 42, 0.1)" : "var(--airmail-pale)",
                        color: meta.isDanger ? "#c8482a" : "var(--airmail-ink)",
                        border: "1px solid var(--airmail-pale)",
                    }}
                >
                    <Icon size={15} />
                </div>

                {!isLast && (
                    <div
                        style={{
                            width: 1,
                            minHeight: 42,
                            backgroundColor: "var(--airmail-pale)",
                        }}
                    />
                )}
            </div>

            <div className="pb-3" style={{ minWidth: 0 }}>
                <div className="d-flex align-items-center gap-2 flex-wrap mb-1">
                    <div className="body-font fw-semibold" style={{ color: "var(--airmail-ink)", fontSize: "0.84rem" }}>
                        {displayLabel}
                    </div>

                    <span className={`status-stamp status-stamp--${statusMeta.variant}`}>{statusMeta.label}</span>
                </div>

                <div className="body-font" style={{ color: "var(--airmail-ink)", opacity: 0.62, fontSize: "0.76rem" }}>
                    {fallbackText(log?.notes, meta.description)}
                </div>

                <div className="tracking-code mt-1">
                    {formatDate(log?.created_at)}
                    {locationName !== "-" ? ` · ${locationName}` : ""}
                </div>
            </div>
        </div>
    );
}
