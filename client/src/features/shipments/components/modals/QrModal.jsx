import ModalShell from "@/components/shared/ModalShell";
import SectionTitle from "@/components/shared/SectionTitle";
import { QrCode, X, Download, Printer } from "lucide-react";
import { fallbackText } from "@/utils/formatters";
import InfoRow from "@/components/shared/InfoRow";
import useQrCode from "@/utils/useQrCode";
import { getLocationName } from "../../utils/locationHelpers";

export default function QrModal({ shipment, onClose, onDownload, onPrint }) {
    const { qrDataUrl, isGenerating, error } = useQrCode(shipment?.code);
    const items = Array.isArray(shipment?.items) ? shipment.items : [];

    return (
        <ModalShell maxWidth={620} onClose={onClose}>
            <div className="p-3 p-md-4">
                <div className="d-flex align-items-start justify-content-between gap-3 mb-3">
                    <SectionTitle
                        icon={QrCode}
                        title="Detail QR Code"
                        description="QR dan informasi ringkas untuk kebutuhan print atau scan."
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

                <div className="row g-3">
                    <div className="col-12 col-md-5">
                        <div
                            className="d-flex align-items-center justify-content-center h-100"
                            style={{
                                border: "1px dashed var(--airmail-mid)",
                                borderRadius: 10,
                                minHeight: 240,
                                backgroundColor: "rgba(234, 241, 251, 0.35)",
                            }}
                        >
                            {qrDataUrl ? (
                                <img
                                    src={qrDataUrl}
                                    alt={`QR Code ${shipment?.code || "shipment"}`}
                                    style={{ width: 190, height: 190, objectFit: "contain" }}
                                />
                            ) : (
                                <div className="text-center">
                                    <QrCode size={82} color="var(--airmail-ink)" strokeWidth={1.55} />
                                    <div className="tracking-code mt-2">
                                        {isGenerating ? "Membuat QR Code..." : error || fallbackText(shipment?.code)}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="col-12 col-md-7">
                        <div className="d-flex flex-column gap-2">
                            <InfoRow label="KODE" value={shipment?.code} />
                            <InfoRow label="ASAL" value={getLocationName(shipment?.originLocation)} />
                            <InfoRow label="TUJUAN" value={getLocationName(shipment?.destinationLocation)} />
                            <InfoRow label="PENGIRIM" value={shipment?.sender_name} />
                            <InfoRow label="PENERIMA" value={shipment?.recipient_name} />
                        </div>
                    </div>
                </div>

                <div className="mt-3">
                    <div className="tracking-code mb-2">DAFTAR BARANG</div>
                    <div className="d-flex flex-column gap-2" style={{ maxHeight: 190, overflowY: "auto" }}>
                        {items.length === 0 && (
                            <p
                                className="body-font mb-0 text-center py-3"
                                style={{ color: "var(--airmail-ink)", opacity: 0.55, fontSize: "0.84rem" }}
                            >
                                Tidak ada item.
                            </p>
                        )}

                        {items.map((item, index) => (
                            <div key={item.id || index} className="tracking-row">
                                <div className="body-font fw-semibold" style={{ color: "var(--airmail-ink)", fontSize: "0.84rem" }}>
                                    {String(index + 1).padStart(2, "0")}. {fallbackText(item?.item_name)}
                                </div>
                                <div className="body-font" style={{ color: "var(--airmail-ink)", opacity: 0.58, fontSize: "0.76rem" }}>
                                    Qty {fallbackText(item?.quantity, 0)}
                                    {item?.description ? ` · ${item.description}` : ""}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="d-flex flex-column flex-md-row gap-2 mt-4">
                    <button
                        type="button"
                        disabled={!qrDataUrl}
                        onClick={onDownload}
                        className="btn d-flex align-items-center justify-content-center gap-2 fw-semibold w-100"
                        style={{
                            border: "1px solid var(--airmail-pale)",
                            color: "var(--airmail-ink)",
                            borderRadius: 6,
                            minHeight: 46,
                            fontSize: "0.84rem",
                            opacity: qrDataUrl ? 1 : 0.55,
                        }}
                    >
                        <Download size={16} />
                        Download PDF
                    </button>

                    <button
                        type="button"
                        onClick={onPrint}
                        className="btn d-flex align-items-center justify-content-center gap-2 fw-semibold w-100"
                        style={{
                            backgroundColor: "var(--airmail-mid)",
                            color: "var(--airmail-white)",
                            borderRadius: 6,
                            border: "none",
                            minHeight: 46,
                            fontSize: "0.84rem",
                        }}
                    >
                        <Printer size={16} />
                        Print PDF
                    </button>
                </div>
            </div>
        </ModalShell>
    );
}
