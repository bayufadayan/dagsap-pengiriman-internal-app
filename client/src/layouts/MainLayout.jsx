import Sidebar from "@/components/shared/Sidebar";
import BottomNav from "@/components/shared/BottomNav";
import useSidebarStore from "@/stores/sidebarStore";
import "./MainLayout.css";

const SIDEBAR_WIDTH = 240;
const SIDEBAR_WIDTH_COLLAPSED = 76;

export default function MainLayout({ navItems = [], greeting, children }) {
  const isCollapsed = useSidebarStore((state) => state.isCollapsed);
  const hasSidebar = navItems.length > 0;

  const contentStyle = hasSidebar
    ? {
      "--sidebar-width": isCollapsed
        ? `${SIDEBAR_WIDTH_COLLAPSED}px`
        : `${SIDEBAR_WIDTH}px`,
    }
    : {};

  return (
    <div className="d-flex min-vh-100" style={{ backgroundColor: "var(--bg-color)" }}>
      {hasSidebar && <Sidebar greeting={greeting} navItems={navItems} />}
      <div className="flex-grow-1 min-vw-0">
        <div
          className={`main-layout__content ${hasSidebar ? 'has-sidebar' : ''}`}
          style={contentStyle}
        >
          {children}
        </div>
      </div>
      <BottomNav navItems={navItems} />
    </div>
  );
}