import { Route, Routes } from "react-router-dom";
import DashboardUserPage from "@/pages/User/DashboardUserPage";
import LoginPage from "@/pages/Auth/LoginPage.jsx";
import ForgotPasswordPage from "@/pages/Auth/ForgotPasswordPage.jsx";
import ResetPasswordPage from "@/pages/Auth/ResetPasswordPage.jsx";
import DashboardAdminPage from "@/pages/Admin/DashboardAdminPage";
import ShipmentsAdminPage from "@/pages/Admin/ShipmentsAdminPage";
import TrackingsAdminPage from "@/pages/Admin/TrackingsAdminPage";
import AssignmentsAdminPage from "@/pages/Admin/AssignmentsAdminPage";
import UsersAdminPage from "@/pages/Admin/UsersAdminPage";
import DriversAdminPage from "@/pages/Admin/DriversAdminPage";
import ReportsAdminPage from "@/pages/Admin/ReportsAdminPage";
import SettingsAdminPage from "@/pages/Admin/SettingsAdminPage";
import ShipmentsUserPage from "@/pages/User/ShipmentsUserPage";
import ShipmentDetailUserPage from "@/pages/User/ShipmentDetailUserPage";
import IncomingUserPage from "@/pages/User/IncomingUserPage";
import IncomingDetailUserPage from "@/pages/User/IncomingDetailUserPage";
import ProfileUserPage from "@/pages/User/ProfileUserPage";
import CreateShipmentPage from "@/pages/User/CreateShipmentPage";
import NotFoundPage from "@/pages/Error/NotFoundPage";

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<DashboardUserPage />} />
      <Route path="/user" element={<DashboardUserPage />} />
      <Route path="/user/shipments" element={<ShipmentsUserPage />} />
      <Route path="/user/shipments/:shipmentId" element={<ShipmentDetailUserPage />} />
      <Route path="/user/create-shipment" element={<CreateShipmentPage />} />
      <Route path="/user/incoming" element={<IncomingUserPage />} />
      <Route path="/user/incoming/:incomingId" element={<IncomingDetailUserPage />} />
      <Route path="/user/profile" element={<ProfileUserPage />} />

      {/* AUTH ROUTES */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/reset-password" element={<ResetPasswordPage />} />

      {/* ADMIN ROUTES */}
      <Route path="/admin/" element={<DashboardAdminPage />} />
      <Route path="/admin/shipments" element={<ShipmentsAdminPage />} />
      <Route path="/admin/trackings" element={<TrackingsAdminPage />} />
      <Route path="/admin/assignments" element={<AssignmentsAdminPage />} />
      <Route path="/admin/users" element={<UsersAdminPage />} />
      <Route path="/admin/drivers" element={<DriversAdminPage />} />
      <Route path="/admin/reports" element={<ReportsAdminPage />} />
      <Route path="/admin/settings" element={<SettingsAdminPage />} />

      {/* NOT FOUND ROUTES */}
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}

export default AppRoutes;
