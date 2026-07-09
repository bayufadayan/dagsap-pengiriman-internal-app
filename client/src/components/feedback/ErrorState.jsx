import SoftContainer from "../ui/SoftContainer";
import { AlertCircle } from "lucide-react";

export default function ErrorState({ message, onRetry }) {
    return (
        <SoftContainer>
            <div className="text-center py-5">
                <AlertCircle size={30} color="#c8482a" className="mb-2" />

                <h2 className="header-font fw-bold mb-1" style={{ color: "var(--airmail-ink)", fontSize: "1rem" }}>
                    Gagal memuat detail shipment
                </h2>

                <p className="body-font mb-3" style={{ color: "var(--airmail-ink)", opacity: 0.62, fontSize: "0.84rem" }}>
                    {message || "Silakan coba muat ulang halaman."}
                </p>

                <button
                    type="button"
                    onClick={onRetry}
                    className="btn fw-semibold"
                    style={{
                        backgroundColor: "var(--airmail-mid)",
                        color: "var(--airmail-white)",
                        borderRadius: 6,
                        border: "none",
                        minHeight: 42,
                        padding: "0 1rem",
                        fontSize: "0.84rem",
                    }}
                >
                    Muat Ulang
                </button>
            </div>
        </SoftContainer>
    );
}
