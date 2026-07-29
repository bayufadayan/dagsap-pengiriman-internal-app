import SoftContainer from "@/components/ui/SoftContainer";
import { Info } from "lucide-react";

export default function InfoCard() {
    return (
        <SoftContainer className="mt-3 d-none d-lg-block" style={{ backgroundColor: "rgba(234, 241, 251, 0.45)" }}>
            <div className="d-flex align-items-center gap-2 mb-2">
                <Info size={16} color="var(--airmail-ink)" />
                <div className="tracking-code">CATATAN</div>
            </div>

            <p className="body-font mb-0" style={{ color: "var(--airmail-ink)", opacity: 0.68, fontSize: "0.8rem" }}>
                Konfirmasi hanya bisa dilakukan saat shipment sudah berada di lokasi tujuan dan tidak sedang berada di box
                aktif.
            </p>
        </SoftContainer>
    );
}
