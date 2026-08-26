import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { MoreHorizontal, X } from "lucide-react";
import { Offcanvas } from "react-bootstrap";

import LogoutButton from "./LogoutButton";
// import "@/styles/airmail.css";

const MAX_VISIBLE_ITEMS = 4;

/**
 * BottomNav — navigasi bawah untuk mobile (User, PIC, Driver).
 *
 * Item dengan `isMain: true` TIDAK ikut masuk ke bottom nav — item ini
 * dirender terpisah sebagai Floating Action Button (FAB) di kanan atas
 * bottom nav, mobile-only.
 *
 * Jika sisa navItems.length <= MAX_VISIBLE_ITEMS: semua item tampil langsung.
 * Jika lebih: tampilkan (MAX_VISIBLE_ITEMS - 1) item pertama + tombol
 * "Lainnya" di slot terakhir, yang membuka bottom sheet berisi sisa
 * item nav + tombol Logout.
 *
 * Props:
 * - navItems: array of { label, path, icon, isMain? }
 */
export default function BottomNav({ navItems = [], notifications = {}, onMainNavClick }) {
  const [showMore, setShowMore] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const mainItem = navItems.find((item) => item.isMain);
  const listItems = navItems.filter((item) => !item.isMain);

  const needsOverflow = listItems.length > MAX_VISIBLE_ITEMS;
  const visibleItems = needsOverflow ? listItems.slice(0, MAX_VISIBLE_ITEMS - 1) : listItems;
  const overflowItems = needsOverflow ? listItems.slice(MAX_VISIBLE_ITEMS - 1) : [];

  const activePath = navItems
    .filter((item) => location.pathname.startsWith(item.path))
    .sort((firstItem, secondItem) => secondItem.path.length - firstItem.path.length)[0]?.path;

  function isActive(path) {
    return activePath === path;
  }

  function handleNavigate(path) {
    navigate(path);
    setShowMore(false);
  }

  function handleMainItemClick() {
    if (onMainNavClick) {
      onMainNavClick(mainItem);
      return;
    }

    handleNavigate(mainItem.path);
  }

  const MainIcon = mainItem?.icon;

  return (
    <>
      {mainItem && (
        <button
          type="button"
          onClick={handleMainItemClick}
          aria-label={mainItem.label}
          className="d-md-none position-fixed d-flex align-items-center justify-content-center border-0 rounded-circle shadow"
          style={{
            width: 52,
            height: 52,
            right: 16,
            bottom: 76,
            backgroundColor: "var(--airmail-ink)",
            color: "#fff",
            zIndex: 1031,
          }}
        >
          <MainIcon size={22} strokeWidth={2} />
        </button>
      )}

      <nav
        className="d-md-none position-fixed bottom-0 start-0 w-100 bg-white"
        style={{
          borderTop: "1px solid var(--airmail-pale)",
          zIndex: 1030,
        }}
      >
        <div className="d-flex">
          {visibleItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.path);
            const notification = notifications[item.path];
            const notificationCount =
              typeof notification === "number" ? notification : Number(notification?.count || 0);
            const notificationLabel = notification?.label || "kiriman datang aktif";
            const isSoftOrange = notification?.tone === "soft-orange";
            const hasNotification = Boolean(notification);
            return (
              <button
                key={item.path}
                type="button"
                onClick={() => handleNavigate(item.path)}
                className="border-0 bg-transparent flex-fill d-flex flex-column align-items-center justify-content-center gap-1 py-2 px-1"
                style={{ color: active ? "var(--airmail-mid)" : "var(--airmail-ink)", minWidth: 0 }}
              >
                <span className="position-relative d-inline-flex">
                  <Icon size={20} strokeWidth={active ? 2.25 : 1.75} />
                  {notificationCount > 0 ? (
                    <span
                      className="position-absolute d-inline-flex align-items-center justify-content-center rounded-pill fw-bold"
                      title={`${notificationCount} ${notificationLabel}`}
                      aria-label={`${notificationCount} ${notificationLabel}`}
                      style={{
                        minWidth: 16,
                        height: 16,
                        paddingInline: 4,
                        top: -7,
                        right: -10,
                        color: "#fff",
                        backgroundColor: isSoftOrange ? "#e5902f" : "#d92d20",
                        border: isSoftOrange ? "none" : "1.5px solid #fff",
                        fontSize: "0.56rem",
                        lineHeight: 1,
                      }}
                    >
                      {notificationCount > 99 ? "99+" : notificationCount}
                    </span>
                  ) : hasNotification ? (
                    <span
                      className="position-absolute rounded-circle"
                      title={`Ada data baru di ${item.label}`}
                      aria-label={`Ada data baru di ${item.label}`}
                      style={{ width: 7, height: 7, top: -2, right: -4, backgroundColor: "#d92d20" }}
                    />
                  ) : null}
                </span>
                <span
                  className="body-font text-truncate w-100 text-center"
                  style={{
                    fontSize: "0.68rem",
                    opacity: active ? 1 : 0.65,
                    fontWeight: active ? 600 : 400,
                  }}
                >
                  {item.label}
                </span>
              </button>
            );
          })}

          {needsOverflow && (
            <button
              type="button"
              onClick={() => setShowMore(true)}
              className="border-0 bg-transparent flex-fill d-flex flex-column align-items-center justify-content-center gap-1 py-2 px-1"
              style={{ color: "var(--airmail-ink)", minWidth: 0 }}
            >
              <MoreHorizontal size={20} strokeWidth={1.75} />
              <span className="body-font text-truncate w-100 text-center" style={{ fontSize: "0.68rem", opacity: 0.65 }}>
                Lainnya
              </span>
            </button>
          )}
        </div>
      </nav>

      {/* Spacer supaya konten tidak tertutup bottom nav */}
      <div className="d-md-none" style={{ height: "64px" }} aria-hidden="true" />

      <Offcanvas show={showMore} onHide={() => setShowMore(false)} placement="bottom">
        <Offcanvas.Body className="p-0">
          <div className="d-flex align-items-center justify-content-between px-3 pt-3 pb-2">
            <h2
              className="header-font fw-bold mb-0"
              style={{ color: "var(--airmail-ink)", fontSize: "1.05rem" }}
            >
              Menu Lainnya
            </h2>
            <button
              type="button"
              onClick={() => setShowMore(false)}
              className="border-0 bg-transparent p-1"
              aria-label="Tutup"
            >
              <X size={20} color="var(--airmail-ink)" />
            </button>
          </div>

          <div className="px-3 pb-3">
            {overflowItems.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.path);
              const notification = notifications[item.path];
              const notificationCount =
                typeof notification === "number" ? notification : Number(notification?.count || 0);
              const notificationLabel = notification?.label || "kiriman datang aktif";
              const isSoftOrange = notification?.tone === "soft-orange";
              const hasNotification = Boolean(notification);
              return (
                <button
                  key={item.path}
                  type="button"
                  onClick={() => handleNavigate(item.path)}
                  className="border-0 bg-transparent p-0 w-100 text-start"
                >
                  <div
                    className="d-flex align-items-center gap-3 py-3"
                    style={{ color: active ? "var(--airmail-mid)" : "var(--airmail-ink)" }}
                  >
                    <Icon size={20} />
                    <span className="body-font fw-medium flex-grow-1">{item.label}</span>
                    {notificationCount > 0 ? (
                      <span
                        className="d-inline-flex align-items-center justify-content-center rounded-pill fw-bold"
                        title={`${notificationCount} ${notificationLabel}`}
                        aria-label={`${notificationCount} ${notificationLabel}`}
                        style={{
                          minWidth: 22,
                          height: 22,
                          paddingInline: 6,
                          color: "#fff",
                          backgroundColor: isSoftOrange ? "#e5902f" : "#d92d20",
                          border: "none",
                          boxShadow: "none",
                          fontSize: "0.68rem",
                        }}
                      >
                        {notificationCount > 99 ? "99+" : notificationCount}
                      </span>
                    ) : hasNotification ? (
                      <span
                        className="rounded-circle"
                        title={`Ada data baru di ${item.label}`}
                        aria-label={`Ada data baru di ${item.label}`}
                        style={{ width: 8, height: 8, backgroundColor: "#d92d20" }}
                      />
                    ) : null}
                  </div>
                </button>
              );
            })}

            <div style={{ borderTop: "1px solid var(--airmail-pale)" }} className="mt-1">
              <LogoutButton variant="menu" />
            </div>
          </div>
        </Offcanvas.Body>
      </Offcanvas>
    </>
  );
}
