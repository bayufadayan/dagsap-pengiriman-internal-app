import SectionTitle from "@/components/shared/SectionTitle";
import { CheckCircle2, X } from "lucide-react";
import { safeText } from "@/utils/formatters";
import LoadingSpinner from "@/components/ui/LoadingSpinner";

export default function ConfirmReceivedModal({ shipment, note, onChangeNote, onClose, onConfirm, isLoading }) {
    return (
        <div
            className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-end align-items-md-center justify-content-center"
            style={{ backgroundColor: "rgba(26,43,76,0.28)", zIndex: 1050, padding: "1rem" }}
        >
            <div
                className="bg-white w-100"
                style={{
                    maxWidth: 520,
                    borderRadius: 10,
                    border: "1px solid var(--airmail-pale)",
                    overflow: "hidden",
                }}
            >
                <div className="airmail-stripe" style={{ height: 6 }} />

                <div className="p-3 p-md-4">
                    <div className="d-flex align-items-start justify-content-between gap-3 mb-3">
                        <SectionTitle
                            icon={CheckCircle2}
                            title="Konfirmasi Shipment Selesai"
                            description="Pastikan barang sudah benar-benar diterima sebelum menyelesaikan shipment."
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

                    <div className="tracking-row mb-3">
                        <div className="tracking-code mb-1">SHIPMENT</div>
                        <div className="body-font fw-semibold" style={{ color: "var(--airmail-ink)", fontSize: "0.9rem" }}>
                            {safeText(shipment?.code)}
                        </div>
                        <div className="body-font" style={{ color: "var(--airmail-ink)", opacity: 0.6, fontSize: "0.78rem" }}>
                            Dari {safeText(shipment?.sender_name)} untuk {safeText(shipment?.recipient_name)}
                        </div>
                    </div>

                    <label className="body-font fw-semibold mb-1" style={{ color: "var(--airmail-ink)", fontSize: "0.78rem" }}>
                        Catatan Konfirmasi
                    </label>
                    <textarea
                        value={note}
                        onChange={(event) => onChangeNote(event.target.value)}
                        placeholder="Contoh: Barang sudah diterima lengkap."
                        className="form-control body-font"
                        style={{
                            minHeight: 92,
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
                            disabled={isLoading}
                            className="btn fw-semibold w-100"
                            style={{
                                border: "1px solid var(--airmail-pale)",
                                color: "var(--airmail-ink)",
                                borderRadius: 6,
                                minHeight: 46,
                                opacity: isLoading ? 0.6 : 1,
                            }}
                        >
                            Batal
                        </button>

                        <button
                            type="button"
                            onClick={onConfirm}
                            disabled={isLoading}
                            className="btn fw-semibold w-100 d-flex align-items-center justify-content-center gap-2"
                            style={{
                                backgroundColor: "var(--airmail-mid)",
                                color: "var(--airmail-white)",
                                borderRadius: 6,
                                border: "none",
                                minHeight: 46,
                                opacity: isLoading ? 0.7 : 1,
                            }}
                        >
                            {isLoading ? <LoadingSpinner width={16} height={16} color="#FFFFFF" /> : <CheckCircle2 size={16} />}
                            {isLoading ? "Memproses..." : "Konfirmasi Selesai"}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}