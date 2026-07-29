import { MoreHorizontal, Eye, PackageSearch, RotateCcw } from "lucide-react";
import {
  canShowReturnAction,
  isFinishedShipment,
} from "../../utils/shipmentPermissions";

export default function MoreMenu({ shipment, isOpen, onToggle, onDetail, onTracking, onReturn }) {
    return (
        <div className="position-relative">
            <button
                type="button"
                onClick={(event) => {
                    event.stopPropagation();
                    onToggle();
                }}
                className="btn d-flex align-items-center justify-content-center"
                style={{
                    width: 34,
                    height: 34,
                    borderRadius: 6,
                    border: "1px solid var(--airmail-pale)",
                    color: "var(--airmail-ink)",
                    backgroundColor: "#fff",
                }}
            >
                <MoreHorizontal size={16} />
            </button>

            {isOpen && (
                <div
                    className="position-absolute bg-white"
                    onClick={(event) => event.stopPropagation()}
                    style={{
                        top: "calc(100% + 6px)",
                        right: 0,
                        zIndex: 30,
                        width: 210,
                        border: "1px solid var(--airmail-pale)",
                        borderRadius: 8,
                        boxShadow: "0 12px 30px rgba(26,43,76,0.12)",
                        overflow: "hidden",
                    }}
                >
                    <button
                        type="button"
                        onClick={onDetail}
                        className="btn w-100 text-start d-flex align-items-center gap-2"
                        style={{ borderRadius: 0, color: "var(--airmail-ink)", fontSize: "0.82rem" }}
                    >
                        <Eye size={15} />
                        Detail Incoming
                    </button>
                    <button
                        type="button"
                        onClick={onTracking}
                        className="btn w-100 text-start d-flex align-items-center gap-2"
                        style={{
                            borderRadius: 0,
                            color: "var(--airmail-ink)",
                            fontSize: "0.82rem",
                            borderTop: "1px solid var(--airmail-pale)",
                        }}
                    >
                        <PackageSearch size={15} />
                        Lacak Shipment
                    </button>
                    {canShowReturnAction(shipment) &&
                      !isFinishedShipment(shipment) && (
                        <button
                            type="button"
                            onClick={onReturn}
                            className="btn w-100 text-start d-flex align-items-center gap-2"
                            style={{
                                borderRadius: 0,
                                color: "var(--airmail-ink)",
                                fontSize: "0.82rem",
                                borderTop: "1px solid var(--airmail-pale)",
                            }}
                        >
                            <RotateCcw size={15} />
                            Kirim Balik
                        </button>
                    )}
                </div>
            )}
        </div>
    );
}
