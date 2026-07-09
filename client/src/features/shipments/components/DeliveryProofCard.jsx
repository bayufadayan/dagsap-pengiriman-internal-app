import { resolveAssetUrl } from "@/utils/assetHelpers";
import { ImageIcon, ExternalLink } from "lucide-react";
import { fallbackText } from "@/utils/formatters";
import { formatDate } from "@/utils/formatters";

export default function DeliveryProofCard({ proof, index }) {
    const imageUrl = resolveAssetUrl(
        proof?.img_proof_url || proof?.proof_image_url || proof?.image_url || proof?.file_url,
    );

    return (
        <div
            className="tracking-row p-3 mb-3 d-flex align-items-sm-center flex-column flex-sm-row gap-3"
            style={{
                border: "1px solid var(--airmail-pale)",
                borderRadius: 8,
                backgroundColor: "#fff",
                boxShadow: "0 2px 4px rgba(0,0,0,0.02)", // Kasih shadow super tipis biar elegan
            }}
        >
            {/* 1. Bagian Thumbnail Foto */}
            <div
                className="flex-shrink-0 position-relative overflow-hidden"
                style={{
                    width: 72,
                    height: 72,
                    borderRadius: 6,
                    backgroundColor: "#f8f9fa",
                    border: "1px solid var(--airmail-pale)",
                }}
            >
                {imageUrl ? (
                    <img
                        src={imageUrl}
                        alt={`Bukti ${index + 1}`}
                        style={{ width: "100%", height: "100%", objectFit: "cover" }}
                    />
                ) : (
                    <div className="w-100 h-100 d-flex align-items-center justify-content-center" style={{ opacity: 0.3 }}>
                        <ImageIcon size={24} color="var(--airmail-ink)" />
                    </div>
                )}
            </div>

            {/* 2. Bagian Teks Detail (Tengah) */}
            <div className="flex-grow-1" style={{ minWidth: 0 }}>
                {/* <div className="tracking-code mb-1">BUKTI {String(index + 1).padStart(2, "0")}</div> */}

                <div
                    className="body-font fw-semibold text-truncate"
                    style={{ color: "var(--airmail-ink)", fontSize: "0.86rem" }}
                >
                    {fallbackText(proof?.receiver_name || proof?.uploadedBy?.name || proof?.createdBy?.name, "Bukti diterima")}
                </div>

                <div
                    className="body-font text-truncate mt-1"
                    style={{ color: "var(--airmail-ink)", opacity: 0.65, fontSize: "0.78rem" }}
                >
                    {fallbackText(proof?.notes || proof?.description, "Tidak ada catatan")}
                </div>

                <div className="body-font mt-1" style={{ color: "var(--airmail-ink)", opacity: 0.45, fontSize: "0.72rem" }}>
                    {formatDate(proof?.created_at)}
                </div>
            </div>

            {/* 3. Tombol Lihat Bukti (Kanan) */}
            <button
                type="button"
                disabled={!imageUrl}
                onClick={() => imageUrl && window.open(imageUrl, "_blank", "noopener,noreferrer")}
                className="btn d-flex align-items-center justify-content-center gap-2 flex-shrink-0 transition-all"
                style={{
                    borderRadius: 6,
                    border: "1px solid var(--airmail-pale)",
                    backgroundColor: imageUrl ? "#fff" : "#f8f9fa",
                    color: imageUrl ? "var(--airmail-ink)" : "#adb5bd",
                    fontSize: "0.82rem",
                    fontWeight: 500,
                    padding: "0.5rem 0.85rem",
                    cursor: imageUrl ? "pointer" : "not-allowed",
                }}
            >
                <ExternalLink size={14} />
                Lihat Bukti
            </button>
        </div>
    );
}
