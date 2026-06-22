import {
  AlertCircle,
  Building2,
  LayoutDashboard,
  Package,
  Truck,
  Undo2,
  Users,
} from "lucide-react";
import {
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Filler,
  LinearScale,
  LineElement,
  PointElement,
  Tooltip,
} from "chart.js";
import { Bar, Line } from "react-chartjs-2";

import KpiCard from "../components/KpiCard";
import StatusStamp from "../components/StatusStamp";
import "@/styles/airmail.css";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Filler,
  Tooltip,
);

const NAV_ITEMS = [
  { label: "Dashboard", icon: LayoutDashboard, active: true },
  { label: "Kiriman", icon: Package },
  { label: "Box", icon: Package },
  { label: "Driver", icon: Truck },
  { label: "Komplain", icon: AlertCircle },
  { label: "Retur", icon: Undo2 },
  { label: "Lokasi", icon: Building2 },
  { label: "Pengguna", icon: Users },
];

const DUMMY_RECENT_SHIPMENTS = [
  {
    code: "SPID-240612-01",
    from: "Jakarta",
    to: "Bandung",
    status: "Dalam Perjalanan",
    variant: "transit",
    date: "22 Jun 2026",
  },
  {
    code: "SPID-240612-02",
    from: "Surabaya",
    to: "Jakarta",
    status: "Terkirim",
    variant: "done",
    date: "22 Jun 2026",
  },
  {
    code: "SPID-240611-09",
    from: "Bandung",
    to: "Bekasi",
    status: "Menunggu",
    variant: "pending",
    date: "21 Jun 2026",
  },
  {
    code: "SPID-240611-08",
    from: "Jakarta",
    to: "Surabaya",
    status: "Komplain",
    variant: "urgent",
    date: "21 Jun 2026",
  },
];

const DUMMY_ISSUES = [
  { code: "KMP-0091", text: "Barang rusak — Cabang Bandung" },
  { code: "RTR-0042", text: "Retur dokumen — Kantor Pusat" },
  { code: "KMP-0088", text: "Salah alamat tujuan — Cabang Surabaya" },
];

const trendChartData = {
  labels: ["16 Jun", "17 Jun", "18 Jun", "19 Jun", "20 Jun", "21 Jun", "22 Jun"],
  datasets: [
    {
      label: "Kiriman",
      data: [42, 51, 47, 63, 58, 39, 61],
      borderColor: "#1E5FBF",
      backgroundColor: "rgba(30, 95, 191, 0.12)",
      fill: true,
      tension: 0.35,
      pointRadius: 3,
      pointBackgroundColor: "#0B2F66",
    },
  ],
};

const locationChartData = {
  labels: ["Jakarta", "Bandung", "Surabaya", "Bekasi", "Semarang"],
  datasets: [
    {
      label: "Volume Kiriman",
      data: [128, 94, 76, 61, 48],
      backgroundColor: "#1E5FBF",
      borderRadius: 3,
      barThickness: 18,
    },
  ],
};

const chartOptions = (indexAxis = "x") => ({
  indexAxis,
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { display: false },
    tooltip: {
      backgroundColor: "#0B2F66",
      titleFont: { family: "DM Sans" },
      bodyFont: { family: "DM Sans" },
    },
  },
  scales: {
    x: {
      grid: { display: false },
      ticks: { font: { family: "DM Sans", size: 11 }, color: "#0B2F66" },
    },
    y: {
      grid: { color: "#EAF1FB" },
      ticks: { font: { family: "DM Sans", size: 11 }, color: "#0B2F66" },
    },
  },
});

