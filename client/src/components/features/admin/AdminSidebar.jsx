import AppIcon from "@/assets/app-icon.svg";
import { CircleUserRound, LogOut } from "lucide-react";
import sidebarNavigation from "@/lib/constants/sidebarNavigation";
import SidebarGroup from "../../shared/sidebar/SidebarGroup";

export default function AdminSidebar() {
  return (
    <aside
      className="d-flex flex-column justify-content-between background-light border-end shadow-sm vh-100 p-3 flex-shrink-0 scrollbar-thin-x"
      style={{ width: 262 }}
    >
      <div className="d-flex flex-column gap-4">
        {/* Logo Aplikasi */}
        <div
          className="d-flex align-items-center gap-2 rounded-4 border py-1 px-2 shadow-sm bg-white"
          style={{ minHeight: 50 }}
        >
          <img
            src={AppIcon}
            alt="Sistem Pengiriman Internal Dagsap"
            style={{ width: 52, height: 52, objectFit: "contain" }}
          />
          <div className="d-flex flex-column lh-sm">
            <span
              className="fw-bold fst-italic primary-font-color text-uppercase"
              style={{ fontSize: 14 }}
            >
              Sistem Pengiriman Internal Dagsap
            </span>
          </div>
        </div>

        {/* Navigasi Sidebar */}
        <nav className="d-flex flex-column gap-3">
          {sidebarNavigation.map((group) => (
            <SidebarGroup key={group.title} group={group} />
          ))}
        </nav>
      </div>

      <div className="rounded-4 border bg-white p-3 shadow-sm">
        <div className="d-flex align-items-center gap-3">
          <div
            className="d-flex align-items-center justify-content-center rounded-circle border"
            style={{ width: 52, height: 52 }}
          >
            <CircleUserRound size={30} strokeWidth={1.75} />
          </div>

          <div className="grow lh-sm">
            <div className="fw-semibold text-dark">Bayu Fadayan</div>
            <div className="text-secondary" style={{ fontSize: 12 }}>
              Administrator
            </div>
          </div>
        </div>

        <button
          type="button"
          className="btn btn-outline-secondary w-100 d-flex align-items-center justify-content-center gap-2 mt-3 rounded-3"
        >
          <LogOut size={16} />
          <span>Keluar</span>
        </button>
      </div>
    </aside>
  );
}
