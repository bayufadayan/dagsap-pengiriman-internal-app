import { Package } from "lucide-react";
import StatusStamp from "./StatusStamp";
import styles from "../dashboard.module.css";
import cn from "@/utils/cn";

export default function RecentShipments({ recentShipmentData = [] }) {
  return (
    <div>
      <div className="d-flex align-items-center justify-content-between mb-1">
        <h2
          className="header-font fw-bold mb-0"
          style={{ color: "var(--airmail-ink)", fontSize: "1.05rem" }}
        >
          Kiriman Terbaru
        </h2>
        <span className="body-font" style={{ color: "var(--airmail-mid)", fontSize: "0.82rem" }}>
          Lihat Semua
        </span>
      </div>

      <div>
        {recentShipmentData.map((shipment) => (
          <div
            key={shipment.trackingCode}
            className={cn(
              styles.recentShipmentTrackingRow,
              "tracking-row d-flex align-items-center justify-content-between",
            )}
          >
            <div className="d-flex align-items-center gap-2">
              <Package size={18} color="var(--airmail-ink)" style={{ opacity: 0.6 }} />
              <div>
                <div className={cn(styles.recentShipmentTrackingCode)}>{shipment.trackingCode}</div>
                <div
                  className="body-font"
                  style={{ fontSize: "0.78rem", color: "var(--airmail-ink)", opacity: 0.65 }}
                >
                  {shipment.destination}
                </div>
              </div>
            </div>
            <StatusStamp label={shipment.status} variant={shipment.variant} />
          </div>
        ))}
      </div>
    </div>
  );
}
