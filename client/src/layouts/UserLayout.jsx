import UserBottomNav from "@/components/features/user/UserBottomNav";
import UserDesktopSidebar from "@/components/features/user/UserDesktopSidebar";

export default function UserLayout({ children, hideBottomNav = false, maxWidth = 430 }) {
  return (
    <div className="min-vh-100 d-lg-flex bg-light">
      <UserDesktopSidebar />

      <main className="flex-grow-1 ms-lg-auto layout-main">
        <div style={{ "--user-mobile-max-width": `${maxWidth}px` }}>
          <div
            className="min-vh-100 position-relative"
            style={{ paddingBottom: hideBottomNav ? 0 : 88 }}
          >
            {children}
          </div>
        </div>
      </main>

      {!hideBottomNav && <UserBottomNav />}
    </div>
  );
}
