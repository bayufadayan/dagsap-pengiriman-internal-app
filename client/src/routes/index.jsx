import { Routes, Route, Navigate } from "react-router-dom";

import PublicRoute from "./PublicRoute";
import ProtectedRoute from "./ProtectedRoute";

import useAuthBootstrap from "@/hooks/useAuthBootstrap";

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

import DashboardDriverPage from "@/pages/driver/DashboardDriverPage";
import TasksDriverPage from "@/pages/driver/TasksDriverPage";
import TaskDetailDriverPage from "@/pages/driver/TaskDetailDriverPage";
import ScanDriverPage from "@/pages/driver/ScanDriverPage";
import HistoryDriverPage from "@/pages/driver/HistoryDriverPage";
import ProfileDriverPage from "@/pages/driver/ProfileDriverPage";

import DashboardAdminPage from "@/pages/admin/DashboardAdminPage";
import ShipmentsAdminPage from "@/pages/admin/ShipmentsAdminPage";
import MonitoringAdminPage from "@/pages/admin/MonitoringAdminPage";
import AssignmentsAdminPage from "@/pages/admin/AssignmentsAdminPage";
import DriversAdminPage from "@/pages/admin/DriversAdminPage";
import UsersAdminPage from "@/pages/admin/UsersAdminPage";
import LocationsAdminPage from "@/pages/admin/LocationsAdminPage";
import DivisionsAdminPage from "@/pages/admin/DivisionsAdminPage";
import PositionsAdminPage from "@/pages/admin/PositionsAdminPage";
import ProfileAdminPage from "@/pages/admin/ProfileAdminPage";

import NotFoundPage from "@/pages/error/NotFoundPage";

function AuthBootstrapFallback() {
  return (
    <div className="min-vh-100 d-flex align-items-center justify-content-center bg-white">
      <p className="small text-muted mb-0">Memuat sesi...</p>
    </div>
  );
}

export default function AppRoutes() {
  const { isBootstrapping } = useAuthBootstrap();

  if (isBootstrapping) {
    return <AuthBootstrapFallback />;
  }

  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />

      <Route element={<PublicRoute />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
      </Route>

      <Route element={<ProtectedRoute allowedRoles={["USER"]} />}>
        <Route path="/user" element={<Navigate to="/user/dashboard" replace />} />
        <Route path="/user/dashboard" element={<DashboardUserPage />} />
        <Route path="/user/shipments" element={<ShipmentsUserPage />} />
        <Route path="/user/shipments/:id" element={<ShipmentDetailUserPage />} />
        <Route path="/user/create-shipment" element={<CreateShipmentPage />} />
        <Route path="/user/incoming" element={<IncomingUserPage />} />
        <Route path="/user/incoming/:id" element={<IncomingDetailUserPage />} />
        <Route path="/user/profile" element={<ProfileUserPage />} />
      </Route>

      <Route element={<ProtectedRoute allowedRoles={["DRIVER"]} />}>
        <Route path="/driver" element={<Navigate to="/driver/dashboard" replace />} />
        <Route path="/driver/dashboard" element={<DashboardDriverPage />} />
        <Route path="/driver/tasks" element={<TasksDriverPage />} />
        <Route path="/driver/tasks/:id" element={<TaskDetailDriverPage />} />
        <Route path="/driver/scan" element={<ScanDriverPage />} />
        <Route path="/driver/history" element={<HistoryDriverPage />} />
        <Route path="/driver/profile" element={<ProfileDriverPage />} />
      </Route>

      <Route element={<ProtectedRoute allowedRoles={["ADMIN"]} />}>
        <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
        <Route path="/admin/dashboard" element={<DashboardAdminPage />} />
        <Route path="/admin/shipments" element={<ShipmentsAdminPage />} />
        <Route path="/admin/monitoring" element={<MonitoringAdminPage />} />
        <Route path="/admin/assignments" element={<AssignmentsAdminPage />} />
        <Route path="/admin/drivers" element={<DriversAdminPage />} />
        <Route path="/admin/users" element={<UsersAdminPage />} />
        <Route path="/admin/locations" element={<LocationsAdminPage />} />
        <Route path="/admin/divisions" element={<DivisionsAdminPage />} />
        <Route path="/admin/positions" element={<PositionsAdminPage />} />
        <Route path="/admin/profile" element={<ProfileAdminPage />} />
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
