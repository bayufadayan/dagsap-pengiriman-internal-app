import "./AdminDashboardPage.css";

import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import PageHeader from "@/components/shared/page-header/PageHeader";
import formatDateTime from "@/utils/formatDateTime";

import {
  getAdminDashboardAlerts,
  getAdminDashboardOverview,
  getAdminDashboardRankings,
  getAdminDashboardRecent,
  getAdminDashboardTrends,
} from "../api/adminDashboardApi";
import { getAdminLocations } from "../api/adminMasterApi";
import AdminDashboardAlerts from "../components/AdminDashboardAlerts";
import AdminDashboardCharts from "../components/AdminDashboardCharts";
import AdminDashboardOverview from "../components/AdminDashboardOverview";
import AdminDashboardRankings from "../components/AdminDashboardRankings";
import AdminDashboardRecent from "../components/AdminDashboardRecent";
import AdminDashboardState from "../components/AdminDashboardState";
import useAdminDashboardSection from "../hooks/useAdminDashboardSection";

export default function AdminDashboardPage() {
  const today = new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
  const initialFrom = new Date(`${today}T00:00:00.000Z`);
  initialFrom.setUTCDate(initialFrom.getUTCDate() - 6);
  const [from, setFrom] = useState(initialFrom.toISOString().slice(0, 10));
  const [to, setTo] = useState(today);
  const [locationId, setLocationId] = useState("");
  const [applied, setApplied] = useState({
    from: initialFrom.toISOString().slice(0, 10),
    to: today,
  });
  const [filterError, setFilterError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);
  const [locationRetryKey, setLocationRetryKey] = useState(0);
  const [locations, setLocations] = useState(null);
  const [locationError, setLocationError] = useState(null);

  useEffect(() => {
    const controller = new AbortController();

    getAdminLocations({ limit: 100 }, { signal: controller.signal })
      .then((data) => {
        if (controller.signal.aborted) return;

        setLocations(data);
        setLocationError(null);
      })
      .catch((error) => {
        if (controller.signal.aborted) return;

        setLocationError(error);
      });

    return () => controller.abort();
  }, [locationRetryKey]);

  const overview = useAdminDashboardSection(getAdminDashboardOverview, applied, refreshKey);
  const trends = useAdminDashboardSection(getAdminDashboardTrends, applied, refreshKey);
  const rankings = useAdminDashboardSection(getAdminDashboardRankings, applied, refreshKey);
  const alerts = useAdminDashboardSection(getAdminDashboardAlerts, applied, refreshKey);
  const recent = useAdminDashboardSection(getAdminDashboardRecent, applied, refreshKey);

  const sections = [overview, trends, rankings, alerts, recent];
  const isRefreshing = sections.some((section) => section.isPending);
  const lastUpdated = sections
    .map((section) => section.data?.generated_at)
    .filter(Boolean)
    .sort()
    .at(-1);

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

  function refreshDashboard() {
    setRefreshKey((value) => value + 1);
  }

  return (
    <main className="admin-dashboard">
      <PageHeader
        title="Monitoring Operasional"
        description="Ringkasan kegiatan pengiriman internal di seluruh lokasi SPID."
        breadcrumbs={[{ label: "Super Admin" }, { label: "Dashboard" }]}
      />
      <section className="admin-dashboard__toolbar" aria-label="Filter dashboard">
        <form onSubmit={applyFilters} className="admin-dashboard__filters">
          <label>
            Mulai tanggal
            <input
              type="date"
              className="form-control"
              value={from}
              onChange={(event) => setFrom(event.target.value)}
            />
          </label>
          <label>
            Sampai tanggal
            <input
              type="date"
              className="form-control"
              value={to}
              min={from || undefined}
              onChange={(event) => setTo(event.target.value)}
            />
          </label>
          <label>
            Lokasi asal
            <select
              className="form-select"
              value={locationId}
              onChange={(event) => setLocationId(event.target.value)}
            >
              <option value="">Seluruh lokasi</option>
              {(locations?.rows ?? []).map((location) => (
                <option key={location.id} value={location.id}>
                  {location.name}
                </option>
              ))}
            </select>
          </label>
          <button className="btn btn-primary" type="submit">
            Terapkan
          </button>
        </form>
        <div className="admin-dashboard__actions">
          <div className="admin-dashboard__range-buttons" aria-label="Pilih periode cepat">
            <button
              className="btn btn-outline-secondary btn-sm"
              type="button"
              onClick={() => selectRange(1)}
            >
              Hari ini
            </button>
            <button
              className="btn btn-outline-secondary btn-sm"
              type="button"
              onClick={() => selectRange(7)}
            >
              7 hari
            </button>
            <button
              className="btn btn-outline-secondary btn-sm"
              type="button"
              onClick={() => selectRange(30)}
            >
              30 hari
            </button>
          </div>
          <button
            className="btn btn-outline-primary btn-sm"
            type="button"
            disabled={isRefreshing}
            onClick={refreshDashboard}
          >
            {isRefreshing ? "Memuat ulang..." : "Muat ulang"}
          </button>
        </div>
        {locationError && (
          <p className="alert alert-warning mb-0" role="status">
            Daftar lokasi belum dapat dimuat. Kamu tetap bisa memantau seluruh lokasi.{" "}
            <button
              className="btn btn-link btn-sm p-0"
              type="button"
              onClick={() => setLocationRetryKey((value) => value + 1)}
            >
              Coba lagi
            </button>
          </p>
        )}
        {(locations?.pagination?.totalData ?? 0) > 100 && (
          <p className="admin-dashboard__footnote">
            Filter menampilkan 100 lokasi pertama. Gunakan halaman Locations untuk lokasi lainnya.
          </p>
        )}
        {filterError && (
          <p className="alert alert-danger mb-0" role="alert">
            {filterError}
          </p>
        )}
        <div className="admin-dashboard__metadata">
          <span>
            Periode diterapkan:{" "}
            <strong>
              {applied.from} – {applied.to}
            </strong>
          </span>
          <span>
            Lokasi:{" "}
            <strong>
              {locations?.rows?.find((location) => location.id === applied.location_id)?.name ??
                (applied.location_id ? "Lokasi terpilih" : "Seluruh lokasi")}
            </strong>
          </span>
          {lastUpdated && (
            <span>
              Data diambil: <time dateTime={lastUpdated}>{formatDateTime(lastUpdated)}</time>
            </span>
          )}
        </div>
      </section>

      <AdminDashboardState
        title="Statistik"
        isLoading={overview.isPending}
        error={overview.error}
        onRetry={() => overview.refetch()}
      >
        <AdminDashboardOverview data={overview.data} />
      </AdminDashboardState>

      <AdminDashboardState
        title="Grafik pengiriman"
        isLoading={trends.isPending}
        error={trends.error}
        onRetry={() => trends.refetch()}
      >
        <AdminDashboardCharts data={trends.data} />
      </AdminDashboardState>

      <AdminDashboardState
        title="Ranking"
        isLoading={rankings.isPending}
        error={rankings.error}
        onRetry={() => rankings.refetch()}
      >
        <AdminDashboardRankings data={rankings.data} />
      </AdminDashboardState>

      <AdminDashboardState
        title="Indikator perhatian"
        isLoading={alerts.isPending}
        error={alerts.error}
        onRetry={() => alerts.refetch()}
      >
        <AdminDashboardAlerts data={alerts.data} />
      </AdminDashboardState>

      <AdminDashboardState
        title="Aktivitas terbaru"
        isLoading={recent.isPending}
        error={recent.error}
        onRetry={() => recent.refetch()}
      >
        <AdminDashboardRecent data={recent.data} />
      </AdminDashboardState>
      <footer className="admin-dashboard__footer">
        <span>
          Ringkasan ini hanya untuk monitoring. Penanganan dilakukan melalui halaman detail
          masing-masing.
        </span>
        <Link to="/admin/activity">Lihat audit administratif</Link>
      </footer>
    </main>
  );
}
