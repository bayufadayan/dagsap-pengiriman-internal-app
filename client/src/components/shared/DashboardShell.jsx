import { useLocation, useNavigate } from "react-router-dom";

import BottomNav from "./BottomNav";
import LogoutButton from "./LogoutButton";
import "@/styles/airmail.css";

/**
 * DashboardShell — wrapper navigasi bersama untuk dashboard User, PIC,
 * dan Driver (role mobile-first dengan sidebar ringan di desktop).
 *
 * Mobile (di bawah md): merender children, lalu menambahkan BottomNav
 * tetap (fixed) di bawah — termasuk overflow "Lainnya" otomatis jika
 * navItems lebih dari 4, dan Logout selalu ada di dalam menu tersebut.
 *
 * Desktop (md ke atas): menambahkan sidebar ringan di kiri (berbeda
 * dari sidebar Admin yang solid gelap — di sini lebih bersahabat,
 * untuk pekerjaan operasional harian), dengan Logout di bagian bawah
 * sidebar. Konten utama dibatasi lebarnya agar tidak melebar tanpa
 * batas di layar besar.
 *
 * Active state nav item ditentukan otomatis dari current path,
 * sehingga tidak perlu di-set manual per page (`active: true`
 * dihapus dari data nav constants — lihat lib/constants/nav*.js).
 *
 * Props:
 * - navItems: array of { label, path, icon: LucideIcon }
 * - greeting: node kecil di atas sidebar (nama user, lokasi, dst)
 * - children: konten dashboard (sama dipakai di mobile & desktop)
 */
export default function DashboardShell({ navItems = [], greeting, children }) {
  const location = useLocation();
  const navigate = useNavigate();

  function isActive(path) {
    return location.pathname.startsWith(path);
  }

  return (
    <div className="dashboard-shell">
      {navItems.length > 0 && (
        <aside className="dashboard-shell__sidebar d-flex flex-column justify-content-between">
          <div>
            {greeting && <div className="mb-4">{greeting}</div>}
            <nav>
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.path);
                return (
                  <button
                    key={item.path}
                    type="button"
                    onClick={() => navigate(item.path)}
                    className="border-0 bg-transparent p-0 w-100 text-start"
                  >
                    <div
                      className={`dashboard-shell__nav-item ${
                        active ? "dashboard-shell__nav-item--active" : ""
                      }`}
                    >
                      {Icon && <Icon size={16} />}
                      {item.label}
                    </div>
                  </button>
                );
              })}
            </nav>
          </div>

          <div style={{ borderTop: "1px solid var(--airmail-pale)" }} className="pt-2">
            <LogoutButton variant="sidebar" />
          </div>
        </aside>
      )}

      <div className="dashboard-shell__main">
        <div className="dashboard-shell__content">{children}</div>
      </div>

      <BottomNav navItems={navItems} />
    </div>
  );
}
