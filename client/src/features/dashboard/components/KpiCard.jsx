import { TrendingDown, TrendingUp } from "lucide-react";

/**
 * KpiCard — kartu KPI untuk dashboard Admin (desktop). Beda dengan
 * StatTile: punya trend indicator (naik/turun %) dan border tipis,
 * bukan background pale-blue solid.
 *
 * Props:
 * - value: angka utama
 * - label: keterangan kpi
 * - trend: { direction: "up" | "down", percentage: number } — opsional
 */
export default function KpiCard({ value, label, trend }) {
  const isUp = trend?.direction === "up";

  return (
    <div className="kpi-card flex-fill">
      <div className="kpi-card__value">{value}</div>
      <div className="d-flex align-items-center justify-content-between mt-1">
        <span className="kpi-card__label">{label}</span>
        {trend && (
          <span
            className="kpi-card__trend d-flex align-items-center gap-1"
            style={{ color: isUp ? "#3d6b4f" : "#c8482a" }}
          >
            {isUp ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
            {trend.percentage}%
          </span>
        )}
      </div>
    </div>
  );
}
