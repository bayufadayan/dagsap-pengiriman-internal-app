import { Link } from "react-router-dom";

export default function AdminDashboardRankings({ data }) {
  const locations = data?.locations ?? [];
  const drivers = data?.drivers ?? [];
  const creators = data?.creators ?? [];
  const maxTotal = Math.max(1, ...locations.map((item) => item.sent + item.received));

  return <div className="admin-dashboard__rankings">
    <section className="admin-dashboard__panel" aria-label="Ranking lokasi">
      <div className="admin-dashboard__section-heading"><h2>Aktivitas lokasi</h2><span>Shipment dibuat dalam periode · asal dan tujuan</span></div>
      {locations.length === 0 ? <p className="admin-dashboard__empty">Belum ada aktivitas lokasi pada periode ini.</p> : <ol className="admin-dashboard__ranking-list">
        {locations.map((location) => <li key={location.id}>
          <div className="admin-dashboard__ranking-line"><Link to={`/admin/locations/${location.id}`}>{location.name}</Link><strong>{location.sent + location.received}</strong></div>
          <div className="admin-dashboard__ranking-track"><div style={{ width: `${100 * (location.sent + location.received) / maxTotal}%` }} /></div>
          <small>Dari lokasi: {location.sent} · Ke lokasi: {location.received}</small>
        </li>)}
      </ol>}
    </section>
    <section className="admin-dashboard__panel" aria-label="Ranking pengguna">
      <div className="admin-dashboard__section-heading"><h2>Aktivitas pengguna</h2><span>Volume aktivitas, bukan penilaian kinerja</span></div>
      <h3 className="admin-dashboard__subheading">Driver · trip selesai</h3>
      {drivers.length === 0 ? <p className="admin-dashboard__empty">Belum ada trip selesai pada periode ini.</p> : <ol className="admin-dashboard__simple-rank">
        {drivers.map((driver) => <li key={driver.id}><Link to={`/admin/users/${driver.id}`}>{driver.name}</Link><strong>{driver.total}</strong></li>)}
      </ol>}
      <h3 className="admin-dashboard__subheading">User · shipment dibuat</h3>
      {creators.length === 0 ? <p className="admin-dashboard__empty">Belum ada shipment dibuat pada periode ini.</p> : <ol className="admin-dashboard__simple-rank">
        {creators.map((creator) => <li key={creator.id}><Link to={`/admin/users/${creator.id}`}>{creator.name}</Link><strong>{creator.total}</strong></li>)}
      </ol>}
    </section>
  </div>;
}
