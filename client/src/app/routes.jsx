import { Navigate, Route, Routes } from "react-router-dom";

import { useAuth } from "@/features/auth/context/AuthContext";
import LoginPage from "@/features/auth/pages/LoginPage";
import AdminDashboardPage from "@/features/dashboard/pages/AdminDashboardPage";
import DashboardUserV2 from "@/features/dashboard/pages/DashboardUserV2";
import DriverDashboardPage from "@/features/dashboard/pages/DriverDashboardPage";

import { ProtectedRoute, PublicRoute } from "./guards";
import LoadingPage from "./pages/LoadingPage";
import NotFoundPage from "./pages/NotFoundPage";

export default function AppRoutes() {
  const auth = useAuth();

  if (auth.isBootstrapping) {
    return <LoadingPage />;
  }

  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/preview" element={<NotFoundPage />} />

      <Route element={<PublicRoute />}>
        <Route path="/login" element={<LoginPage />} />
      </Route>

      <Route element={<ProtectedRoute allowedRoles={["user"]} />}>
        <Route path="/user" element={<Navigate to="/user/dashboard" replace />} />
        <Route path="/user/dashboard" element={<DashboardUserV2 />} />
      </Route>

      <Route element={<ProtectedRoute allowedRoles={["driver"]} />}>
        <Route path="/driver" element={<Navigate to="/driver/dashboard" replace />} />
        <Route path="/driver/dashboard" element={<DriverDashboardPage />} />
      </Route>

      <Route element={<ProtectedRoute allowedRoles={["pic"]} />}>
        <Route path="/pic" element={<Navigate to="/pic/dashboard" replace />} />
        <Route path="/pic/dashboard" element={<h1>Dashboard PIC</h1>} />
      </Route>

      <Route element={<ProtectedRoute allowedRoles={["admin", "super_admin"]} />}>
        <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
        <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
