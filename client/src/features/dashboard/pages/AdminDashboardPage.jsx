import { useLocation, useNavigate } from "react-router-dom";
import { Users } from "lucide-react";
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

import LogoutButton from "@/components/shared/LogoutButton";
import { NAV_ITEMS_ADMIN } from "@/lib/constants/navAdmin";
import KpiCard from "../components/KpiCard";
import StatusStamp from "../components/StatusStamp";
import "@/styles/airmail.module.css";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Filler,
  Tooltip,
);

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
  const location = useLocation();
  const navigate = useNavigate();

  function isActive(path) {
    return location.pathname.startsWith(path);
  }

  return (
    <div className="d-flex min-vh-100 bg-white">
      {/* Sidebar */}
      <aside
        className="d-none d-md-flex flex-column flex-shrink-0 justify-content-between"
        style={{ width: "220px", backgroundColor: "var(--airmail-ink)" }}
      >
        <div>
          <div className="px-3 py-4">
            <span className="header-font fw-bold text-white" style={{ fontSize: "1.1rem" }}>
              Dagsap Admin
            </span>
          </div>
          <nav className="px-2">
            {NAV_ITEMS_ADMIN.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.path);
              return (
                <button
                  key={item.path}
                  type="button"
                  onClick={() => navigate(item.path)}
                  className="admin-sidebar__nav-item"
                  style={{
                    color: active ? "#ffffff" : "rgba(255,255,255,0.65)",
                    borderLeft: active ? "3px solid var(--airmail-mid)" : "3px solid transparent",
                    fontWeight: active ? 600 : 400,
                  }}
                >
                  <Icon size={16} />
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="px-2 pb-3" style={{ borderTop: "1px solid rgba(255,255,255,0.15)" }}>
          <div className="pt-2">
            <LogoutButton variant="sidebar" labelColor="rgba(255,255,255,0.85)" />
          </div>
        </div>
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
