import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import Sidebar from "@/components/shared/Sidebar";
import BottomNav from "@/components/shared/BottomNav";
import DashboardCreateShipmentModal from "@/features/dashboard/components/DashboardCreateShipmentModal";
import usePicBoxNotificationPolling from "@/features/boxes/hooks/usePicBoxNotificationPolling";
import useUserShipmentNavCounts from "@/features/shipments/hooks/useUserShipmentNavCounts";
import useAuthStore from "@/stores/authStore";
import useSidebarStore from "@/stores/sidebarStore";
import "./MainLayout.css";

const SIDEBAR_WIDTH = 240;
const SIDEBAR_WIDTH_COLLAPSED = 76;
const CREATE_SHIPMENT_PATH = "/user/shipments/new";
const READABLE_TYPOGRAPHY_ROLES = new Set(["user", "driver", "pic"]);

export default function MainLayout({ navItems = [], greeting, children, onMainNavClick }) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const currentUser = useAuthStore((state) => state.user);
  const isCollapsed = useSidebarStore((state) => state.isCollapsed);
  const [isCreateShipmentModalOpen, setIsCreateShipmentModalOpen] = useState(false);
  const hasSidebar = navItems.length > 0;
  const usesReadableTypography = READABLE_TYPOGRAPHY_ROLES.has(
    String(currentUser?.role || "").toLowerCase(),
  );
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

  useEffect(() => {
    if (!usesReadableTypography) return undefined;

    document.documentElement.classList.add("operational-role-typography");

    return () => {
      document.documentElement.classList.remove("operational-role-typography");
    };
  }, [usesReadableTypography]);

  const contentStyle = hasSidebar
    ? {
        "--sidebar-width": isCollapsed ? `${SIDEBAR_WIDTH_COLLAPSED}px` : `${SIDEBAR_WIDTH}px`,
      }
    : {};

  function handleMainNavClick(mainItem) {
    if (onMainNavClick) {
      onMainNavClick(mainItem);
      return;
    }

    if (mainItem?.path === CREATE_SHIPMENT_PATH) {
      setIsCreateShipmentModalOpen(true);
      return;
    }

    if (mainItem?.path) navigate(mainItem.path);
  }

  return (
    <div className="main-layout d-flex min-vh-100" style={{ backgroundColor: "var(--bg-color)" }}>
      {hasSidebar && (
        <Sidebar
          greeting={greeting}
          navItems={navItems}
          notifications={navNotifications}
          onMainNavClick={handleMainNavClick}
        />
      )}

      <div className="main-layout__wrapper flex-grow-1">
        <div className={`main-layout__content ${hasSidebar ? "has-sidebar" : ""}`} style={contentStyle}>
          {children}
        </div>
      </div>

      <BottomNav
        navItems={navItems}
        notifications={navNotifications}
        onMainNavClick={handleMainNavClick}
      />

      {isCreateShipmentModalOpen && (
        <DashboardCreateShipmentModal
          currentUser={currentUser}
          onClose={() => setIsCreateShipmentModalOpen(false)}
          onOpenDetail={(shipment) => {
            const shipmentId = shipment?.id || shipment?.data?.id;
            setIsCreateShipmentModalOpen(false);
            if (shipmentId) navigate(`/user/shipments/${shipmentId}`);
          }}
        />
      )}
    </div>
  );
}
