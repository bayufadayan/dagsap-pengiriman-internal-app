import { Link } from "react-router-dom";

import formatDateTime from "@/utils/formatDateTime";

export default function AdminDashboardRecent({ data }) {
  const sections = [
    { title: "Shipment terbaru", records: data?.shipments ?? [], link: (item) => `/admin/shipments/${item.id}`, label: (item) => item.code, detail: (item) => item.status },
    { title: "Trip terbaru", records: data?.trips ?? [], link: (item) => `/admin/driver-trips/${item.id}`, label: (item) => item.code, detail: (item) => item.status },
    { title: "Tracking terbaru", records: data?.tracking ?? [], link: (item) => `/admin/shipments/${item.shipment_id}`, label: (item) => item.shipment?.code ?? item.shipment_id, detail: (item) => item.event_type },
    { title: "Aktivitas admin", records: data?.audit ?? [], link: () => "/admin/activity", label: (item) => item.action, detail: (item) => item.entity_type },
  ];
  return <section className="admin-dashboard__panel" aria-labelledby="admin-recent-title">
    <div className="admin-dashboard__section-heading"><h2 id="admin-recent-title">Aktivitas terbaru</h2><span>Dalam periode terpilih</span></div>
    {!data?.audit_is_global && <p className="admin-dashboard__footnote">Audit Admin tidak ditampilkan saat memfilter lokasi karena log audit tidak memiliki atribut lokasi.</p>}
    <div className="admin-dashboard__recent-grid">
      {sections.filter((section) => section.title !== "Aktivitas admin" || data?.audit_is_global).map((section) => <div key={section.title}>
        <h3>{section.title}</h3>
        {section.records.length === 0 ? <p className="admin-dashboard__empty">Belum ada aktivitas.</p> : <ul>
          {section.records.map((item) => <li key={item.id}>
            <div><Link to={section.link(item)}>{section.label(item)}</Link><small>{section.detail(item)}</small></div>
            <time dateTime={item.created_at}>{formatDateTime(item.created_at)}</time>
          </li>)}
        </ul>}
      </div>)}
    </div>
  </section>;
}
