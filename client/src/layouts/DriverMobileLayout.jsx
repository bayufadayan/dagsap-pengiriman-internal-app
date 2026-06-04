import DriverBottomNav from "@/components/features/driver/DriverBottomNav";
import DriverDesktopSidebar from "@/components/features/driver/DriverDesktopSidebar";

export default function DriverMobileLayout({ children, hideBottomNav = false, maxWidth = 430 }) {
  return (
    <div className="min-vh-100 d-flex bg-light">
      <DriverDesktopSidebar />

      <main className="flex-grow-1 ms-lg-auto layout-main">
        <div style={{ "--driver-mobile-max-width": `${maxWidth}px` }}>
          <div
            className="min-vh-100 position-relative"
            style={{ paddingBottom: hideBottomNav ? 0 : 88 }}
          >
            {children}
          </div>
        </div>
      </main>

      {!hideBottomNav && <DriverBottomNav />}
    </div>
  );
}
