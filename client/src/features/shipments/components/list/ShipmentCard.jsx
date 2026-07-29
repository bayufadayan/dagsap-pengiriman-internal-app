import { getStatusMeta } from "../../utils/shipmentMeta";
import { safeText, formatDate } from "@/utils/formatters";
import {
  canConfirmShipmentFromList,
  canShowReturnAction,
  isFinishedShipment,
} from "../../utils/shipmentPermissions";
import MoreMenu from "./MoreMenu";

import { RotateCcw, MapPin, ArrowRight, CalendarDays, CheckCircle2 } from "lucide-react";

export default function ShipmentCard({ shipment, menuOpen, onToggleMenu, onDetail, onTracking, onConfirm, onReturn }) {
    const statusMeta = getStatusMeta(shipment.status);
    const StatusIcon = statusMeta.icon;
    const confirmable = canConfirmShipmentFromList(shipment);
    const showReturn =
      canShowReturnAction(shipment) && !isFinishedShipment(shipment);

    return (
        <div
            role="button"
            tabIndex={0}
            onClick={onDetail}
            onKeyDown={(event) => event.key === "Enter" && onDetail()}
            className="tracking-row w-100 text-start"
            style={{
                backgroundColor: "#fff",
                borderRadius: 8,
                padding: "1rem",
                cursor: "pointer",
                border: "1px solid #c3c6d6",
            }}
        >
            <div className="d-flex align-items-start justify-content-between gap-3">
                <div style={{ minWidth: 0 }}>
                    <div className="d-flex align-items-center gap-2 flex-wrap mb-1">
                        <span className="tracking-code">{safeText(shipment.code)}</span>
                        {shipment.is_round_trip && (
                            <span
                                className="d-inline-flex align-items-center gap-1 body-font fw-semibold"
                                style={{
                                    color: "var(--airmail-mid)",
                                    backgroundColor: "var(--airmail-pale)",
                                    borderRadius: 999,
                                    padding: "0.22rem 0.48rem",
                                    fontSize: "0.68rem",
                                }}
                            >
                                <RotateCcw size={12} />
                                Round Trip
                            </span>
                        )}
                    </div>

                    <div className="body-font fw-semibold mb-2" style={{ color: "var(--airmail-ink)", fontSize: "0.92rem" }}>
                        {safeText(shipment.sender_name)} → {safeText(shipment.recipient_name)}
                    </div>
                </div>

                <div className="d-flex align-items-start gap-2 flex-shrink-0">
                    <span className={`status-stamp status-stamp--${statusMeta.variant}`}>{statusMeta.label}</span>
                    <MoreMenu
                        shipment={shipment}
                        isOpen={menuOpen}
                        onToggle={onToggleMenu}
                        onDetail={onDetail}
                        onTracking={onTracking}
                        onReturn={onReturn}
                    />
                </div>
            </div>

            <div
                className="d-flex align-items-center gap-2 mb-2 body-font"
                style={{ color: "var(--airmail-ink)", fontSize: "0.8rem", minWidth: 0 }}
            >
                <MapPin size={15} style={{ opacity: 0.65, flexShrink: 0 }} />
                <span className="text-truncate">{safeText(shipment.origin_location)}</span>
                <ArrowRight size={14} style={{ opacity: 0.5, flexShrink: 0 }} />
                <span className="text-truncate">{safeText(shipment.destination_location)}</span>
            </div>

            <div
                className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-2 mt-3 pt-3"
                style={{ borderTop: "1px solid var(--airmail-pale)" }}
            >
                <div className="d-flex align-items-center gap-2" style={{ minWidth: 0 }}>
                    <StatusIcon size={16} color="var(--airmail-ink)" style={{ opacity: 0.7, flexShrink: 0 }} />
                    <span
                        className="body-font text-truncate"
                        style={{ color: "var(--airmail-ink)", opacity: 0.68, fontSize: "0.78rem" }}
                    >
                        Posisi: {safeText(shipment.current_location)}
                    </span>
                </div>

                <div
                    className="d-flex align-items-center gap-1 body-font flex-shrink-0"
                    style={{ color: "var(--airmail-ink)", opacity: 0.62, fontSize: "0.76rem" }}
                >
                    <CalendarDays size={14} />
                    {formatDate(shipment.created_at)}
                </div>
            </div>

            <div className="d-flex flex-column flex-md-row gap-2 mt-3">
                <button
                    type="button"
                    disabled={!confirmable}
                    onClick={(event) => {
                        event.stopPropagation();
                        onConfirm();
                    }}
                    className="btn d-flex align-items-center justify-content-center gap-2 fw-semibold flex-grow-1"
                    style={{
                        backgroundColor: confirmable ? "var(--airmail-mid)" : "var(--airmail-pale)",
                        color: confirmable ? "var(--airmail-white)" : "var(--airmail-ink)",
                        borderRadius: 6,
                        border: "1px solid var(--airmail-pale)",
                        minHeight: 40,
                        fontSize: "0.82rem",
                        opacity: confirmable ? 1 : 0.62,
                    }}
                >
                    <CheckCircle2 size={15} />
                    Konfirmasi Sampai
                </button>

                {showReturn && (
                    <button
                        type="button"
                        onClick={(event) => {
                            event.stopPropagation();
                            onReturn();
                        }}
                        className="btn d-flex align-items-center justify-content-center gap-2 fw-semibold flex-grow-1"
                        style={{
                            backgroundColor: "#fff",
                            color: "var(--airmail-ink)",
                            borderRadius: 6,
                            border: "1px solid var(--airmail-pale)",
                            minHeight: 40,
                            fontSize: "0.82rem",
                        }}
                    >
                        <RotateCcw size={15} />
                        Kirim Balik
                    </button>
                )}
            </div>
        </div>
    );
}
