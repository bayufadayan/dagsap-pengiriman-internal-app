import { Bell } from "lucide-react";

function getGreeting() {
  const hour = new Date().getHours();

  if (hour >= 4 && hour < 11) return "Selamat pagi,";
  if (hour >= 11 && hour < 15) return "Selamat siang,";
  if (hour >= 15 && hour < 18) return "Selamat sore,";

  return "Selamat malam,";
}

export default function Hero({ name, notificationCount = 0 }) {
  return (
    <div className="d-flex align-items-center justify-content-between gap-3 mb-4 py-1 w-100">
      <div className="flex-grow-1">
        <p className="text-secondary small mb-0">{getGreeting()}</p>

        <h1
          className="fw-bold mb-0 truncate-text header-font"
          title={name}
          style={{
            fontSize: "clamp(1.4rem, 3vw, 2.15rem)",
            lineHeight: 1.1,
          }}
        >
          {name}
        </h1>
      </div>

      <button
        type="button"
        className="btn btn-light position-relative rounded-circle d-inline-flex align-items-center justify-content-center flex-shrink-0 border shadow-sm"
        style={{
          width: 44,
          height: 44,
          backgroundColor: "#fff",
        }}
        aria-label="Notifikasi"
      >
        <Bell size={19} strokeWidth={2} className="text-dark" />

        {notificationCount > 0 && (
          <span
            className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-warning text-dark shadow-sm"
            style={{
              fontSize: 9,
              minWidth: 18,
            }}
          >
            {notificationCount > 99 ? "99+" : notificationCount}
          </span>
        )}
      </button>
    </div>
  );
}
