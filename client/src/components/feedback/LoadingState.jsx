import SoftContainer from "../ui/SoftContainer";
import LoadingSpinner from "../ui/LoadingSpinner";

export default function LoadingState() {
    return (
        <SoftContainer>
            <div className="d-flex align-items-center justify-content-center gap-2 py-5">
                <LoadingSpinner height={18} width={18} color="var(--airmail-ink)" />
                <span className="body-font" style={{ color: "var(--airmail-ink)", opacity: 0.68, fontSize: "0.86rem" }}>
                    Memuat detail shipment...
                </span>
            </div>
        </SoftContainer>
    );
}