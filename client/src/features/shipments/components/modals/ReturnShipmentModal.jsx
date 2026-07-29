import ModalShell from "@/components/shared/ModalShell";
import LoadingSpinner from "@/components/ui/LoadingSpinner";
import SectionTitle from "@/components/shared/SectionTitle";
import { safeText } from "@/utils/formatters";
import { RotateCcw, X } from "lucide-react";

export default function ReturnShipmentModal({
    shipment,
    note,
    onChangeNote,
    onClose,
    onConfirm,
    isLoading,
}) {
    if (!shipment) return null;

    const items = Array.isArray(shipment.items) ? shipment.items : [];

    const shipmentCode =
        shipment.code ||
        shipment.shipment_code ||
        shipment.tracking_code;

    const originName =
        shipment.originLocation?.name ||
        shipment.origin_location ||
        shipment.origin_name;

    const destinationName =
        shipment.destinationLocation?.name ||
        shipment.destination_location ||
        shipment.destination_name;

    const itemCount =
        typeof shipment.item_count === "number"
            ? shipment.item_count
            : items.length;

    return (
        <ModalShell maxWidth={560} maxHeight="92vh">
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
                        disabled={isLoading}
                        aria-label="Tutup modal"
                        className="btn d-flex align-items-center justify-content-center flex-shrink-0"
                        style={{
                            width: 34,
                            height: 34,
                            borderRadius: 6,
                            border: "1px solid var(--airmail-pale)",
                            color: "var(--airmail-ink)",
                            opacity: isLoading ? 0.6 : 1,
                        }}
                    >
                        <X size={16} />
                    </button>
                </div>

                <div className="tracking-row mb-3">
                    <div className="tracking-code mb-1">
                        SHIPMENT UTAMA
                    </div>

                    <div
                        className="body-font fw-semibold"
                        style={{
                            color: "var(--airmail-ink)",
                            fontSize: "0.9rem",
                        }}
                    >
                        {safeText(shipmentCode)}
                    </div>
                </div>

                <div className="tracking-row mb-3">
                    <div className="tracking-code mb-1">
                        RUTE RETURN
                    </div>

                    <div
                        className="body-font fw-semibold"
                        style={{
                            color: "var(--airmail-ink)",
                            fontSize: "0.9rem",
                        }}
                    >
                        {safeText(destinationName)} → {safeText(originName)}
                    </div>

                    <div
                        className="body-font"
                        style={{
                            color: "var(--airmail-ink)",
                            opacity: 0.62,
                            fontSize: "0.78rem",
                        }}
                    >
                        {itemCount} item akan dimasukkan ke shipment return.
                    </div>
                </div>

                <div
                    className="body-font mb-3"
                    style={{
                        color: "var(--airmail-ink)",
                        backgroundColor: "rgba(234, 241, 251, 0.45)",
                        border: "1px solid var(--airmail-pale)",
                        borderRadius: 8,
                        padding: "0.85rem",
                        fontSize: "0.82rem",
                        lineHeight: 1.5,
                    }}
                >
                    Penerima shipment utama akan menjadi pengirim. Lokasi tujuan
                    shipment utama juga akan menjadi lokasi asal shipment return.
                </div>

                <label
                    className="body-font fw-semibold mb-1"
                    style={{
                        color: "var(--airmail-ink)",
                        fontSize: "0.78rem",
                    }}
                >
                    Catatan Return
                </label>

                <textarea
                    value={note ?? ""}
                    onChange={(event) => onChangeNote(event.target.value)}
                    disabled={isLoading}
                    placeholder="Contoh: Dokumen sudah ditandatangani dan dikirim kembali ke pengirim."
                    className="form-control body-font"
                    style={{
                        minHeight: 92,
                        borderRadius: 6,
                        borderColor: "var(--airmail-pale)",
                        color: "var(--airmail-ink)",
                        fontSize: "0.86rem",
                        boxShadow: "none",
                        resize: "vertical",
                        opacity: isLoading ? 0.7 : 1,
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
                        {isLoading ? (
                            <LoadingSpinner
                                width={16}
                                height={16}
                                color="#FFFFFF"
                            />
                        ) : (
                            <RotateCcw size={16} />
                        )}

                        {isLoading
                            ? "Membuat Return..."
                            : "Buat Shipment Return"}
                    </button>
                </div>
            </div>
        </ModalShell>
    );
}
