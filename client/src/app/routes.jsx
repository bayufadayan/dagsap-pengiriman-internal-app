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
import DetailShipmentPage from "@/features/shipments/pages/DetailShipmentPage";
import TrackingShipmentPage from "@/features/shipments/pages/TrackingShipmentPage";
import TrackingDetailShipmentPage from "@/features/shipments/pages/TrackingDetailShipmentPage";
import MyProfile from "@/features/users/pages/MyProfile";
import DriverTripsPage from "@/features/driver-trips/pages/DriverTripsPage";
import DetailDriverTripPage from "@/features/driver-trips/pages/DetailDriverTripsPage";
import DriverScanPage from "@/features/driver-trips/pages/DriverScanPage";
import DriverBoxHistoryPage from "@/features/boxes/pages/DriverBoxHistoryPage";
import DriverBoxDetailPage from "@/features/boxes/pages/DriverBoxDetailPage";
import PicBoxesPage from "@/features/boxes/pages/PicBoxesPage";
import PicBoxDetailPage from "@/features/boxes/pages/PicBoxDetailPage";
import PicBoxScanPage from "@/features/boxes/pages/PicBoxScanPage";
import PicIncomingBoxPage from "@/features/boxes/pages/PicIncomingBoxPage";
import PicIncomingBoxScanPage from "@/features/boxes/pages/PicIncomingBoxScanPage";
import PicIncomingBoxDetailPage from "@/features/boxes/pages/PicIncomingBoxDetailPage";
import PicShipmentDetailPage from "@/features/shipments/pages/PicShipmentDetailPage";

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
          <Route path="/loading" element={<LoadingPage />} />

          <Route element={<PublicRoute />}>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />
          </Route>

          <Route element={<ProtectedRoute allowedRoles={["user"]} />}>
            <Route path="/user" element={<Navigate to="/user/dashboard" replace />} />
            <Route path="/user/dashboard" element={<UserDashboardPage />} />
            <Route path="/user/create-shipment" element={<CreateShipmentPage />} />
            <Route path="/user/shipments" element={<MyShipmentPage />} />
            <Route path="/user/shipments/:id" element={<DetailShipmentPage />} />
            <Route path="/user/tracking" element={<TrackingShipmentPage />} />
            <Route path="/user/tracking/:id" element={<TrackingDetailShipmentPage />} />
            <Route path="/user/incoming" element={<MyShipmentPage />} />
            <Route path="/user/incoming/:id" element={<DetailShipmentPage />} />
            <Route path="/user/me" element={<MyProfile />} />
            <Route path="/user/complaints" element={<ComingSoonPage />} />
          </Route>

          <Route element={<ProtectedRoute allowedRoles={["driver"]} />}>
            <Route path="/driver" element={<Navigate to="/driver/dashboard" replace />} />
            <Route path="/driver/dashboard" element={<DriverDashboardPage />} />
            <Route path="/driver/trips" element={<DriverTripsPage />} />
            <Route path="/driver/trips/:id" element={<DetailDriverTripPage />} />
            <Route path="/driver/scan" element={<DriverScanPage />} />
            <Route path="/driver/box" element={<DriverBoxHistoryPage />} />
            <Route path="/driver/box/:id" element={<DriverBoxDetailPage />} />
          </Route>

          <Route element={<ProtectedRoute allowedRoles={["pic"]} />}>
            <Route path="/pic" element={<Navigate to="/pic/dashboard" replace />} />
            <Route path="/pic/dashboard" element={<PicDashboardPage />} />
            <Route path="/pic/boxes" element={<PicBoxesPage />} />
            <Route path="/pic/boxes/:id" element={<PicBoxDetailPage />} />
            <Route path="/pic/boxes/:id/scan" element={<PicBoxScanPage />} />
            <Route path="/pic/incoming-box" element={<PicIncomingBoxPage />} />
            <Route path="/pic/incoming-box/scan" element={<PicIncomingBoxScanPage />} />
            <Route path="/pic/incoming-box/:id" element={<PicIncomingBoxDetailPage />} />
            <Route path="/pic/shipment/:id" element={<PicShipmentDetailPage />} />
          </Route>

          <Route element={<ProtectedRoute allowedRoles={["super_admin"]} />}>
            <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
            <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
            {/* Halaman detail pengiriman dan box, jadi kayak di peta di lokasi bisa keliatan ada box apa aja dan ada pengiriman apa aja, siapa driver nya */}
          </Route>

          <Route path="*" element={<NotFoundPage />} />
        </>
      )}
    </Routes>
  );
}
