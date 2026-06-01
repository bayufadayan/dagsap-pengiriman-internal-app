import DriverBottomNav from "@/components/features/driver/DriverBottomNav";
import DriverDesktopSidebar from "@/components/features/driver/DriverDesktopSidebar";

export default function DriverMobileLayout({ children, hideBottomNav = false, maxWidth = 430 }) {
  return (
    <div className="driver-shell min-vh-100 d-flex bg-light">
      <DriverDesktopSidebar />

      <main className="driver-shell-main flex-grow-1">
        <div
          className="driver-shell-content"
          style={{ "--driver-mobile-max-width": `${maxWidth}px` }}
        >
          <div
            className="driver-shell-frame min-vh-100 position-relative"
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
