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
 * Jika navItems.length <= MAX_VISIBLE_ITEMS: semua item tampil langsung.
 * Jika lebih: tampilkan (MAX_VISIBLE_ITEMS - 1) item pertama + tombol
 * "Lainnya" di slot terakhir, yang membuka bottom sheet berisi sisa
 * item nav + tombol Logout.
 *
 * Props:
 * - navItems: array of { label, path, icon }
 */
export default function BottomNav({ navItems = [] }) {
  const [showMore, setShowMore] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const needsOverflow = navItems.length > MAX_VISIBLE_ITEMS;
  const visibleItems = needsOverflow ? navItems.slice(0, MAX_VISIBLE_ITEMS - 1) : navItems;
  const overflowItems = needsOverflow ? navItems.slice(MAX_VISIBLE_ITEMS - 1) : [];

  function isActive(path) {
    return location.pathname.startsWith(path);
  }

  function handleNavigate(path) {
    navigate(path);
    setShowMore(false);
  }

  return (
    <>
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
            return (
              <button
                key={item.path}
                type="button"
                onClick={() => handleNavigate(item.path)}
                className="border-0 bg-transparent flex-fill d-flex flex-column align-items-center justify-content-center gap-1 py-2"
                style={{ color: active ? "var(--airmail-mid)" : "var(--airmail-ink)" }}
              >
                <Icon size={20} strokeWidth={active ? 2.25 : 1.75} />
                <span
                  className="body-font"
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
              className="border-0 bg-transparent flex-fill d-flex flex-column align-items-center justify-content-center gap-1 py-2"
              style={{ color: "var(--airmail-ink)" }}
            >
              <MoreHorizontal size={20} strokeWidth={1.75} />
              <span className="body-font" style={{ fontSize: "0.68rem", opacity: 0.65 }}>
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
                    <span className="body-font fw-medium">{item.label}</span>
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
