import ModalShell from "@/components/shared/ModalShell";
import SectionTitle from "@/components/shared/SectionTitle";
import { XCircle, X } from "lucide-react";
import LoadingSpinner from "@/components/ui/LoadingSpinner";

export default function CancelConfirmModal({ reason, onChangeReason, onClose, onConfirm, isSubmitting }) {
    return (
        <ModalShell maxWidth={480} onClose={onClose}>
            <div className="p-3 p-md-4">
                <div className="d-flex align-items-start justify-content-between gap-3 mb-3">
                    <SectionTitle
                        icon={XCircle}
                        title="Batalkan Shipment"
                        description="Shipment yang dibatalkan tidak akan dilanjutkan ke proses berikutnya."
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

                <label className="body-font fw-semibold mb-1" style={{ color: "var(--airmail-ink)", fontSize: "0.78rem" }}>
                    Alasan pembatalan
                </label>
                <textarea
                    value={reason}
                    onChange={(event) => onChangeReason(event.target.value)}
                    placeholder="Contoh: Data salah / pengiriman tidak jadi dilakukan."
                    className="form-control body-font"
                    style={{
                        minHeight: 98,
                        borderRadius: 6,
                        borderColor: "var(--airmail-pale)",
                        color: "var(--airmail-ink)",
                        fontSize: "0.86rem",
                        boxShadow: "none",
                        resize: "vertical",
                    }}
                />

                <div className="d-flex flex-column flex-md-row gap-2 mt-4">
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={isSubmitting}
                        className="btn fw-semibold w-100"
                        style={{
                            border: "1px solid var(--airmail-pale)",
                            color: "var(--airmail-ink)",
                            borderRadius: 6,
                            minHeight: 46,
                            fontSize: "0.84rem",
                        }}
                    >
                        Batal
                    </button>

                    <button
                        type="button"
                        onClick={onConfirm}
                        disabled={isSubmitting || !reason.trim()}
                        className="btn d-flex align-items-center justify-content-center gap-2 fw-semibold w-100"
                        style={{
                            backgroundColor: "#c8482a",
                            color: "#fff",
                            borderRadius: 6,
                            border: "none",
                            minHeight: 46,
                            fontSize: "0.84rem",
                            opacity: isSubmitting || !reason.trim() ? 0.62 : 1,
                        }}
                    >
                        {isSubmitting && <LoadingSpinner height={16} width={16} color="#FFFFFF" />}
                        Ya, Batalkan
                    </button>
                </div>
            </div>
        </ModalShell>
    );
}
