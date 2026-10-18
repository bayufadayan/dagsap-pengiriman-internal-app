import { Link } from "react-router-dom";

import formatDateTime from "@/utils/formatDateTime";

export default function AdminDashboardAlerts({ data }) {
  const counts = data?.counts ?? {};
  const sections = [
    { name: "Shipment belum diperbarui (>48 jam)", count: counts.shipments, rows: data?.shipments ?? [], path: "/admin/shipments", getCode: (item) => item.code, getTime: (item) => item.updated_at },
    { name: "Box menunggu (>24 jam)", count: counts.boxes, rows: data?.boxes ?? [], path: "/admin/boxes", getCode: (item) => item.code, getTime: (item) => item.updated_at },
    { name: "Trip tertahan (>24 jam)", count: counts.trips, rows: data?.trips ?? [], path: "/admin/driver-trips", getCode: (item) => item.code, getTime: (item) => item.departed_at ?? item.created_at },
    { name: "Pembatalan menunggu review", count: counts.cancellations, rows: data?.cancellations ?? [], path: "/admin/pickup-cancellations", getCode: (item) => item.trip_code, getTime: (item) => item.requested_at },
  ];
  const total = sections.reduce((sum, item) => sum + (item.count ?? 0), 0);

  return <section className="admin-dashboard__panel admin-dashboard__alerts" aria-label="Indikator perhatian operasional">
    <div className="admin-dashboard__section-heading"><h2>Perlu perhatian</h2><span>{total} temuan saat ini</span></div>
    <p className="admin-dashboard__footnote">Menggunakan waktu pembaruan/status sebagai indikator, bukan SLA resmi. Periksa detail sebelum mengambil keputusan.</p>
    <div className="admin-dashboard__alert-grid">
      {sections.map((section) => <div className="admin-dashboard__alert-category" key={section.name}>
        <div className="admin-dashboard__alert-heading"><h3>{section.name}</h3><strong>{section.count ?? 0}</strong></div>
        {(section.count ?? 0) === 0 ? <p className="admin-dashboard__empty">Tidak ada data yang memenuhi kriteria ini.</p> : <ul>
          {section.rows.map((item) => <li key={item.id}>
            <Link to={`${section.path}/${item.id}`}>{section.getCode(item)}</Link>
            <span>{formatDateTime(section.getTime(item))}</span>
          </li>)}
        </ul>}
        <Link className="admin-dashboard__section-link" to={section.path}>Buka daftar <span aria-hidden="true">↗</span></Link>
      </div>)}
    </div>
  </section>;
}
