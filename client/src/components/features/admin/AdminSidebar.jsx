import { useEffect } from "react";

import AppSidebar from "@/components/shared/sidebar/AppSidebar";
import adminNavigation from "@/lib/constants/adminNavigation";

export default function AdminSidebar({ isMobileOpen = false, onClose }) {
  useEffect(() => {
    if (!isMobileOpen) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isMobileOpen]);

  return (
    <>
      <AppSidebar navigation={adminNavigation} grouped variant="desktop" />

      <div
        className="d-lg-none position-fixed top-0 start-0 w-100 h-100"
        style={{
          zIndex: 1045,
          pointerEvents: isMobileOpen ? "auto" : "none",
        }}
        aria-hidden={!isMobileOpen}
      >
        <button
          type="button"
          className="position-absolute top-0 start-0 w-100 h-100 border-0 p-0"
          aria-label="Tutup sidebar"
          onClick={onClose}
          style={{
            backgroundColor: "rgba(15, 23, 42, 0.45)",
            opacity: isMobileOpen ? 1 : 0,
            transition: "opacity 0.22s ease",
          }}
        />

        <div
          className="position-absolute top-0 start-0 h-100"
          onClick={(event) => event.stopPropagation()}
          style={{
            width: 292,
            maxWidth: "86vw",
            zIndex: 1,
            transform: isMobileOpen ? "translateX(0)" : "translateX(-104%)",
            transition: "transform 0.24s ease",
          }}
        >
          <AppSidebar navigation={adminNavigation} grouped variant="mobile" onNavigate={onClose} />
        </div>
      </div>
    </>
  );
}
