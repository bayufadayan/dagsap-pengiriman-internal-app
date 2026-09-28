import { Navigate, Route, Routes } from "react-router-dom";

import useAuthBootstrap from "@/features/auth/hooks/useAuthBootstrap";
import { PublicRoute, ProtectedRoute } from "./guards";

import LoadingPage from "./pages/LoadingPage";
import MaintenancePage from "./pages/MaintenancePage";
import NotFoundPage from "./pages/NotFoundPage";
import ComingSoonPage from "./pages/ComingSoonPage";

import LoginPage from "@/features/auth/pages/LoginPage";
import ForgotPasswordPage from "@/features/auth/pages/ForgotPasswordPage";
import ResetPasswordPage from "@/features/auth/pages/ResetPasswordPage";
 
import DashboardUserV2 from "@/features/dashboard/pages/DashboardUserV2";
import DriverDashboardPage from "@/features/dashboard/pages/DriverDashboardPage";
// import PicDashboardPage from "@/features/dashboard/pages/PicDashboardPage";
import AdminDashboardPage from "@/features/dashboard/pages/AdminDashboardPage";

import CreateShipmentPage from "@/features/shipments/pages/CreateShipmentPage";
import UserShipmentsPageV2 from "@/features/shipments/pages/UserShipmentsPageV2";
import DetailShipmentPage from "@/features/shipments/pages/DetailShipmentPage";
import IncomingShipmentDetailPage from "@/features/shipments/pages/IncomingShipmentDetailPage";
import TrackingShipmentPage from "@/features/shipments/pages/TrackingShipmentPage";
import TrackingDetailPage from "@/features/shipments/pages/TrackingDetailPage";
import PublicTrackingPage from "@/features/shipments/pages/PublicTrackingPage";
import UserProfilePageV2 from "@/features/users/pages/UserProfilePageV2";
import DriverTripsPage from "@/features/driver-trips/pages/DriverTripsPage";
import DetailDriverTripPage from "@/features/driver-trips/pages/DetailDriverTripsPage";
import DriverScanPage from "@/features/driver-trips/pages/DriverScanPage";
import DriverBoxHistoryPage from "@/features/boxes/pages/DriverBoxHistoryPage";
import DriverBoxDetailPage from "@/features/boxes/pages/DriverBoxDetailPage";
// import PicBoxesPage from "@/features/boxes/pages/PicBoxesPage";
import PicBoxDetailPage from "@/features/boxes/pages/PicBoxDetailPage";
// import PicIncomingBoxPage from "@/features/boxes/pages/PicIncomingBoxPage";
// import PicIncomingBoxDetailPage from "@/features/boxes/pages/PicIncomingBoxDetailPage";

import AdminUsersPage from "@/features/admin/pages/AdminUsersPage";
import AdminLocationsPage from "@/features/admin/pages/AdminLocationsPage";
import AdminShipmentsPage from "@/features/admin/pages/AdminShipmentsPage";
import AdminDriverTripsPage from "@/features/admin/pages/AdminDriverTripsPage";
import AdminBoxesPage from "@/features/admin/pages/AdminBoxesPage";
import PlaceHolderPage from "./pages/PlaceHolderPage";
// import PicScanPage from "@/features/boxes/pages/PicScanPage";
// import PicScanExecutePage from "@/features/boxes/pages/PicScanExecutePage";
import PicManageBoxPage from "@/features/boxes/pages/new/PicManageBoxPage";
import PicCompletedBoxHistoryPage from "@/features/boxes/pages/new/PicCompletedBoxHistoryPage";
// import PicLocationSettingsPage from "@/features/locations/pages/PicLocationSettingsPage";

import { NAV_ITEMS_ADMIN } from "@/lib/constants/navAdmin";
import { NAV_ITEMS_DRIVER } from "@/lib/constants/navDriver";
import { NAV_ITEMS_PIC } from "@/lib/constants/navPic";

