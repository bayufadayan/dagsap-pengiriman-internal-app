import "chart.js/auto";
import { Line, Doughnut } from "react-chartjs-2";

export default function AdminDashboardCharts({ data }) {
  const days = data?.days ?? [];
  const statuses = data?.status_distribution ?? [];
  const categories = data?.category_distribution ?? [];
  const total = statuses.reduce((sum, row) => sum + row.total, 0);
  const colors = ["#245b91", "#2c8f92", "#bb7c33", "#76829e", "#9d6387", "#d25b54", "#7b8a62", "#476f65"];
  const statusNames = {
    pending: "Pending", boxed: "Boxed", ready_for_pickup: "Ready for Pickup",
    on_the_way: "On the Way", at_transit: "At Transit", at_destination: "At Destination",
    delivered: "Delivered", cancelled: "Cancelled",
  };
  const lineData = {
    labels: days.map((item) => item.date.slice(5)),
    datasets: [
      { label: "Dibuat", data: days.map((item) => item.created), borderColor: "#245b91", backgroundColor: "#245b91", tension: 0.25 },
      { label: "Diselesaikan", data: days.map((item) => item.delivered), borderColor: "#2c8f92", backgroundColor: "#2c8f92", tension: 0.25 },
    ],
  };
  const doughnutData = {
    labels: statuses.map((item) => statusNames[item.status] ?? item.status),
    datasets: [{ data: statuses.map((item) => item.total), backgroundColor: statuses.map((_, index) => colors[index % colors.length]), borderWidth: 2, borderColor: "#fff" }],
  };
  const lineOptions = {
    responsive: true, maintainAspectRatio: false,
    interaction: { mode: "index", intersect: false },
    plugins: { legend: { position: "bottom" }, tooltip: { mode: "index", intersect: false } },
    scales: { y: { beginAtZero: true, ticks: { precision: 0 } }, x: { ticks: { maxTicksLimit: 10 } } },
  };
  const doughnutOptions = { responsive: true, maintainAspectRatio: false, cutout: "64%", plugins: { legend: { position: "bottom", labels: { boxWidth: 12 } } } };

  return <div className="admin-dashboard__charts">
    <section className="admin-dashboard__panel" aria-label="Tren pengiriman">
      <div className="admin-dashboard__section-heading"><h2>Tren pengiriman</h2><span>Jumlah per hari</span></div>
      <div className="admin-dashboard__chart-container admin-dashboard__chart-container--line">
        <Line data={lineData} options={lineOptions} aria-label="Grafik jumlah shipment dibuat dan diselesaikan per hari" />
      </div>
      <p className="admin-dashboard__footnote">Dibuat berdasarkan created_at, diselesaikan berdasarkan completed_at.</p>
    </section>
    <section className="admin-dashboard__panel" aria-label="Distribusi pengiriman">
      <div className="admin-dashboard__section-heading"><h2>Komposisi shipment</h2><span>Status pada shipment yang dibuat dalam periode</span></div>
      {total > 0 ? <div className="admin-dashboard__chart-container admin-dashboard__chart-container--donut">
        <Doughnut data={doughnutData} options={doughnutOptions} aria-label="Distribusi status shipment" />
      </div> : <p className="admin-dashboard__empty">Belum ada shipment pada periode ini.</p>}
      <div className="admin-dashboard__category-summary">
        {categories.map((item) => <span key={item.category}>{item.category === "document" ? "Dokumen" : item.category === "goods" ? "Barang" : item.category}: <strong>{Number(item.total).toLocaleString("id-ID")}</strong></span>)}
      </div>
    </section>
  </div>;
}
