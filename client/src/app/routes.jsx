import { Navigate, Outlet, Route, Routes } from "react-router-dom";

import useAuthStore from "@/stores/authStore";
import useAuthBootstrap from "@/features/auth/hooks/useAuthBootstrap";
import { getRedirectPathByRole } from "@/utils/roleRedirectPath";

import ForgotPasswordPage from "@/features/auth/pages/ForgotPasswordPage";
import LoginPage from "@/features/auth/pages/LoginPage";
import ResetPasswordPage from "@/features/auth/pages/ResetPasswordPage";

import LoadingPage from "./pages/LoadingPage";
import MaintenancePage from "./pages/MaintenancePage";
import NotFoundPage from "./pages/NotFoundPage";
import UserDashboardPage from "@/features/dashboard/pages/UserDashboardPage";
import DriverDashboardPage from "@/features/dashboard/pages/DriverDashboardPage";
import PicDashboardPage from "@/features/dashboard/pages/PicDashboardPage";
import AdminDashboardPage from "@/features/dashboard/pages/AdminDashboardPage";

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

          <Route element={<PublicRoute />}>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />
          </Route>

          <Route element={<ProtectedRoute allowedRoles={["user"]} />}>
            <Route path="/user" element={<Navigate to="/user/dashboard" replace />} />
            <Route path="/user/dashboard" element={<UserDashboardPage />} />
          </Route>

          <Route element={<ProtectedRoute allowedRoles={["driver"]} />}>
            <Route path="/driver" element={<Navigate to="/driver/dashboard" replace />} />
            <Route path="/driver/dashboard" element={<DriverDashboardPage />} />
          </Route>

          <Route element={<ProtectedRoute allowedRoles={["pic"]} />}>
            <Route path="/pic" element={<Navigate to="/pic/dashboard" replace />} />
            <Route path="/pic/dashboard" element={<PicDashboardPage />} />
          </Route>

          <Route element={<ProtectedRoute allowedRoles={["super_admin"]} />}>
            <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
            <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
          </Route>

          <Route path="*" element={<NotFoundPage />} />
        </>
      )}
    </Routes>
  );
}

export function PublicRoute() {
  const user = useAuthStore((state) => state.user);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  if (isAuthenticated && user) {
    return <Navigate to={getRedirectPathByRole(user.role)} replace />;
  }

  return <Outlet />;
}

export function ProtectedRoute({ allowedRoles = [] }) {
  const user = useAuthStore((state) => state.user);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
    return <Navigate to={getRedirectPathByRole(user.role)} replace />;
  }

  return <Outlet />;
}
