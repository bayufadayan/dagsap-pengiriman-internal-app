import Sidebar from "@/components/shared/Sidebar";
import BottomNav from "@/components/shared/BottomNav";

export default function MainLayout({ navItems = [], greeting, children }) {
  return (
    <div className="d-flex min-vh-100 bg-white">
      {navItems.length > 0 && <Sidebar greeting={greeting} navItems={navItems} />}
      <div className="flex-grow-1 min-vw-0">
        <div className="main-layout__content">{children}</div>
      </div>
      <BottomNav navItems={navItems} />
    </div>
  );
}
