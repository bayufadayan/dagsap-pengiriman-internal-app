import UserBottomNav from "@/components/features/user/UserBottomNav";
import UserDesktopSidebar from "@/components/features/user/UserDesktopSidebar";

export default function UserMobileLayout({ children, hideBottomNav = false, maxWidth = 430 }) {
  return (
    <div className="user-shell min-vh-100 d-flex bg-light">
      <UserDesktopSidebar />

      <main className="user-shell-main flex-grow-1">
        <div className="user-shell-content" style={{ "--user-mobile-max-width": `${maxWidth}px` }}>
          <div
            className="user-shell-frame min-vh-100 position-relative"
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
