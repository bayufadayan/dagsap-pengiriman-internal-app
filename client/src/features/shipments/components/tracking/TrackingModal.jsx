import ModalShell from "@/components/shared/ModalShell";
import SectionTitle from "@/components/shared/SectionTitle";
import LoadingSpinner from "@/components/ui/LoadingSpinner";
import { PackageSearch, X, AlertCircle, Clock3  } from "lucide-react";
import { safeText, formatDate } from "@/utils/formatters";
import { getStatusMeta } from "../../utils/shipmentMeta";

export default function TrackingModal({ state, onClose }) {
    if (!state.open) return null;

    const timeline = state.data?.timeline || [];

    return (
        <ModalShell maxWidth={720} maxHeight="92vh">
            <div className="p-3 p-md-4">
                <div className="d-flex align-items-start justify-content-between gap-3 mb-3">
                    <SectionTitle
                        icon={PackageSearch}
                        title="Riwayat Tracking"
                        description={state.shipment?.code || "Timeline shipment"}
                    />

                    <button
                        type="button"
                        onClick={onClose}
                        className="btn d-flex align-items-center justify-content-center"
                        style={{
                            width: 34,
                            height: 34,
                            borderRadius: 6,
                            border: "1px solid var(--airmail-pale)",
                            color: "var(--airmail-ink)",
                        }}
                    >
                        <X size={16} />
                    </button>
                </div>

                {state.loading && (
                    <div className="d-flex align-items-center justify-content-center gap-2 py-4">
                        <LoadingSpinner width={18} height={18} color="var(--airmail-ink)" />
                        <span className="body-font" style={{ color: "var(--airmail-ink)", opacity: 0.68, fontSize: "0.86rem" }}>
                            Memuat tracking...
                        </span>
                    </div>
                )}

                {state.error && !state.loading && (
                    <div className="text-center py-4">
                        <AlertCircle size={28} color="#c8482a" className="mb-2" />
                        <p className="body-font mb-0" style={{ color: "var(--airmail-ink)", opacity: 0.68, fontSize: "0.84rem" }}>
                            {state.error}
                        </p>
                    </div>
                )}

                {!state.loading && !state.error && timeline.length === 0 && (
                    <div className="text-center py-4">
                        <Clock3 size={30} color="var(--airmail-ink)" style={{ opacity: 0.42 }} />
                        <p
                            className="body-font mb-0 mt-2"
                            style={{ color: "var(--airmail-ink)", opacity: 0.62, fontSize: "0.84rem" }}
                        >
                            Riwayat tracking belum tersedia.
                        </p>
                    </div>
                )}

                {!state.loading && !state.error && timeline.length > 0 && (
                    <div className="d-flex flex-column gap-2">
                        {timeline.map((item, index) => {
                            const meta = getStatusMeta(item.shipment_status);
                            const Icon = meta.icon;

                            return (
                                <div
                                    key={item.id || `${item.event_type}-${index}`}
                                    className="tracking-row d-flex align-items-start gap-3"
                                >
                                    <div
                                        className="d-flex align-items-center justify-content-center flex-shrink-0"
                                        style={{
                                            width: 34,
                                            height: 34,
                                            borderRadius: 999,
                                            backgroundColor: "var(--airmail-pale)",
                                            color: "var(--airmail-ink)",
                                        }}
                                    >
                                        <Icon size={16} />
                                    </div>

                                    <div style={{ minWidth: 0 }}>
                                        <div className="d-flex align-items-center gap-2 flex-wrap mb-1">
                                            <span
                                                className="body-font fw-semibold"
                                                style={{ color: "var(--airmail-ink)", fontSize: "0.86rem" }}
                                            >
                                                {String(item.event_type || "tracking").replaceAll("_", " ")}
                                            </span>
                                            <span className={`status-stamp status-stamp--${meta.variant}`}>{meta.label}</span>
                                        </div>
                                        <div
                                            className="body-font"
                                            style={{ color: "var(--airmail-ink)", opacity: 0.62, fontSize: "0.78rem" }}
                                        >
                                            {safeText(item.notes, "Tidak ada catatan")}
                                        </div>
                                        <div className="tracking-code mt-1">
                                            {formatDate(item.created_at)}
                                            {item.actor?.name ? ` · ${item.actor.name}` : ""}
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </ModalShell>
    );
}
