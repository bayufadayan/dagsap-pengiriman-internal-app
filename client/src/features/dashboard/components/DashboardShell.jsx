import "@/styles/airmail.css";

/**
 * DashboardShell — wrapper bersama untuk dashboard User, PIC, dan Driver.
 *
 * Mobile (di bawah md): hanya merender children apa adanya, full-width,
 * persis seperti layout asli (tidak berubah).
 *
 * Desktop (md ke atas): menambahkan sidebar ringan di kiri (bukan sidebar
 * gelap solid seperti Admin — di sini lebih bersahabat, untuk pekerjaan
 * operasional harian) dan membatasi lebar konten utama agar tidak melebar
 * tanpa batas di layar besar.
 *
 * Props:
 * - navItems: array of { label, icon: LucideIcon, active?: boolean }
 * - greeting: node kecil di atas sidebar (nama user, lokasi, dst)
 * - children: konten dashboard (sama dipakai di mobile & desktop)
 */
export default function DashboardShell({ navItems = [], greeting, children }) {
  return (
    <div className="dashboard-shell">
      {navItems.length > 0 && (
        <aside className="dashboard-shell__sidebar">
          {greeting && <div className="mb-4">{greeting}</div>}
          <nav>
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.label}
                  className={`dashboard-shell__nav-item ${
                    item.active ? "dashboard-shell__nav-item--active" : ""
                  }`}
                >
                  {Icon && <Icon size={16} />}
                  {item.label}
                </div>
              );
            })}
          </nav>
        </aside>
      )}

      <div className="dashboard-shell__main">
        <div className="dashboard-shell__content">{children}</div>
      </div>
    </div>
  );
}
