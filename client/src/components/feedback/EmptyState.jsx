import SoftContainer from "../ui/SoftContainer";
import { Package } from "lucide-react";

export default function EmptyState() {
    return (
        <SoftContainer>
            <div className="text-center py-5">
                <Package size={30} color="var(--airmail-ink)" className="mb-2" />

                <h2 className="header-font fw-bold mb-1" style={{ color: "var(--airmail-ink)", fontSize: "1rem" }}>
                    Detail shipment tidak ditemukan
                </h2>

                <p className="body-font mb-0" style={{ color: "var(--airmail-ink)", opacity: 0.62, fontSize: "0.84rem" }}>
                    Data shipment kosong atau sudah tidak tersedia.
                </p>
            </div>
        </SoftContainer>
    );
}