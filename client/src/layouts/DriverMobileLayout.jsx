import DriverBottomNav from "@/components/driver/DriverBottomNav";
import DriverDesktopSidebar from "@/components/driver/DriverDesktopSidebar";

export default function DriverMobileLayout({ children, hideBottomNav = false, maxWidth = 430 }) {
  return (
    <div className="min-vh-100 d-flex bg-light">
      <DriverDesktopSidebar />

      <main className="flex-grow-1">
        <div
          className="mx-auto bg-light min-vh-100 position-relative"
          style={{
            maxWidth: `min(100%, ${maxWidth}px)`,
            paddingBottom: hideBottomNav ? 0 : 88,
          }}
        >
          {children}
        </div>
      </main>

      {!hideBottomNav && <DriverBottomNav />}
    </div>
  );
}
