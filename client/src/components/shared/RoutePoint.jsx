import { MapPin } from "lucide-react";
import { getLocationName } from "@/features/shipments/utils/locationHelpers";
import { getLocationSubtitle } from "@/features/shipments/utils/locationHelpers";

export default function RoutePoint({ title, location, isCurrent }) {
  return (
    <div
      style={{
        border: "1px solid #c3c6d6",
        borderRadius: 8,
        padding: "0.9rem",
        backgroundColor: isCurrent ? "rgba(234, 241, 251, 0.55)" : "#fff",
        height: "100%",
      }}
    >
      <div className="d-flex align-items-center gap-2 mb-2">
        <MapPin size={15} color="var(--airmail-ink)" />
        <span className="tracking-code">{title}</span>
      </div>

      <h3 className="header-font fw-bold mb-1" style={{ color: "var(--airmail-ink)", fontSize: "0.95rem" }}>
        {getLocationName(location)}
      </h3>

      <p className="body-font mb-0" style={{ color: "var(--airmail-ink)", opacity: 0.58, fontSize: "0.76rem" }}>
        {getLocationSubtitle(location)}
      </p>
    </div>
  );
}
