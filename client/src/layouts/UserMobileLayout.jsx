import UserBottomNav from "@/components/user/UserBottomNav";
import UserDesktopSidebar from "@/components/user/UserDesktopSidebar";

export default function UserMobileLayout({ children, hideBottomNav = false, maxWidth = 430 }) {
  return (
    <div className="min-vh-100 d-flex bg-light">
      <UserDesktopSidebar />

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

      {!hideBottomNav && <UserBottomNav />}
    </div>
  );
}
