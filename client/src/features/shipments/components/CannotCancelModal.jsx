import ModalShell from "@/components/shared/ModalShell";
import { AlertCircle } from "lucide-react";

export default function CannotCancelModal({ message, onClose }) {
    return (
        <ModalShell maxWidth={440} onClose={onClose}>
            <div className="p-3 p-md-4 text-center">
                <div
                    className="d-inline-flex align-items-center justify-content-center mb-3"
                    style={{
                        width: 54,
                        height: 54,
                        borderRadius: 12,
                        backgroundColor: "rgba(200, 72, 42, 0.1)",
                        color: "#c8482a",
                    }}
                >
                    <AlertCircle size={25} />
                </div>

                <h2 className="header-font fw-bold mb-2" style={{ color: "var(--airmail-ink)", fontSize: "1.08rem" }}>
                    Shipment Tidak Bisa Dibatalkan
                </h2>

                <p className="body-font mb-4" style={{ color: "var(--airmail-ink)", opacity: 0.64, fontSize: "0.86rem" }}>
                    {message || "Shipment sudah masuk ke proses operasional lanjutan, sehingga tidak bisa dibatalkan."}
                </p>

                <button
                    type="button"
                    onClick={onClose}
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
                    Mengerti
                </button>
            </div>
        </ModalShell>
    );
}
