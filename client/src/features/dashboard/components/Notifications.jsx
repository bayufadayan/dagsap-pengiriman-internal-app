import { Bell, ChevronRight } from "lucide-react";

export default function Notifications({ notificationData = [] }) {
  return (
    <div>
      <div className="d-flex align-items-center gap-2 mb-2">
        <Bell size={16} color="var(--airmail-ink)" />
        <h2
          className="header-font fw-bold mb-0"
          style={{ color: "var(--airmail-ink)", fontSize: "1.05rem" }}
        >
          Notifikasi
        </h2>
      </div>

      <div>
        {notificationData.map((notif, i) => (
          <div
            key={i}
            className="d-flex align-items-start gap-2 py-2"
            style={{
              borderBottom:
                i < notificationData.length - 1 ? "1px solid var(--airmail-pale)" : "none",
            }}
          >
            {notif.unread && (
              <span
                className="rounded-circle flex-shrink-0 mt-1"
                style={{ width: "6px", height: "6px", backgroundColor: "var(--airmail-mid)" }}
              />
            )}
            {!notif.unread && <span style={{ width: "6px" }} />}
            <p
              className="body-font mb-0"
              style={{
                fontSize: "0.85rem",
                color: "var(--airmail-ink)",
                opacity: notif.unread ? 1 : 0.6,
                fontWeight: notif.unread ? 500 : 400,
              }}
            >
              {notif.text}
            </p>
            <ChevronRight
              size={14}
              className="ms-auto flex-shrink-0 mt-1"
              color="var(--airmail-ink)"
              style={{ opacity: 0.4 }}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
