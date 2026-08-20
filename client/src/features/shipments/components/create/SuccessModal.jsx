import { CheckCircle2 } from "lucide-react";

import ModalShell from "@/components/shared/ModalShell";

export default function SuccessModal({ shipment, onDetail, onDashboard, onCreateAnother }) {
    if (!shipment) return null;

    return (
        <ModalShell maxWidth={460} maxHeight="none">
                <div className="p-3 p-md-4 text-center">
                    <div
                        className="d-flex align-items-center justify-content-center mx-auto mb-3"
                        style={{
                            width: 58,
                            height: 58,
                            borderRadius: 999,
                            backgroundColor: "rgba(46, 125, 90, 0.12)",
                            color: "#2e7d5a",
                            border: "1px solid rgba(46, 125, 90, 0.2)",
                        }}
                    >
                        <CheckCircle2 size={27} />
                    </div>

                    <h2 className="header-font fw-bold mb-2" style={{ color: "var(--airmail-ink)", fontSize: "1.15rem" }}>
                        Pengiriman berhasil dibuat
                    </h2>

                    <p className="body-font mb-3" style={{ color: "var(--airmail-ink)", opacity: 0.64, fontSize: "0.84rem" }}>
                        Shipment sudah masuk ke sistem dan menunggu proses dari PIC.
                    </p>

                    <div className="tracking-row text-start mb-3" style={{ backgroundColor: "rgba(234, 241, 251, 0.45)" }}>
                        <div className="tracking-code mb-1">KODE SHIPMENT</div>
                        <div className="body-font fw-semibold" style={{ color: "var(--airmail-ink)", fontSize: "0.9rem" }}>
                            {shipment.code || "-"}
                        </div>
                    </div>

                    <div className="d-flex flex-column flex-md-row gap-2">
                        <button
                            type="button"
                            onClick={onDashboard}
                            className="btn fw-semibold w-100"
                            style={{
                                border: "1px solid var(--airmail-pale)",
                                color: "var(--airmail-ink)",
                                borderRadius: 6,
                                minHeight: 46,
                                fontSize: "0.86rem",
                            }}
                        >
                            Kembali ke Dashboard
                        </button>

                        <button
                            type="button"
                            onClick={onDetail}
                            className="btn fw-semibold w-100"
                            style={{
                                backgroundColor: "var(--airmail-mid)",
                                color: "var(--airmail-white)",
                                borderRadius: 6,
                                border: "none",
                                minHeight: 46,
                                fontSize: "0.86rem",
                            }}
                        >
                            Lihat Detail
                        </button>
                    </div>

                    <button
                        type="button"
                        onClick={onCreateAnother}
                        className="btn btn-link body-font mt-3 p-0"
                        style={{
                            color: "var(--airmail-mid)",
                            fontSize: "0.8rem",
                            fontWeight: 600,
                            textDecoration: "underline",
                            textUnderlineOffset: 3,
                        }}
                    >
                        Buat shipment lain
                    </button>
                </div>
        </ModalShell>
    );
}
