import { PackagePlus, Search } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function CtaButtons() {
  const navigate = useNavigate();
  const handleCreateShipment = () => {
    navigate("/user/create-shipment");
  };

  return (
    <div className="d-flex gap-2">
      <button
        type="button"
        onClick={handleCreateShipment}
        className="btn d-flex align-items-center justify-content-center gap-2 flex-fill fw-medium"
        style={{
          backgroundColor: "var(--airmail-mid)",
          color: "var(--airmail-white)",
          borderRadius: "4px",
          border: "none",
          padding: "0.7rem",
        }}
      >
        <PackagePlus size={18} />
        Buat Pengiriman
      </button>
      <button
        type="button"
        className="btn d-flex align-items-center justify-content-center flex-shrink-0"
        style={{
          backgroundColor: "var(--airmail-white)",
          color: "var(--airmail-ink)",
          border: "1.5px solid var(--airmail-ink)",
          borderRadius: "4px",
          width: "48px",
        }}
        aria-label="Lacak kiriman"
      >
        <Search size={18} />
      </button>
    </div>
  );
}
