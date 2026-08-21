import { useEffect } from "react";
import { useLocation } from "react-router-dom";

import Sidebar from "@/components/shared/Sidebar";
import BottomNav from "@/components/shared/BottomNav";
import usePicBoxNotificationPolling from "@/features/boxes/hooks/usePicBoxNotificationPolling";
import useUserShipmentNavCounts from "@/features/shipments/hooks/useUserShipmentNavCounts";
import useSidebarStore from "@/stores/sidebarStore";
import "./MainLayout.css";

const SIDEBAR_WIDTH = 240;
const SIDEBAR_WIDTH_COLLAPSED = 76;

export default function MainLayout({ navItems = [], greeting, children }) {
  const { pathname } = useLocation();
  const isCollapsed = useSidebarStore((state) => state.isCollapsed);
  const hasSidebar = navItems.length > 0;
  const { counts: picBoxCounts } = usePicBoxNotificationPolling();
  const { counts: userShipmentCounts } = useUserShipmentNavCounts();
  const navNotifications = {
    ...(picBoxCounts.incoming > 0
      ? {
          "/pic/boxes": {
            count: picBoxCounts.incoming,
            label: "box masuk",
            tone: "soft-orange",
          },
        }
      : {}),
    ...(userShipmentCounts.incoming > 0
      ? { "/user/shipments": userShipmentCounts.incoming }
      : {}),
  };

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  const contentStyle = hasSidebar
    ? {
        "--sidebar-width": isCollapsed ? `${SIDEBAR_WIDTH_COLLAPSED}px` : `${SIDEBAR_WIDTH}px`,
      }
    : {};

  return (
    <div className="main-layout d-flex min-vh-100" style={{ backgroundColor: "var(--bg-color)" }}>
      {hasSidebar && <Sidebar greeting={greeting} navItems={navItems} notifications={navNotifications} />}

      <div className="main-layout__wrapper flex-grow-1">
        <div className={`main-layout__content ${hasSidebar ? "has-sidebar" : ""}`} style={contentStyle}>
          {children}
        </div>
      </div>

      <BottomNav navItems={navItems} notifications={navNotifications} />
    </div>
  );
}
