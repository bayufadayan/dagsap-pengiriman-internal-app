import { Bell, Menu } from "lucide-react";

export default function AdminTopbar({ title = "Dashboard", onOpenSidebar }) {
  return (
    <div className="d-flex align-items-center justify-content-between bg-white border-bottom shadow-sm px-4 py-3 text-capitalize">
      <div className="d-flex align-items-center gap-3">
        <button
          type="button"
          className="btn btn-link p-0 text-dark text-decoration-none d-inline-flex d-lg-none align-items-center justify-content-center"
          aria-label="Buka menu"
          onClick={onOpenSidebar}
        >
          <Menu size={24} strokeWidth={2.25} />
        </button>

        <h1 className="h5 mb-0 fw-semibold text-dark">{title}</h1>
      </div>

      <button
        type="button"
        className="btn btn-light position-relative rounded-circle d-inline-flex align-items-center justify-content-center"
        style={{ width: 40, height: 40 }}
        aria-label="Notifikasi"
      >
        <Bell size={20} strokeWidth={2} />
        <span
          className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-warning text-dark"
          style={{ fontSize: 10 }}
        >
          4
        </span>
      </button>
    </div>
  );
}
