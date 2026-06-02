import { Routes, Route, Navigate } from "react-router-dom";

import PublicRoute from "./PublicRoute";
import ProtectedRoute from "./ProtectedRoute";

import LoginPage from "@/pages/auth/LoginPage";
import ForgotPasswordPage from "@/pages/auth/ForgotPasswordPage";
import ResetPasswordPage from "@/pages/auth/ResetPasswordPage";

import DashboardUserPage from "@/pages/user/DashboardUserPage";
import ShipmentsUserPage from "@/pages/user/ShipmentsUserPage";
import ShipmentDetailUserPage from "@/pages/user/ShipmentDetailUserPage";
import CreateShipmentPage from "@/pages/user/CreateShipmentPage";
import IncomingUserPage from "@/pages/user/IncomingUserPage";
import IncomingDetailUserPage from "@/pages/user/IncomingDetailUserPage";
import ProfileUserPage from "@/pages/user/ProfileUserPage";

import TasksDriverPage from "@/pages/driver/TasksDriverPage";
import TaskDetailDriverPage from "@/pages/driver/TaskDetailDriverPage";
import ScanDriverPage from "@/pages/driver/ScanDriverPage";
import HistoryDriverPage from "@/pages/driver/HistoryDriverPage";
import ProfileDriverPage from "@/pages/driver/ProfileDriverPage";

import DashboardAdminPage from "@/pages/admin/DashboardAdminPage";
import ShipmentsAdminPage from "@/pages/admin/ShipmentsAdminPage";
import TrackingsAdminPage from "@/pages/admin/TrackingsAdminPage";
import AssignmentsAdminPage from "@/pages/admin/AssignmentsAdminPage";
import DriversAdminPage from "@/pages/admin/DriversAdminPage";
import UsersAdminPage from "@/pages/admin/UsersAdminPage";
import ReportsAdminPage from "@/pages/admin/ReportsAdminPage";
import SettingsAdminPage from "@/pages/admin/SettingsAdminPage";

import NotFoundPage from "@/pages/error/NotFoundPage";

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />

      {/* Public Routes */}
      <Route element={<PublicRoute />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
      </Route>

      {/* User Routes */}
      <Route element={<ProtectedRoute allowedRoles={["USER"]} />}>
        <Route path="/user" element={<DashboardUserPage />} />
        <Route path="/user/shipments" element={<ShipmentsUserPage />} />
        <Route path="/user/shipments/:id" element={<ShipmentDetailUserPage />} />
        <Route path="/user/create-shipment" element={<CreateShipmentPage />} />
        <Route path="/user/incoming" element={<IncomingUserPage />} />
        <Route path="/user/incoming/:id" element={<IncomingDetailUserPage />} />
        <Route path="/user/profile" element={<ProfileUserPage />} />
      </Route>

      {/* Driver Routes */}
      <Route element={<ProtectedRoute allowedRoles={["DRIVER"]} />}>
        <Route path="/driver" element={<TasksDriverPage />} />
        <Route path="/driver/tasks/:id" element={<TaskDetailDriverPage />} />
        <Route path="/driver/scan" element={<ScanDriverPage />} />
        <Route path="/driver/history" element={<HistoryDriverPage />} />
        <Route path="/driver/profile" element={<ProfileDriverPage />} />
      </Route>

      {/* Admin Routes */}
      <Route element={<ProtectedRoute allowedRoles={["ADMIN"]} />}>
        <Route path="/admin" element={<DashboardAdminPage />} />
        <Route path="/admin/shipments" element={<ShipmentsAdminPage />} />
        <Route path="/admin/trackings" element={<TrackingsAdminPage />} />
        <Route path="/admin/assignments" element={<AssignmentsAdminPage />} />
        <Route path="/admin/drivers" element={<DriversAdminPage />} />
        <Route path="/admin/users" element={<UsersAdminPage />} />
        <Route path="/admin/reports" element={<ReportsAdminPage />} />
        <Route path="/admin/settings" element={<SettingsAdminPage />} />
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
