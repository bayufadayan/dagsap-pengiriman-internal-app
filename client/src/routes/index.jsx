import { Route, Routes } from "react-router-dom";
import DashboardUserPage from "@/pages/user-temp/DashboardUserPage";
import LoginPage from "@/pages/auth-temp/LoginPage.jsx";
import ForgotPasswordPage from "@/pages/auth-temp/ForgotPasswordPage.jsx";
import ResetPasswordPage from "@/pages/auth-temp/ResetPasswordPage.jsx";
import DashboardAdminPage from "@/pages/admin-temp/DashboardAdminPage";
import ShipmentsAdminPage from "@/pages/admin-temp/ShipmentsAdminPage";
import TrackingsAdminPage from "@/pages/admin-temp/TrackingsAdminPage";
import AssignmentsAdminPage from "@/pages/admin-temp/AssignmentsAdminPage";
import UsersAdminPage from "@/pages/admin-temp/UsersAdminPage";
import DriversAdminPage from "@/pages/admin-temp/DriversAdminPage";
import ReportsAdminPage from "@/pages/admin-temp/ReportsAdminPage";
import SettingsAdminPage from "@/pages/admin-temp/SettingsAdminPage";
import ShipmentsUserPage from "@/pages/user-temp/ShipmentsUserPage";
import ShipmentDetailUserPage from "@/pages/user-temp/ShipmentDetailUserPage";
import IncomingUserPage from "@/pages/user-temp/IncomingUserPage";
import IncomingDetailUserPage from "@/pages/user-temp/IncomingDetailUserPage";
import ProfileUserPage from "@/pages/user-temp/ProfileUserPage";
import CreateShipmentPage from "@/pages/user-temp/CreateShipmentPage";
import TasksDriverPage from "@/pages/driver-temp/TasksDriverPage";
import TaskDetailDriverPage from "@/pages/driver-temp/TaskDetailDriverPage";
import ScanDriverPage from "@/pages/driver-temp/ScanDriverPage";
import HistoryDriverPage from "@/pages/driver-temp/HistoryDriverPage";
import ProfileDriverPage from "@/pages/driver-temp/ProfileDriverPage";
import NotFoundPage from "@/pages/error-temp/NotFoundPage";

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

      {/* DRIVER ROUTES */}
      <Route path="/driver" element={<TasksDriverPage />} />
      <Route path="/driver/tasks/:taskId" element={<TaskDetailDriverPage />} />
      <Route path="/driver/scan" element={<ScanDriverPage />} />
      <Route path="/driver/history" element={<HistoryDriverPage />} />
      <Route path="/driver/profile" element={<ProfileDriverPage />} />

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
