import { CircleUserRound, LogOut } from "lucide-react";
import AppLogo from "@/assets/app-logo.svg";
import driverNavigation from "@/lib/constants/driverNavigation";
import SidebarItem from "../../shared/sidebar/SidebarItem";

export default function DriverDesktopSidebar() {
  return (
    <aside
      className="d-none d-lg-flex flex-column justify-content-between background-light border-end shadow-sm vh-100 p-3 flex-shrink-0 scrollbar-thin-x position-sticky top-0 align-self-start"
      style={{ width: 262 }}
    >
      <div className="d-flex flex-column gap-4">
        <div
          className="d-flex align-items-center gap-2 rounded-4 border py-1 px-2 shadow-sm bg-white"
          style={{ minHeight: 50 }}
        >
          <img
            src={AppLogo}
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

        <nav className="d-flex flex-column gap-2">
          {driverNavigation.map((item) => (
            <SidebarItem key={item.path} item={item} />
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

          <div className="flex-grow-1 lh-sm">
            <div className="fw-semibold text-dark">Bayu Fadayan</div>
            <div className="text-secondary" style={{ fontSize: 12 }}>
              Driver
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
