import { Route, Routes } from "react-router-dom";
import DashboardUserPage from "@/pages/user/DashboardUserPage";
import LoginPage from "@/pages/auth/LoginPage.jsx";
import ForgotPasswordPage from "@/pages/auth/ForgotPasswordPage.jsx";
import ResetPasswordPage from "@/pages/auth/ResetPasswordPage.jsx";
import DashboardAdminPage from "@/pages/admin/DashboardAdminPage";
import ShipmentsAdminPage from "@/pages/admin/ShipmentsAdminPage";
import TrackingsAdminPage from "@/pages/admin/TrackingsAdminPage";
import AssignmentsAdminPage from "@/pages/admin/AssignmentsAdminPage";
import UsersAdminPage from "@/pages/admin/UsersAdminPage";
import DriversAdminPage from "@/pages/admin/DriversAdminPage";
import ReportsAdminPage from "@/pages/admin/ReportsAdminPage";
import SettingsAdminPage from "@/pages/admin/SettingsAdminPage";
import ShipmentsUserPage from "@/pages/user/ShipmentsUserPage";
import ShipmentDetailUserPage from "@/pages/user/ShipmentDetailUserPage";
import IncomingUserPage from "@/pages/user/IncomingUserPage";
import IncomingDetailUserPage from "@/pages/user/IncomingDetailUserPage";
import ProfileUserPage from "@/pages/user/ProfileUserPage";
import CreateShipmentPage from "@/pages/user/CreateShipmentPage";
import TasksDriverPage from "@/pages/driver/TasksDriverPage";
import TaskDetailDriverPage from "@/pages/driver/TaskDetailDriverPage";
import ScanDriverPage from "@/pages/driver/ScanDriverPage";
import HistoryDriverPage from "@/pages/driver/HistoryDriverPage";
import ProfileDriverPage from "@/pages/driver/ProfileDriverPage";
import NotFoundPage from "@/pages/error/NotFoundPage";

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
