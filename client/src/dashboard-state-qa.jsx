import "@/features/dashboard/pages/UserDashboardPage.css";

import { CircleAlert } from "lucide-react";
import { createRoot } from "react-dom/client";

import DashboardLoadingSkeleton from "@/features/dashboard/components/DashboardLoadingSkeleton";

import "./index.css";

const showError = new URLSearchParams(window.location.search).get("state") === "error";

createRoot(document.getElementById("root")).render(
  <main className="user-dashboard" style={{ width: "100%", maxWidth: "1200px", margin: "0 auto", padding: "24px" }}>
    <h1 style={{ marginBottom: "24px", fontSize: "28px" }}>Dashboard</h1>

    {showError ? (
      <div
        className="user-dashboard__data-state user-dashboard__data-state--error user-dashboard__dashboard-error"
        role="alert"
      >
        <span className="user-dashboard__data-state-icon" aria-hidden="true">
          <CircleAlert size={22} />
        </span>
        <div className="user-dashboard__data-state-copy">
          <strong>Dashboard tidak dapat dimuat</strong>
          <span>Dashboard gagal dimuat.</span>
          <small>Data statistik, kiriman, dan tracking belum tersedia. Periksa koneksi Anda.</small>
        </div>
        <button type="button" onClick={() => window.location.reload()}>
          Coba lagi
        </button>
      </div>
    ) : (
      <DashboardLoadingSkeleton />
    )}
  </main>,
);