export default function AppRoutes() {
  const { isBootstrapping } = useAuthBootstrap();
  const isMaintenance = import.meta.env.VITE_APP_MAINTENANCE_MODE === "true";

  if (isBootstrapping) {
    return <LoadingPage />;
  }

  return (
    <Routes>
      {isMaintenance ? (
        <Route path="*" element={<MaintenancePage />} />
      ) : (
        <>
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="/placeholder" element={<PlaceHolderPage />} />
          <Route path="/tracking" element={<PublicTrackingPage />} />

          <Route element={<PublicRoute />}>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />
          </Route>

          <Route element={<ProtectedRoute allowedRoles={["user"]} />}>
            <Route path="/user" element={<Navigate to="/user/dashboard" replace />} />
            <Route path="/user/dashboard" element={<DashboardUserV2 />} />

            <Route path="/user/shipments" element={<UserShipmentsPageV2 />} />
            <Route path="/user/shipments/new" element={<CreateShipmentPage />} />
            <Route path="/user/shipments/incoming/:id" element={<IncomingShipmentDetailPage />} />
            <Route path="/user/shipments/:id" element={<DetailShipmentPage />} />

            <Route path="/user/incoming" element={<Navigate to="/user/shipments?tab=incoming" replace />} />
            <Route path="/user/incoming/:id" element={<IncomingShipmentDetailPage />} />

            <Route path="/user/tracking" element={<TrackingShipmentPage />} />
            <Route path="/user/tracking/:id" element={<TrackingDetailPage />} />

            <Route path="/user/me" element={<UserProfilePageV2 />} />

            <Route path="/user/complaints" element={<ComingSoonPage />} />
            <Route path="/user/complaints/create" element={<ComingSoonPage />} />
          </Route>

          <Route element={<ProtectedRoute allowedRoles={["driver"]} />}>
            <Route path="/driver" element={<Navigate to="/driver/dashboard" replace />} />
            <Route path="/driver/dashboard" element={<DriverDashboardPage />} />
            <Route path="/driver/scan" element={<DriverScanPage />} />
            <Route path="/driver/box" element={<DriverBoxHistoryPage />} />
            <Route path="/driver/box/:id" element={<DriverBoxDetailPage />} />
            <Route path="/driver/trips" element={<DriverTripsPage />} />
            <Route path="/driver/trips/:id" element={<DetailDriverTripPage />} />

            <Route path="/driver/me" element={<UserProfilePageV2 navItems={NAV_ITEMS_DRIVER} />} />
          </Route>

          <Route element={<ProtectedRoute allowedRoles={["pic"]} />}>
            <Route path="/pic" element={<Navigate to="/pic/dashboard" replace />} />
            {/* <Route path="/pic/dashboard" element={<PicDashboardPage />} /> */}
            <Route path="/pic/dashboard" element={<Navigate to="/pic/boxes" replace />} />
            {/* <Route path="/pic/boxes-legacy" element={<PicBoxesPage />} />
            <Route path="/pic/boxes-legacy/:id" element={<PicBoxDetailPage />} /> */}
            <Route path="/pic/boxes" element={<PicManageBoxPage />} />
            <Route path="/pic/boxes/history" element={<PicCompletedBoxHistoryPage />} />
            <Route path="/pic/boxes/:id" element={<PicBoxDetailPage />} />
            {/* <Route path="/pic/location-settings" element={<PicLocationSettingsPage />} /> */}

            {/* <Route path="/pic/incoming-box" element={<PicIncomingBoxPage />} />
            <Route path="/pic/incoming-box/:id" element={<PicIncomingBoxDetailPage />} /> */}

            {/* <Route path="/pic/scan" element={<PicScanPage />} />
            <Route path="/pic/scan/run" element={<PicScanExecutePage />} /> */}

            <Route path="/pic/me" element={<UserProfilePageV2 navItems={NAV_ITEMS_PIC} />} />
          </Route>

          <Route element={<ProtectedRoute allowedRoles={["super_admin"]} />}>
            <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
            <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
            <Route path="/admin/users" element={<AdminUsersPage />} />
            <Route path="/admin/locations" element={<AdminLocationsPage />} />
            <Route path="/admin/shipments" element={<AdminShipmentsPage />} />
            <Route path="/admin/driver-trips" element={<AdminDriverTripsPage />} />
            <Route path="/admin/boxes" element={<AdminBoxesPage />} />
            <Route path="/admin/me" element={<UserProfilePageV2 navItems={NAV_ITEMS_ADMIN} />} />
          </Route>

          <Route path="/coming-soon" element={<ComingSoonPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </>
      )}
    </Routes>
  );
}
