import { Link } from "react-router-dom";

export default function AdminDashboardOverview({ data }) {
  const current = data?.current ?? {};
  const period = data?.period ?? {};
  const periodMetrics = [
    { name: "Shipment dibuat", value: period.shipments_created, href: "/admin/shipments" },
    { name: "Shipment selesai", value: period.shipments_delivered, href: "/admin/shipments" },
    { name: "Shipment dibatalkan", value: period.shipments_cancelled, href: "/admin/shipments" },
    { name: "Box dibuat", value: period.boxes_created, href: "/admin/boxes" },
    { name: "Trip dibuat", value: period.trips_created, href: "/admin/driver-trips" },
    { name: "Permintaan batal pickup", value: period.cancellation_requests, href: "/admin/pickup-cancellations" },
  ];
  const activeMetrics = [
    { name: "Shipment dalam proses", value: current.active_shipments, href: "/admin/shipments" },
    { name: "Box belum selesai", value: current.active_boxes, href: "/admin/boxes" },
    { name: "Trip aktif", value: current.active_trips, href: "/admin/driver-trips" },
    { name: "Pembatalan menunggu", value: current.pending_cancellations, href: "/admin/pickup-cancellations" },
  ];

  return <div className="admin-dashboard__overview">
    <section className="admin-dashboard__primary-stats" aria-labelledby="admin-period-title">
      <div className="admin-dashboard__section-heading"><h2 id="admin-period-title">Aktivitas dalam periode</h2><span>Menurut tanggal kejadian</span></div>
      <div className="admin-dashboard__metric-grid">
        {periodMetrics.map((metric, index) => <Link className={`admin-dashboard__metric ${index === 0 ? "admin-dashboard__metric--lead" : ""}`} to={metric.href} key={metric.name}>
          <span className="admin-dashboard__metric-label">{metric.name}</span>
          <strong>{Number(metric.value ?? 0).toLocaleString("id-ID")}</strong>
          <span className="admin-dashboard__metric-link">Lihat data <span aria-hidden="true">↗</span></span>
        </Link>)}
      </div>
    </section>
    <section className="admin-dashboard__current-stats" aria-labelledby="admin-current-title">
      <div className="admin-dashboard__section-heading"><h2 id="admin-current-title">Kondisi saat ini</h2><span>Tidak dibatasi tanggal</span></div>
      <div className="admin-dashboard__current-list">
        {activeMetrics.map((metric) => <Link to={metric.href} key={metric.name} className="admin-dashboard__current-metric">
          <span>{metric.name}</span><strong>{Number(metric.value ?? 0).toLocaleString("id-ID")}</strong>
        </Link>)}
      </div>
    </section>
  </div>;
}
