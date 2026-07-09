import { getEventMeta, getStatusMeta, getArrivalLocationLabel } from "../utils/shipmentMeta";
import { formatDate, safeText } from "@/utils/formatters";

export default function TrackingItem({ log, isLast, shipment }) {
    const eventMeta = getEventMeta(log?.event_type);
    const statusMeta = getStatusMeta(log?.shipment_status);
    const Icon = eventMeta.icon;

    // [BARU] Override label default dengan label lokasi (Transit/Sampai Tujuan) jika relevan
    const arrivalLabel = getArrivalLocationLabel(log, shipment);
    const displayLabel = arrivalLabel || eventMeta.label;

    const locationText = [
        log?.location?.name,
        log?.fromLocation?.name && log?.toLocation?.name ? `${log.fromLocation.name} → ${log.toLocation.name}` : null,
        log?.box?.code,
        log?.driverTrip?.code,
    ]
        .filter(Boolean)
        .join(" · ");

    return (
        <div className="d-flex gap-3">
            <div className="d-flex flex-column align-items-center">
                <div
                    className="d-flex align-items-center justify-content-center"
                    style={{
                        width: 30,
                        height: 30,
                        borderRadius: 999,
                        backgroundColor: "var(--airmail-pale)",
                        color: "var(--airmail-ink)",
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

            <div className="pb-3" style={{ minWidth: 0, flex: 1 }}>
                <div className="d-flex align-items-center gap-2 flex-wrap mb-1">
                    <div className="body-font fw-semibold" style={{ color: "var(--airmail-ink)", fontSize: "0.84rem" }}>
                        {displayLabel}
                    </div>

                    {log?.shipment_status && (
                        <span className={`status-stamp status-stamp--${statusMeta.variant}`}>{statusMeta.label}</span>
                    )}
                </div>

                <div className="body-font" style={{ color: "var(--airmail-ink)", opacity: 0.62, fontSize: "0.76rem" }}>
                    {safeText(log?.notes || log?.description, "Tidak ada catatan tracking.")}
                </div>

                {locationText && (
                    <div className="body-font mt-1" style={{ color: "var(--airmail-ink)", opacity: 0.55, fontSize: "0.74rem" }}>
                        {locationText}
                    </div>
                )}

                <div className="tracking-code mt-1">{formatDate(log?.created_at)}</div>

                {/* {log?.actor?.name && (
          <div className="body-font mt-1" style={{ color: "var(--airmail-ink)", opacity: 0.55, fontSize: "0.74rem" }}>
            Aktor: {log.actor.name}
          </div>
        )} */}
            </div>
        </div>
    );
}