export default function AdminDashboardPage() {
  return (
    <div className="d-flex min-vh-100 bg-white">
      {/* Sidebar */}
      <aside
        className="d-none d-md-flex flex-column flex-shrink-0"
        style={{ width: "220px", backgroundColor: "var(--airmail-ink)" }}
      >
        <div className="px-3 py-4">
          <span className="header-font fw-bold text-white" style={{ fontSize: "1.1rem" }}>
            Dagsap Admin
          </span>
        </div>
        <nav className="flex-grow-1 px-2">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.label}
                className="d-flex align-items-center gap-2 px-3 py-2 mb-1 body-font"
                style={{
                  color: item.active ? "#ffffff" : "rgba(255,255,255,0.65)",
                  borderLeft: item.active
                    ? "3px solid var(--airmail-mid)"
                    : "3px solid transparent",
                  fontSize: "0.88rem",
                  fontWeight: item.active ? 600 : 400,
                }}
              >
                <Icon size={16} />
                {item.label}
              </div>
            );
          })}
        </nav>
      </aside>

      {/* Main content */}
      <main className="flex-grow-1" style={{ minWidth: 0 }}>
        <div className="airmail-stripe" style={{ height: "5px" }} />

        <div className="p-3 p-md-4">
          <div className="d-flex align-items-center justify-content-between mb-4">
            <h1
              className="header-font fw-bold mb-0"
              style={{ color: "var(--airmail-ink)", fontSize: "1.4rem" }}
            >
              Dashboard
            </h1>
            <div className="d-flex align-items-center gap-2">
              <div
                className="rounded-circle d-flex align-items-center justify-content-center"
                style={{ width: "36px", height: "36px", backgroundColor: "var(--airmail-pale)" }}
              >
                <Users size={16} color="var(--airmail-ink)" />
              </div>
              <span
                className="body-font fw-medium"
                style={{ color: "var(--airmail-ink)", fontSize: "0.88rem" }}
              >
                Super Admin
              </span>
            </div>
          </div>

          {/* KPI row */}
          <div className="row g-3 mb-4">
            <div className="col-12 col-sm-6 col-lg-3">
              <KpiCard
                value="61"
                label="Kiriman Hari Ini"
                trend={{ direction: "up", percentage: 12 }}
              />
            </div>
            <div className="col-12 col-sm-6 col-lg-3">
              <KpiCard
                value="143"
                label="Dalam Proses"
                trend={{ direction: "up", percentage: 4 }}
              />
            </div>
            <div className="col-12 col-sm-6 col-lg-3">
              <KpiCard
                value="58"
                label="Selesai Hari Ini"
                trend={{ direction: "down", percentage: 3 }}
              />
            </div>
            <div className="col-12 col-sm-6 col-lg-3">
              <KpiCard
                value="7"
                label="Komplain Terbuka"
                trend={{ direction: "down", percentage: 9 }}
              />
            </div>
          </div>

          {/* Charts */}
          <div className="row g-3 mb-4">
            <div className="col-12 col-lg-7">
              <div className="kpi-card" style={{ padding: "1.25rem" }}>
                <h2
                  className="header-font fw-bold mb-3"
                  style={{ color: "var(--airmail-ink)", fontSize: "0.98rem" }}
                >
                  Tren Kiriman 7 Hari Terakhir
                </h2>
                <div style={{ height: "240px" }}>
                  <Line data={trendChartData} options={chartOptions()} />
                </div>
              </div>
            </div>
            <div className="col-12 col-lg-5">
              <div className="kpi-card" style={{ padding: "1.25rem" }}>
                <h2
                  className="header-font fw-bold mb-3"
                  style={{ color: "var(--airmail-ink)", fontSize: "0.98rem" }}
                >
                  Volume per Lokasi
                </h2>
                <div style={{ height: "240px" }}>
                  <Bar data={locationChartData} options={chartOptions("y")} />
                </div>
              </div>
            </div>
          </div>

          {/* Table + issues */}
          <div className="row g-3">
            <div className="col-12 col-lg-8">
              <div className="kpi-card" style={{ padding: "1.25rem" }}>
                <h2
                  className="header-font fw-bold mb-3"
                  style={{ color: "var(--airmail-ink)", fontSize: "0.98rem" }}
                >
                  Kiriman Terbaru
                </h2>
                <div className="table-responsive">
                  <table
                    className="w-100"
                    style={{ fontFamily: "DM Sans, sans-serif", fontSize: "0.85rem" }}
                  >
                    <thead>
                      <tr style={{ borderBottom: "1px solid var(--airmail-pale)" }}>
                        <th
                          className="text-start pb-2"
                          style={{ color: "var(--airmail-ink)", opacity: 0.6, fontWeight: 600 }}
                        >
                          Tracking
                        </th>
                        <th
                          className="text-start pb-2"
                          style={{ color: "var(--airmail-ink)", opacity: 0.6, fontWeight: 600 }}
                        >
                          Asal
                        </th>
                        <th
                          className="text-start pb-2"
                          style={{ color: "var(--airmail-ink)", opacity: 0.6, fontWeight: 600 }}
                        >
                          Tujuan
                        </th>
                        <th
                          className="text-start pb-2"
                          style={{ color: "var(--airmail-ink)", opacity: 0.6, fontWeight: 600 }}
                        >
                          Status
                        </th>
                        <th
                          className="text-start pb-2"
                          style={{ color: "var(--airmail-ink)", opacity: 0.6, fontWeight: 600 }}
                        >
                          Tanggal
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {DUMMY_RECENT_SHIPMENTS.map((row) => (
                        <tr
                          key={row.code}
                          style={{ borderBottom: "1px solid var(--airmail-pale)" }}
                        >
                          <td className="py-2 tracking-code">{row.code}</td>
                          <td className="py-2" style={{ color: "var(--airmail-ink)" }}>
                            {row.from}
                          </td>
                          <td className="py-2" style={{ color: "var(--airmail-ink)" }}>
                            {row.to}
                          </td>
                          <td className="py-2">
                            <StatusStamp label={row.status} variant={row.variant} />
                          </td>
                          <td
                            className="py-2"
                            style={{ color: "var(--airmail-ink)", opacity: 0.7 }}
                          >
                            {row.date}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            <div className="col-12 col-lg-4">
              <div className="kpi-card" style={{ padding: "1.25rem" }}>
                <h2
                  className="header-font fw-bold mb-3"
                  style={{ color: "var(--airmail-ink)", fontSize: "0.98rem" }}
                >
                  Perlu Tindakan
                </h2>
                {DUMMY_ISSUES.map((issue) => (
                  <div key={issue.code} className="tracking-row">
                    <div className="tracking-code" style={{ fontSize: "0.8rem" }}>
                      {issue.code}
                    </div>
                    <div
                      className="body-font"
                      style={{ fontSize: "0.78rem", color: "var(--airmail-ink)", opacity: 0.65 }}
                    >
                      {issue.text}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
