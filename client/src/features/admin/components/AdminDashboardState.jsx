export default function AdminDashboardState({ title, isLoading, error, onRetry, children }) {
  if (isLoading) {
    return <div className="admin-dashboard__section-state" role="status">Memuat {title.toLowerCase()}...</div>;
  }
  if (error) {
    return <div className="admin-dashboard__section-state" role="alert">
      <p className="mb-2">{error.response?.data?.message ?? `${title} belum dapat dimuat. Periksa koneksi lalu coba lagi.`}</p>
      <button type="button" className="btn btn-outline-primary btn-sm" onClick={onRetry}>Muat ulang bagian ini</button>
    </div>;
  }
  return children;
}
