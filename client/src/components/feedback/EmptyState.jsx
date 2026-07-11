import SoftContainer from "@/components/ui/SoftContainer";
import { PackageSearch } from "lucide-react";

export default function EmptyState({ isFiltered = false }) {
    return (
        <SoftContainer>
            <div className="text-center py-4">
                <div
                    className="d-inline-flex align-items-center justify-content-center mb-3"
                    style={{
                        width: 54,
                        height: 54,
                        borderRadius: 12,
                        backgroundColor: "var(--airmail-pale)",
                        color: "var(--airmail-ink)",
                    }}
                >
                    <PackageSearch size={24} />
                </div>

                <h2
                    className="header-font fw-bold mb-1"
                    style={{
                        color: "var(--airmail-ink)",
                        fontSize: "1rem",
                    }}
                >
                    {isFiltered ? "Shipment tidak ditemukan" : "Belum ada shipment"}
                </h2>

                <p
                    className="body-font mb-0"
                    style={{
                        color: "var(--airmail-ink)",
                        opacity: 0.62,
                        fontSize: "0.84rem",
                    }}
                >
                    {isFiltered
                        ? "Coba ubah kata kunci atau status filter."
                        : "Shipment akan muncul di sini ketika data tersedia."}
                </p>
            </div>
        </SoftContainer>
    );
}