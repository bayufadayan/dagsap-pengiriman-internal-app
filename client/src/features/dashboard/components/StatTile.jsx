/**
 * StatTile — tile statistik sederhana, dipakai di dashboard mobile
 * (User, PIC, Driver). Untuk dashboard Admin (desktop), pakai KpiCard
 * yang punya trend indicator.
 */
export default function StatTile({ value, label }) {
  return (
    <div className="stat-tile flex-fill text-center">
      <div className="stat-tile__value">{value}</div>
      <div className="stat-tile__label">{label}</div>
    </div>
  );
}
