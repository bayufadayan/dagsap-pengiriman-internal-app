import { CalendarDays, PackageSearch, Search } from "lucide-react";

export default function DriverDashboardToolbar({
  query,
  dateFilter,
  onQueryChange,
  onDateFilterChange,
}) {
  return (
    <section className="driver-dashboard__toolbar" aria-label="Filter dan aksi box">
      <label className="driver-dashboard__search">
        <span className="visually-hidden">Cari kode atau nama box</span>
        <Search size={18} aria-hidden="true" />
        <input
          type="search"
          value={query}
          placeholder="Cari kode atau nama box..."
          onChange={(event) => onQueryChange(event.target.value)}
        />
      </label>

      <label className="driver-dashboard__date-filter">
        <CalendarDays size={18} aria-hidden="true" />
        <span className="visually-hidden">Filter tanggal</span>
        <select
          value={dateFilter}
          aria-label="Filter tanggal box"
          onChange={(event) => onDateFilterChange(event.target.value)}
        >
          <option value="all">Semua tanggal</option>
          <option value="today">Hari ini</option>
          <option value="previous">Sebelum hari ini</option>
        </select>
      </label>

      <button
        type="button"
        className="driver-dashboard__manual-pickup"
        disabled
        title="Aksi tersedia setelah integrasi endpoint berikutnya"
      >
        <PackageSearch size={18} aria-hidden="true" />
        Pickup Manual
      </button>
    </section>
  );
}
