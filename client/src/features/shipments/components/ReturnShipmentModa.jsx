import SectionTitle from "@/components/shared/SectionTitle";
import { RotateCcw, X } from "lucide-react";
import LoadingSpinner from "@/components/ui/LoadingSpinner";
import { safeText } from "@/utils/formatters";

export default function ReturnShipmentModal({ shipment, note, onChangeNote, onClose, onConfirm, isLoading }) {
    const items = Array.isArray(shipment?.items) ? shipment.items : [];

    return (
        <div
            className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-end align-items-md-center justify-content-center"
            style={{ backgroundColor: "rgba(26,43,76,0.28)", zIndex: 1050, padding: "1rem" }}
        >
            <div
                className="bg-white w-100"
                style={{
                    maxWidth: 560,
                    borderRadius: 10,
                    border: "1px solid var(--airmail-pale)",
                    overflow: "hidden",
                }}
            >
                <div className="airmail-stripe" style={{ height: 6 }} />

                <div className="p-3 p-md-4">
                    <div className="d-flex align-items-start justify-content-between gap-3 mb-3">
                        <SectionTitle
                            icon={RotateCcw}
                            title="Kirim Balik Shipment"
                            description="Sistem akan membuat shipment baru dengan rute kebalikan dari shipment ini."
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
                        <div className="tracking-code mb-1">RUTE RETURN</div>
                        <div className="body-font fw-semibold" style={{ color: "var(--airmail-ink)", fontSize: "0.9rem" }}>
                            {safeText(shipment?.destinationLocation?.name)} → {safeText(shipment?.originLocation?.name)}
                        </div>
                        <div className="body-font" style={{ color: "var(--airmail-ink)", opacity: 0.6, fontSize: "0.78rem" }}>
                            {items.length} item akan ikut dimasukkan ke shipment balik.
                        </div>
                    </div>

                    <label className="body-font fw-semibold mb-1" style={{ color: "var(--airmail-ink)", fontSize: "0.78rem" }}>
                        Catatan Return
                    </label>
                    <textarea
                        value={note}
                        onChange={(event) => onChangeNote(event.target.value)}
                        placeholder="Contoh: Dokumen sudah ditandatangani, dikirim balik ke pengirim."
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
                            {isLoading ? <LoadingSpinner width={16} height={16} color="#FFF"/> : <RotateCcw size={16} />}
                            {isLoading ? "Membuat..." : "Buat Shipment Balik"}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}