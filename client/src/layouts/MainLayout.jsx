import "./MainLayout.css";

import { useEffect, useState } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";

import useCreateShipmentModal from "@/components/shared/create-shipment-modal/context/useCreateShipmentModal";
import BottomNav from "@/components/shared/navigation/BottomNav";
import Sidebar from "@/components/shared/navigation/Sidebar";
import ToastProvider from "@/components/ui/toast/ToastProvider";
import { useAuth } from "@/features/auth/context/AuthContext";
import GlobalAnnouncement from "@/features/updates/components/GlobalAnnouncement";
import { UPDATES_ENABLED } from "@/lib/constants/features";
import { getFinalNavigation } from "@/utils/navigation/getFinalNavigation";
import { getActiveNavigationItem, getNavigationKey } from "@/utils/navigation/navigationHelpers";
import { NAVIGATION_ACTIONS, roleMenus } from "@/utils/navigation/navigationMenu";

export default function MainLayout({ children }) {
  const { user, updateNavigationMode } = useAuth();
  const { openCreateShipmentModal } = useCreateShipmentModal();
  const location = useLocation();
  const navigate = useNavigate();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isNavigationUpdating, setIsNavigationUpdating] = useState(false);
  const [navigationError, setNavigationError] = useState("");

  const navigation = user
    ? getFinalNavigation(user)
    : {
        mainMenu: [],
        actions: [],
        addonMenus: [],
      };

  const isV1 = user?.navigation_mode !== "menu_v2610";
  const activeItem = getActiveNavigationItem(navigation, location);
  const activeKey = activeItem ? getNavigationKey(activeItem) : undefined;
  const availableRoles = (user?.roles ?? []).filter((role) => roleMenus[role]);
  const hasMultipleRoles = availableRoles.length > 1;
  const showsAccountPanel = isV1 || !hasMultipleRoles;

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  function handleRoleChange(role) {
    if (!availableRoles.includes(role)) {
      return;
    }
    localStorage.setItem(`activeMenuRole:${user.id}`, role);
    navigate(roleMenus[role].mainMenu[0].path);
  }

  function handleActionClick(item) {
    switch (item.action) {
      case NAVIGATION_ACTIONS.CREATE_SHIPMENT:
        openCreateShipmentModal({
          source: "navigation",
        });
        break;

      default:
        console.warn("Navigation action tidak dikenali:", item.action);
    }
  }

  async function handleNavigationModeChange(mode) {
    if (isNavigationUpdating) {
      return;
    }

    setIsNavigationUpdating(true);
    setNavigationError("");

    try {
      await updateNavigationMode(mode);
    } catch (error) {
      setNavigationError(error.response?.data?.message ?? "Menu gagal diperbarui. Coba lagi.");
    } finally {
      setIsNavigationUpdating(false);
    }
  }

  const navigationModeProps = {
    isV2: !isV1,
    isSubmitting: isNavigationUpdating,
    errorMessage: navigationError,
    onChange: handleNavigationModeChange,
  };

  return (
    <ToastProvider>
      <div className={`main-layout${isCollapsed ? " main-layout--collapsed" : ""}`}>
        <a className="main-layout__skip-link" href="#main-content">
          Lewati ke konten
        </a>

        <Sidebar
          navigation={navigation}
          activeKey={activeKey}
          isCollapsed={isCollapsed}
          onToggle={() => setIsCollapsed(!isCollapsed)}
          user={user}
          showAccountPanel={showsAccountPanel}
          availableRoles={availableRoles}
          onRoleChange={handleRoleChange}
          onActionClick={handleActionClick}
          navigationModeProps={navigationModeProps}
          showNavigationModeSwitch={hasMultipleRoles}
        />

        <div className="main-layout__workspace">
          <main id="main-content" className="main-layout__content">
            {children ?? <Outlet />}
          </main>
        </div>

        <BottomNav
          navigation={navigation}
          activeKey={activeKey}
          user={showsAccountPanel ? user : null}
          availableRoles={availableRoles}
          onRoleChange={handleRoleChange}
          onActionClick={handleActionClick}
          navigationModeProps={navigationModeProps}
          showNavigationModeSwitch={hasMultipleRoles}
        />
        {UPDATES_ENABLED && user && <GlobalAnnouncement key={user.id} />}
      </div>
    </ToastProvider>
  );
}
