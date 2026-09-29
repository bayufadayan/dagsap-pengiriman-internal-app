import "./DashboardHome.css";

import { useAuth } from "@/features/auth/context/AuthContext";

export default function DashboardHome({ roleLabel, description }) {
  const { user } = useAuth();

  return (
    <div className="dashboard-home">
      <header className="dashboard-home__header">
        <p className="dashboard-home__greeting">
          {user.name ? `Selamat datang, ${user.name}.` : "Selamat datang."}
        </p>
        <h1>Dashboard {roleLabel}</h1>
        <p className="dashboard-home__description">{description}</p>
      </header>

      <section className="dashboard-home__notice" aria-labelledby="dashboard-notice-title">
        <h2 id="dashboard-notice-title">Konten dashboard sedang disiapkan.</h2>
        <p>
          Halaman ini merupakan pratinjau tata letak. Data dan ringkasan operasional belum
          ditampilkan.
        </p>
        <p>Anda bisa mencoba menu navigasi untuk berpindah halaman.</p>
      </section>
    </div>
  );
}
