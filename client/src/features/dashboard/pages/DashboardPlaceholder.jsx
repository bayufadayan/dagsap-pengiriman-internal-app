import "./DashboardPlaceholder.css";

import { useLocation } from "react-router-dom";

import { useAuth } from "@/features/auth/context/AuthContext";
import { getFinalNavigation } from "@/utils/navigation/getFinalNavigation";
import { getActiveNavigationItem } from "@/utils/navigation/navigationHelpers";

export default function DashboardPlaceholderPage() {
  const { user } = useAuth();
  const location = useLocation();
  const activeItem = getActiveNavigationItem(getFinalNavigation(user), location);

  return (
    <div className="dashboard-placeholder">
      <header className="dashboard-placeholder__header">
        <h1>{activeItem?.label ?? "Pratinjau"}</h1>
        <p>Pratinjau halaman di Sistem Pengiriman Internal Dagsap.</p>
      </header>
      <section className="dashboard-placeholder__notice" aria-labelledby="feature-notice-title">
        <h2 id="feature-notice-title">Fitur ini sedang disiapkan.</h2>
        <p>
          Menu sudah dapat dibuka. Konten dan proses untuk fitur ini belum tersedia pada tahap UI
          ini.
        </p>
      </section>
    </div>
  );
}
