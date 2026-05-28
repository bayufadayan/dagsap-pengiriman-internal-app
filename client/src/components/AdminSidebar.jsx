import AppIcon from "@/assets/app-icon.svg";
import { CircleUserRound, LogOut } from "lucide-react";
import menuGroups from "@/utils/constants/adminSidebarOption";

export default function AdminSidebar() {
  return (
    <aside
      className="d-flex flex-column justify-content-between background-light border-end shadow-sm vh-100 p-3 flex-shrink-0"
      style={{ width: 260 }}
    >
      <div className="d-flex flex-column gap-4">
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

        <nav className="d-flex flex-column gap-3">
          {menuGroups.map((group) => (
            <div key={group.title} className="d-flex flex-column gap-2">
              <div className="text-secondary fw-medium" style={{ fontSize: 12 }}>
                {group.title}
              </div>

              <div className="d-flex flex-column">
                {group.items.map((item) => {
                  const Icon = item.icon;

                  return (
                    <a
                      key={item.label}
                      href="#"
                      className={`d-flex align-items-center gap-2 rounded-3 text-decoration-none px-3 py-2 fw-medium ${
                        item.active ? "bg-primary-subtle text-primary" : "text-dark"
                      }`}
                      style={{ transition: "background-color 0.2s ease, color 0.2s ease" }}
                    >
                      <Icon size={18} strokeWidth={2} />
                      <span>{item.label}</span>
                    </a>
                  );
                })}
              </div>
            </div>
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
