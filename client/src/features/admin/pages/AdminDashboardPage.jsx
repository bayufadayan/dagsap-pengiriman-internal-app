import "./AdminDashboardPage.css";

import { useQueries, useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Link } from "react-router-dom";

import PageHeader from "@/components/shared/page-header/PageHeader";
import formatDateTime from "@/utils/formatDateTime";

import {
  getAdminDashboardOverview,
  getAdminDashboardTrends,
  getAdminDashboardRankings,
  getAdminDashboardAlerts,
  getAdminDashboardRecent,
} from "../api/adminDashboardApi";
import { getAdminLocations } from "../api/adminMasterApi";
import AdminDashboardOverview from "../components/AdminDashboardOverview";
import AdminDashboardCharts from "../components/AdminDashboardCharts";
import AdminDashboardRankings from "../components/AdminDashboardRankings";
import AdminDashboardAlerts from "../components/AdminDashboardAlerts";
import AdminDashboardRecent from "../components/AdminDashboardRecent";
import AdminDashboardState from "../components/AdminDashboardState";

export default function AdminDashboardPage() {
  const today = new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Asia/Jakarta", year: "numeric", month: "2-digit", day: "2-digit",
  }).format(new Date());
  const initialFrom = new Date(`${today}T00:00:00.000Z`);
  initialFrom.setUTCDate(initialFrom.getUTCDate() - 6);
  const [from, setFrom] = useState(initialFrom.toISOString().slice(0, 10));
  const [to, setTo] = useState(today);
  const [locationId, setLocationId] = useState("");
  const [applied, setApplied] = useState({ from: initialFrom.toISOString().slice(0, 10), to: today });
  const [filterError, setFilterError] = useState("");
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [refreshError, setRefreshError] = useState("");

  const locationQuery = useQuery({
    queryKey: ["admin-dashboard-locations"],
    queryFn: () => getAdminLocations({ limit: 100 }),
    staleTime: 300000,
    retry: 1,
  });
  const sections = useQueries({
    queries: [
      { name: "overview", getData: getAdminDashboardOverview },
      { name: "trends", getData: getAdminDashboardTrends },
      { name: "rankings", getData: getAdminDashboardRankings },
      { name: "alerts", getData: getAdminDashboardAlerts },
      { name: "recent", getData: getAdminDashboardRecent },
    ].map((section) => ({
      queryKey: ["admin-dashboard", section.name, applied],
      queryFn: ({ signal }) => section.getData(applied, { signal }),
      staleTime: 60000,
      retry: 1,
      refetchOnWindowFocus: false,
    })),
  });
  const [overview, trends, rankings, alerts, recent] = sections;
  const lastUpdated = sections.map((section) => section.data?.generated_at).filter(Boolean).sort().at(-1);

  function applyFilters(event) {
    event.preventDefault();
    const daySpan = (Date.parse(to) - Date.parse(from)) / 86400000;
    if (!from || !to || !Number.isFinite(daySpan) || daySpan < 0 || daySpan > 89) {
      setFilterError("Pilih tanggal awal dan akhir dengan rentang maksimal 90 hari.");
      return;
    }
    setFilterError("");
    setApplied({ from, to, ...(locationId && { location_id: locationId }) });
  }

  function selectRange(days) {
    const start = new Date(`${today}T00:00:00.000Z`);
    start.setUTCDate(start.getUTCDate() - (days - 1));
    const nextFrom = start.toISOString().slice(0, 10);
    setFrom(nextFrom);
    setTo(today);
    setFilterError("");
    setApplied({ from: nextFrom, to: today, ...(locationId && { location_id: locationId }) });
  }

  async function refreshDashboard() {
    setIsRefreshing(true);
    setRefreshError("");
    try {
      await Promise.all(sections.map((section) => section.refetch()));
    } catch {
      setRefreshError("Sebagian informasi belum dapat dimuat ulang. Periksa bagian yang menampilkan error.");
    } finally {
      setIsRefreshing(false);
    }
  }

  return <main className="admin-dashboard">
    <PageHeader title="Monitoring Operasional" description="Ringkasan kegiatan pengiriman internal di seluruh lokasi SPID." breadcrumbs={[{ label: "Super Admin" }, { label: "Dashboard" }]} />
    <section className="admin-dashboard__toolbar" aria-label="Filter dashboard">
      <form onSubmit={applyFilters} className="admin-dashboard__filters">
        <label>Mulai tanggal<input type="date" className="form-control" value={from} onChange={(event) => setFrom(event.target.value)} /></label>
        <label>Sampai tanggal<input type="date" className="form-control" value={to} min={from || undefined} onChange={(event) => setTo(event.target.value)} /></label>
        <label>Lokasi asal
          <select className="form-select" value={locationId} onChange={(event) => setLocationId(event.target.value)}>
            <option value="">Seluruh lokasi</option>
            {(locationQuery.data?.rows ?? []).map((location) => <option key={location.id} value={location.id}>{location.name}</option>)}
          </select>
        </label>
        <button className="btn btn-primary" type="submit">Terapkan</button>
      </form>
      <div className="admin-dashboard__actions">
        <div className="admin-dashboard__range-buttons" aria-label="Pilih periode cepat">
          <button className="btn btn-outline-secondary btn-sm" type="button" onClick={() => selectRange(1)}>Hari ini</button>
          <button className="btn btn-outline-secondary btn-sm" type="button" onClick={() => selectRange(7)}>7 hari</button>
          <button className="btn btn-outline-secondary btn-sm" type="button" onClick={() => selectRange(30)}>30 hari</button>
        </div>
        <button className="btn btn-outline-primary btn-sm" type="button" disabled={isRefreshing} onClick={refreshDashboard}>{isRefreshing ? "Memuat ulang..." : "Muat ulang"}</button>
      </div>
      {locationQuery.isError && <p className="alert alert-warning mb-0" role="status">Daftar lokasi belum dapat dimuat. Kamu tetap bisa memantau seluruh lokasi. <button className="btn btn-link btn-sm p-0" type="button" onClick={() => locationQuery.refetch()}>Coba lagi</button></p>}
      {(locationQuery.data?.pagination?.totalData ?? 0) > 100 && <p className="admin-dashboard__footnote">Filter menampilkan 100 lokasi pertama. Gunakan halaman Locations untuk lokasi lainnya.</p>}
      {filterError && <p className="alert alert-danger mb-0" role="alert">{filterError}</p>}
      {refreshError && <p className="alert alert-warning mb-0" role="status">{refreshError}</p>}
      <div className="admin-dashboard__metadata">
        <span>Periode diterapkan: <strong>{applied.from} – {applied.to}</strong></span>
        <span>Lokasi: <strong>{locationQuery.data?.rows?.find((location) => location.id === applied.location_id)?.name ?? (applied.location_id ? "Lokasi terpilih" : "Seluruh lokasi")}</strong></span>
        {lastUpdated && <span>Data diambil: <time dateTime={lastUpdated}>{formatDateTime(lastUpdated)}</time></span>}
      </div>
    </section>

    <AdminDashboardState title="Statistik" isLoading={overview.isPending} error={overview.error} onRetry={() => overview.refetch()}>
      <AdminDashboardOverview data={overview.data} />
    </AdminDashboardState>

    <AdminDashboardState title="Grafik pengiriman" isLoading={trends.isPending} error={trends.error} onRetry={() => trends.refetch()}>
      <AdminDashboardCharts data={trends.data} />
    </AdminDashboardState>

    <AdminDashboardState title="Ranking" isLoading={rankings.isPending} error={rankings.error} onRetry={() => rankings.refetch()}>
      <AdminDashboardRankings data={rankings.data} />
    </AdminDashboardState>

    <AdminDashboardState title="Indikator perhatian" isLoading={alerts.isPending} error={alerts.error} onRetry={() => alerts.refetch()}>
      <AdminDashboardAlerts data={alerts.data} />
    </AdminDashboardState>

    <AdminDashboardState title="Aktivitas terbaru" isLoading={recent.isPending} error={recent.error} onRetry={() => recent.refetch()}>
      <AdminDashboardRecent data={recent.data} />
    </AdminDashboardState>
    <footer className="admin-dashboard__footer">
      <span>Ringkasan ini hanya untuk monitoring. Penanganan dilakukan melalui halaman detail masing-masing.</span>
      <Link to="/admin/activity">Lihat audit administratif</Link>
    </footer>
  </main>;
}
