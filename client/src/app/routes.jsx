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

import UserDashboardPage from "@/features/dashboard/pages/UserDashboardPage";
import DriverDashboardPage from "@/features/dashboard/pages/DriverDashboardPage";
import PicDashboardPage from "@/features/dashboard/pages/PicDashboardPage";
import AdminDashboardPage from "@/features/dashboard/pages/AdminDashboardPage";

import CreateShipmentPage from "@/features/shipments/pages/CreateShipmentPage";
import MyShipmentPage from "@/features/shipments/pages/MyShipmentPage";
import MyShipmentIncomingPage from "@/features/shipments/pages/MyShipmentIncomingPage";
import DetailShipmentPage from "@/features/shipments/pages/DetailShipmentPage";
import IncomingShipmentDetailPage from "@/features/shipments/pages/IncomingShipmentDetailPage";
import TrackingShipmentPage from "@/features/shipments/pages/TrackingShipmentPage";
import TrackingDetailPage from "@/features/shipments/pages/TrackingDetailPage";
import MyProfile from "@/features/users/pages/MyProfile";
import DriverTripsPage from "@/features/driver-trips/pages/DriverTripsPage";
import DetailDriverTripPage from "@/features/driver-trips/pages/DetailDriverTripsPage";
import DriverScanPage from "@/features/driver-trips/pages/DriverScanPage";
import DriverBoxHistoryPage from "@/features/boxes/pages/DriverBoxHistoryPage";
import DriverBoxDetailPage from "@/features/boxes/pages/DriverBoxDetailPage";
import PicBoxesPage from "@/features/boxes/pages/PicBoxesPage";
import PicBoxDetailPage from "@/features/boxes/pages/PicBoxDetailPage";
import PicIncomingBoxPage from "@/features/boxes/pages/PicIncomingBoxPage";
import PicIncomingBoxDetailPage from "@/features/boxes/pages/PicIncomingBoxDetailPage";

import AdminUsersPage from "@/features/admin/pages/AdminUsersPage";
import AdminLocationsPage from "@/features/admin/pages/AdminLocationsPage";
import AdminShipmentsPage from "@/features/admin/pages/AdminShipmentsPage";
import AdminDriverTripsPage from "@/features/admin/pages/AdminDriverTripsPage";
import AdminBoxesPage from "@/features/admin/pages/AdminBoxesPage";
import AdminComplaintsPage from "@/features/admin/pages/AdminComplaintsPage";
import AdminReturnsPage from "@/features/admin/pages/AdminReturnsPage";
import AdminReportsPage from "@/features/admin/pages/AdminReportsPage";
import AdminActivityLogsPage from "@/features/admin/pages/AdminActivityLogsPage";
import AdminSettingsPage from "@/features/admin/pages/AdminSettingsPage";
import PlaceHolderPage from "./pages/PlaceHolderPage";
import PicScanPage from "@/features/boxes/pages/PicScanPage";
import PicScanExecutePage from "@/features/boxes/pages/PicScanExecutePage";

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

          <Route element={<PublicRoute />}>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />
          </Route>

          <Route element={<ProtectedRoute allowedRoles={["user"]} />}>
            <Route path="/user" element={<Navigate to="/user/dashboard" replace />} />
            <Route path="/user/dashboard" element={<UserDashboardPage />} />

            <Route path="/user/shipments" element={<MyShipmentPage />} />
            <Route path="/user/shipments/:id" element={<DetailShipmentPage />} />

            <Route path="/user/incoming" element={<MyShipmentIncomingPage />} />
            <Route path="/user/incoming/:id" element={<IncomingShipmentDetailPage />} />

            <Route path="/user/create-shipment" element={<CreateShipmentPage />} />

            <Route path="/user/tracking" element={<TrackingShipmentPage />} />
            <Route path="/user/tracking/:id" element={<TrackingDetailPage />} />

            <Route path="/user/me" element={<MyProfile />} />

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

            <Route path="/driver/me" element={<MyProfile />} />
          </Route>

          <Route element={<ProtectedRoute allowedRoles={["pic"]} />}>
            <Route path="/pic" element={<Navigate to="/pic/dashboard" replace />} />
            <Route path="/pic/dashboard" element={<PicDashboardPage />} />
            <Route path="/pic/boxes" element={<PicBoxesPage />} />
            <Route path="/pic/boxes/:id" element={<PicBoxDetailPage />} />

            <Route path="/pic/incoming-box" element={<PicIncomingBoxPage />} />
            <Route path="/pic/incoming-box/:id" element={<PicIncomingBoxDetailPage />} />

            <Route path="/pic/scan" element={<PicScanPage />} />
            <Route path="/pic/scan/run" element={<PicScanExecutePage />} />
            
            <Route path="/pic/me" element={<MyProfile />} />
          </Route>

          <Route element={<ProtectedRoute allowedRoles={["super_admin"]} />}>
            <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
            <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
            <Route path="/admin/users" element={<AdminUsersPage />} />
            <Route path="/admin/locations" element={<AdminLocationsPage />} />
            <Route path="/admin/shipments" element={<AdminShipmentsPage />} />
            <Route path="/admin/driver-trips" element={<AdminDriverTripsPage />} />
            <Route path="/admin/drivers" element={<Navigate to="/admin/driver-trips" replace />} />
            <Route path="/admin/boxes" element={<AdminBoxesPage />} />
            <Route path="/admin/complaints" element={<AdminComplaintsPage />} />
            <Route path="/admin/returns" element={<AdminReturnsPage />} />
            <Route path="/admin/reports" element={<AdminReportsPage />} />
            <Route path="/admin/activity-logs" element={<AdminActivityLogsPage />} />
            <Route path="/admin/settings" element={<AdminSettingsPage />} />
          </Route>

          <Route path="*" element={<NotFoundPage />} />
        </>
      )}
    </Routes>
  );
}
